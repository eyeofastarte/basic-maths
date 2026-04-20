/**
 * @file ReviewPage.tsx
 * @description Daily spaced-repetition review at `/review`.
 *
 * Picks the next 20 facts from the learner's weakest, due-now items across
 * addition, subtraction, times tables, and division, then serves them one
 * at a time in a clean question card. If the learner has no history yet,
 * we seed the queue with a curated starter set so they can still get
 * value from the page.
 *
 * A session ends after either the target count or ~10 minutes, whichever
 * comes first.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { StatsBar } from "../../components/drill/StatsBar";
import { formatTime } from "../../utils/formatTime";
import { useProfile } from "../../progress/useProfile";
import { factId, parseFactId, recordAttempt } from "../../progress/profileStore";
import { priority } from "../../progress/scheduler";
import type { Domain, FactId, FactProgress } from "../../progress/types";

const SESSION_TARGET = 20;
const SESSION_TIME_MS = 10 * 60 * 1000;

interface Card {
  factId: FactId;
  domain: Domain;
  a: number;
  b: number;
  answer: number;
  /** Human label like "7 + 3". */
  display: string;
  operator: string;
}

const OPERATORS: Record<Domain, string> = {
  add: "+",
  sub: "−",
  mul: "×",
  div: "÷",
};

/** Apply the operator to two operands. */
function evalAnswer(domain: Domain, a: number, b: number): number {
  switch (domain) {
    case "add":
      return a + b;
    case "sub":
      return a - b;
    case "mul":
      return a * b;
    case "div":
      return b === 0 ? NaN : a / b;
  }
}

/** Build a Card from a FactId, returning null if the id is malformed. */
function cardFromId(id: FactId): Card | null {
  const parsed = parseFactId(id);
  if (!parsed) return null;
  const { domain, a, b } = parsed;
  const answer = evalAnswer(domain, a, b);
  if (!Number.isFinite(answer) || !Number.isInteger(answer)) return null;
  return {
    factId: id,
    domain,
    a,
    b,
    answer,
    display: `${a} ${OPERATORS[domain]} ${b}`,
    operator: OPERATORS[domain],
  };
}

/** Seeded starter facts when the profile is empty. */
function starterQueue(): FactId[] {
  const ids: FactId[] = [];
  for (let a = 2; a <= 9; a++) {
    for (let b = 1; b <= a; b++) ids.push(factId("add", a, b));
  }
  for (let t = 2; t <= 9; t++) {
    for (let m = 2; m <= 9; m++) ids.push(factId("mul", t, m));
  }
  for (let a = 5; a <= 20; a += 3) {
    ids.push(factId("sub", a, Math.max(1, a - 4)));
  }
  for (let t = 2; t <= 9; t++) {
    ids.push(factId("div", t * 4, t));
  }
  // Shuffle.
  const out = [...new Set(ids)];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, SESSION_TARGET * 2);
}

/** Build the review queue prioritised by fact progress. */
function buildQueue(
  facts: Record<FactId, FactProgress>,
  now: number
): FactId[] {
  const entries = Object.entries(facts);
  if (entries.length === 0) return starterQueue();
  const scored = entries.map(([id, p]) => ({ id, score: priority(p, now) }));
  scored.sort((a, b) => b.score - a.score);
  const head = scored.slice(0, SESSION_TARGET).map((s) => s.id);
  if (head.length >= SESSION_TARGET) return head;
  const starter = starterQueue();
  const seen = new Set(head);
  for (const id of starter) {
    if (!seen.has(id)) head.push(id);
    if (head.length >= SESSION_TARGET) break;
  }
  return head;
}

/**
 * Spaced-repetition review session covering addition, subtraction, times
 * tables, and division.
 */
