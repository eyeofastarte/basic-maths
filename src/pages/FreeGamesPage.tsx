import type { ReactElement } from "react";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";

/** A curated external maths game site. */
interface GameSite {
  name: string;
  url: string;
  description: string;
  tags: string[];
  /** Rough age range label */
  ages: string;
}

const GAME_SITES: GameSite[] = [
  {
    name: "Topmarks",
    url: "https://www.topmarks.co.uk/maths-games",
    description:
      "Large library of interactive maths games sorted by age and topic. Covers number, shape, data, and more — no account needed.",
    tags: ["times tables", "addition", "number", "shape"],
    ages: "Ages 3–11",
  },
  {
    name: "Hit the Button",
    url: "https://www.topmarks.co.uk/maths-games/hit-the-button",
    description:
      "Fast-paced number-fact drill — times tables, halves, doubles, and addition bonds. One of the most searched maths games in Australia and the UK.",
    tags: ["times tables", "mental maths", "number bonds"],
    ages: "Ages 6–11",
  },
  {
    name: "Mathsframe",
    url: "https://mathsframe.co.uk",
    description:
      "Hundreds of interactive maths games aligned to the UK and Australian curricula. Free games cover all four operations, fractions, and geometry.",
    tags: ["fractions", "multiplication", "geometry", "data"],
    ages: "Ages 5–11",
  },
  {
    name: "ICT Games — Maths",
    url: "https://ictgames.com/mobilePage/maths.html",
    description:
      "Classic browser-based maths games for primary school. Strong on number sense, place value, and mental addition.",
    tags: ["place value", "addition", "number sense"],
    ages: "Ages 5–9",
  },
  {
    name: "BBC Bitesize — Maths Games",
    url: "https://www.bbc.co.uk/bitesize/subjects/z826n39",
    description:
      "Curriculum-aligned games and activities from the BBC. Covers KS1–KS3 topics with video explanations alongside the games.",
    tags: ["curriculum", "KS1", "KS2", "KS3"],
    ages: "Ages 5–14",
  },
  {
    name: "Maths Genie",
    url: "https://www.mathsgenie.co.uk",
    description:
      "Free GCSE and senior secondary maths resources including topic-by-topic practice questions and worked video solutions.",
    tags: ["GCSE", "secondary", "algebra", "calculus"],
    ages: "Ages 11–18",
  },
  {
    name: "Khan Academy — Maths",
    url: "https://www.khanacademy.org/math",
    description:
      "Free video lessons and exercises from early counting through calculus. Tracks progress and adapts difficulty automatically.",
    tags: ["all topics", "video", "adaptive", "free"],
    ages: "All ages",
  },
  {
    name: "Coolmath Games",
    url: "https://www.coolmathgames.com",
    description:
      "Logic puzzles and strategy games with a maths flavour. Popular with older primary and secondary students for brain-training play.",
    tags: ["logic", "puzzles", "strategy"],
    ages: "Ages 8–16",
  },
  {
    name: "99 Maths",
    url: "https://99maths.com",
    description:
      "Multiplayer times-tables races where students compete live against classmates. Free for individuals; class mode available.",
    tags: ["times tables", "multiplayer", "competitive"],
    ages: "Ages 6–12",
  },
  {
    name: "Prodigy Maths",
    url: "https://www.prodigygame.com/main-en/",
    description:
      "RPG-style maths game that adapts to each student's level. Free to play; covers curriculum from Year 1 to Year 8.",
    tags: ["adaptive", "RPG", "curriculum", "Year 1–8"],
    ages: "Ages 6–14",
  },
];

/** Tag pill component. */
function Tag({ label }: { label: string }): ReactElement {
  return (
    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
      {label}
    </span>
  );
}

/** External link icon. */
function ExternalLinkIcon(): ReactElement {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );
}

/**
 * Curated directory of free online maths game sites for kids.
 *
 * @returns Free games page content.
 */
export function FreeGamesPage(): ReactElement {
  const base = getSiteUrl();
  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Free online maths games for kids",
    url: `${base}/free-games`,
    description:
      "A curated list of the best free online maths games for kids — covering addition, times tables, mental maths, and more.",
  };

  return (
    <>
      <SeoHead
        title="Free online maths games for kids"
        description="The best free online maths games — addition, times tables, mental maths, and more. Curated sites for primary and secondary students, no sign-up needed."
        path="/free-games"
        keywords="free maths games, online maths games, maths games for kids, times table games, mental maths games, maths games free"
        titleOnly
        jsonLd={webPageLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        {/* Page hero */}
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">
                Curated
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Free online maths games
              </h1>
              <p className="mt-4 text-lg text-slate-600 leading-relaxed dark:text-slate-400">
                The best free maths game sites for kids — hand-picked for quality, no ads, and no
                required sign-up. Covers addition, times tables, mental maths, and more.
              </p>
            </div>
          </div>
        </div>

        {/* Games grid */}
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
          <ul className="grid gap-4 sm:grid-cols-2">
            {GAME_SITES.map((site) => (
              <li key={site.url}>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col h-full rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-violet-200 hover:-translate-y-0.5 transition-all duration-200 dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h2 className="font-semibold text-slate-900 group-hover:text-violet-700 dark:text-slate-50 dark:group-hover:text-violet-300 transition-colors leading-snug">
                      {site.name}
                    </h2>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        {site.ages}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600 group-hover:text-violet-400 transition-colors">
                        <ExternalLinkIcon />
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed flex-1 dark:text-slate-400">
                    {site.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {site.tags.map((tag) => (
                      <Tag key={tag} label={tag} />
                    ))}
                  </div>
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-10 text-xs text-slate-400 dark:text-slate-500">
            Links open in a new tab. Basic Maths is not affiliated with any of the sites listed above.
          </p>
        </div>
      </div>
    </>
  );
}