export function ReviewPage(): ReactElement {
  const profile = useProfile();
  const [queue, setQueue] = useState<FactId[]>([]);
  const [index, setIndex] = useState<number>(0);
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [started, setStarted] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [sessionStart, setSessionStart] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  const wrongLoggedRef = useRef<boolean>(false);
  const questionStart = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const card: Card | null = useMemo(() => {
    if (!queue[index]) return null;
    return cardFromId(queue[index]);
  }, [queue, index]);

  useEffect(() => {
    if (!started) return;
    questionStart.current = Date.now();
    wrongLoggedRef.current = false;
    inputRef.current?.focus();
  }, [index, started]);

  useEffect(() => {
    if (!started || finished) return;
    const id = setInterval(() => {
      const e = Date.now() - sessionStart;
      setElapsed(e);
      if (e >= SESSION_TIME_MS) setFinished(true);
    }, 1000);
    return () => clearInterval(id);
  }, [started, finished, sessionStart]);

  function start(): void {
    const q = buildQueue(profile.facts, Date.now()).slice(0, SESSION_TARGET);
    if (q.length === 0) return;
    setQueue(q);
    setIndex(0);
    setInput("");
    setStatus("idle");
    setScore(0);
    setStreak(0);
    setTotal(0);
    setFinished(false);
    setStarted(true);
    setSessionStart(Date.now());
    setElapsed(0);
  }

  function advance(): void {
    if (index + 1 >= queue.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setInput("");
    setStatus("idle");
  }

  function submitCorrect(): void {
    if (!card) return;
    const ms = Date.now() - questionStart.current;
    setStatus("correct");
    setScore((s) => s + 1);
    setStreak((s) => s + 1);
    setTotal((t) => t + 1);
    recordAttempt({
      factId: card.factId,
      domain: card.domain,
      correct: !wrongLoggedRef.current,
      ms,
    });
    setTimeout(advance, 500);
  }

  function submitWrong(): void {
    if (!card) return;
    setStatus("wrong");
    setStreak(0);
    setTotal((t) => t + 1);
    if (!wrongLoggedRef.current) {
      wrongLoggedRef.current = true;
      recordAttempt({
        factId: card.factId,
        domain: card.domain,
        correct: false,
        ms: Date.now() - questionStart.current,
      });
    }
    setTimeout(() => {
      setInput("");
      setStatus("idle");
      inputRef.current?.focus();
    }, 700);
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    if (!card) return;
    const val = e.target.value.replace(/[^0-9-]/g, "");
    setStatus("idle");
    setInput(val);
    const guess = parseInt(val, 10);
    if (isNaN(guess) || val === "" || val === "-") return;
    if (guess === card.answer) submitCorrect();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!card) return;
    const guess = parseInt(input, 10);
    if (isNaN(guess) || input === "" || input === "-") return;
    if (guess !== card.answer) submitWrong();
  }

  function handleSkip(): void {
    if (!card) return;
    if (!wrongLoggedRef.current) {
      recordAttempt({
        factId: card.factId,
        domain: card.domain,
        correct: false,
        ms: Date.now() - questionStart.current,
      });
    }
    advance();
  }

  const accuracy: number = total === 0 ? 0 : Math.round((score / total) * 100);
  const remaining = Math.max(0, SESSION_TIME_MS - elapsed);

  return (
    <>
      <SeoHead
        title="Daily review — spaced-repetition maths session"
        description="A 10-minute daily review that picks the addition, subtraction, times tables, and division facts you're weakest on, using a lightweight spaced-repetition scheduler."
        path="/review"
        keywords="maths spaced repetition, daily maths review, anki for maths, arithmetic facts, times tables review"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Daily review
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Spaced-repetition session
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              A ten-minute mix of whichever facts you're weakest on, across addition,
              subtraction, times tables, and division. Progress feeds back into{" "}
              <Link to="/me" className="text-violet-600 dark:text-violet-400 font-medium">
                your dashboard
              </Link>
              .
            </p>
          </header>

          {!started ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                Ready? The session is {SESSION_TARGET} questions or ten minutes, whichever comes
                first. Your answers tune the scheduler for next time.
              </p>
              <button
                type="button"
                onClick={start}
                className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
              >
                Start review →
              </button>
            </div>
          ) : finished ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 mb-2">
                Session complete
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                {score} / {total} correct · {accuracy}% accuracy · {formatTime(elapsed)}.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={start}
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
                >
                  Start another
                </button>
                <Link
                  to="/me"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  View dashboard
                </Link>
              </div>
            </div>
          ) : card ? (
            <>
              <div className="mb-4">
                <StatsBar score={score} streak={streak} accuracy={accuracy} />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
                <div className="flex items-center justify-between mb-4 text-xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>
                    {index + 1} / {queue.length}
                  </span>
                  <span>{formatTime(remaining)} left</span>
                </div>

                <div className="flex items-center justify-center gap-2 sm:gap-3 mb-5 rounded-xl bg-slate-50 dark:bg-slate-800/50 py-6 px-4">
                  <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
                    {card.a}
                  </span>
                  <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500 leading-none">
                    {card.operator}
                  </span>
                  <span className="text-5xl sm:text-6xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
                    {card.b}
                  </span>
                  <span className="text-3xl sm:text-4xl font-light text-slate-300 dark:text-slate-600 leading-none">
                    =
                  </span>
                  <span className="text-4xl sm:text-5xl font-black text-violet-200 dark:text-violet-800 leading-none">
                    ?
                  </span>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                  <input
                    ref={inputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9-]*"
                    value={input}
                    onChange={handleInputChange}
                    placeholder="?"
                    aria-label="Your answer"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className={[
                      "w-full text-center text-3xl font-bold py-4 px-4 rounded-2xl border-2 outline-none transition-all duration-200",
                      status === "correct"
                        ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/30 dark:text-emerald-300"
                        : status === "wrong"
                        ? "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-950/30 dark:text-rose-300"
                        : "border-slate-200 bg-white text-slate-800 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-violet-400",
                    ].join(" ")}
                  />
                </form>

                <div className="mt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="text-xs text-slate-400 hover:text-violet-600 dark:text-slate-500 dark:hover:text-violet-400"
                  >
                    Skip (counts as wrong)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinished(true)}
                    className="text-xs text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                  >
                    End session
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nothing to review — visit{" "}
              <Link to="/practice" className="text-violet-600 dark:text-violet-400 font-medium">
                a drill
              </Link>{" "}
              first.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
