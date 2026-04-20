/**
 * @file mathExpression.ts
 * @description Safe recursive-descent parser and evaluator for single-variable
 * mathematical expressions in `x`.
 *
 * Supports:
 *   - numbers (integers and decimals)
 *   - variable `x`
 *   - constants `pi`, `e`
 *   - binary operators `+ - * / ^` (with `^` right-associative)
 *   - unary minus
 *   - implicit multiplication (e.g. `2x`, `3sin(x)`, `(x+1)(x-2)`)
 *   - named functions: sin, cos, tan, asin, acos, atan, sinh, cosh, tanh,
 *     exp, ln, log, log10, log2, sqrt, cbrt, abs, sign, floor, ceil, round
 *
 * The parser intentionally does not use `eval` or the `Function` constructor,
 * making it safe to feed user input directly.
 */

/** An AST node produced by {@link parseExpression}. */
export type ExprNode =
  | { type: "num"; value: number }
  | { type: "var" }
  | { type: "neg"; arg: ExprNode }
  | {
      type: "bin";
      op: "+" | "-" | "*" | "/" | "^";
      left: ExprNode;
      right: ExprNode;
    }
  | { type: "fn"; name: string; arg: ExprNode };

/** Named constants the parser recognises. */
const CONSTANTS: Readonly<Record<string, number>> = {
  pi: Math.PI,
  e: Math.E,
};

/** Named single-argument functions the parser recognises. */
const FUNCTIONS: Readonly<Record<string, (x: number) => number>> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log,
  log10: Math.log10,
  log2: Math.log2,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  sign: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
};

/**
 * Recursive-descent tokenless parser. Consumes one expression and leaves the
 * cursor pointing at the first character it could not absorb.
 */
class Parser {
  private pos: number = 0;
  private readonly src: string;

  constructor(src: string) {
    this.src = src;
  }

  parse(): ExprNode {
    const node = this.parseExpr();
    this.skipWs();
    if (this.pos < this.src.length) {
      throw new SyntaxError(
        `Unexpected character "${this.src[this.pos]}" at position ${this.pos}`
      );
    }
    return node;
  }

  private skipWs(): void {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) {
      this.pos++;
    }
  }

  private peek(): string {
    this.skipWs();
    return this.src[this.pos] ?? "";
  }

  private eat(ch: string): boolean {
    this.skipWs();
    if (this.src[this.pos] === ch) {
      this.pos++;
      return true;
    }
    return false;
  }

  /** expr := term (('+'|'-') term)* */
  private parseExpr(): ExprNode {
    let left = this.parseTerm();
    while (true) {
      const ch = this.peek();
      if (ch === "+" || ch === "-") {
        this.pos++;
        const right = this.parseTerm();
        left = { type: "bin", op: ch, left, right };
      } else {
        return left;
      }
    }
  }

  /**
   * term := unary (('*'|'/'|implicit) unary)*
   *
   * Implicit multiplication kicks in when the next token begins with a digit,
   * identifier, or `(` — e.g. `2x`, `3sin(x)`, `2(x+1)`, `(x+1)(x-2)`.
   */
  private parseTerm(): ExprNode {
    let left = this.parseUnary();
    while (true) {
      this.skipWs();
      const ch = this.src[this.pos] ?? "";
      if (ch === "*" || ch === "/") {
        this.pos++;
        const right = this.parseUnary();
        left = { type: "bin", op: ch, left, right };
      } else if (this.isImplicitMulStart(ch)) {
        const right = this.parseUnary();
        left = { type: "bin", op: "*", left, right };
      } else {
        return left;
      }
    }
  }

  private isImplicitMulStart(ch: string): boolean {
    if (ch === "" || ch === ")" || ch === "+" || ch === "-") return false;
    if (ch === "*" || ch === "/" || ch === "^" || ch === ",") return false;
    return /[0-9a-zA-Z(.]/.test(ch);
  }

  /**
   * unary := ('-'|'+') unary | factor
   *
   * Unary minus sits just above exponentiation, so `-2^2` parses as
   * `-(2^2) = -4`, which matches the convention used by most calculators.
   */
  private parseUnary(): ExprNode {
    this.skipWs();
    if (this.eat("-")) return { type: "neg", arg: this.parseUnary() };
    if (this.eat("+")) return this.parseUnary();
    return this.parseFactor();
  }

  /** factor := atom ('^' factor)? — exponent is right-associative. */
  private parseFactor(): ExprNode {
    const base = this.parseAtom();
    this.skipWs();
    if (this.eat("^")) {
      const exp = this.parseUnary();
      return { type: "bin", op: "^", left: base, right: exp };
    }
    return base;
  }

  /** atom := number | ident | '(' expr ')' */
  private parseAtom(): ExprNode {
    this.skipWs();
    const ch = this.src[this.pos];
    if (ch === undefined) {
      throw new SyntaxError("Unexpected end of expression");
    }
    if (ch === "(") {
      this.pos++;
      const node = this.parseExpr();
      if (!this.eat(")")) {
        throw new SyntaxError(`Expected ')' at position ${this.pos}`);
      }
      return node;
    }
    if (/[0-9.]/.test(ch)) return this.parseNumber();
    if (/[a-zA-Z_]/.test(ch)) return this.parseIdent();
    throw new SyntaxError(`Unexpected character "${ch}" at position ${this.pos}`);
  }

  private parseNumber(): ExprNode {
    const start = this.pos;
    while (this.pos < this.src.length && /[0-9]/.test(this.src[this.pos])) {
      this.pos++;
    }
    if (this.src[this.pos] === ".") {
      this.pos++;
      while (this.pos < this.src.length && /[0-9]/.test(this.src[this.pos])) {
        this.pos++;
      }
    }
    if (this.src[this.pos] === "e" || this.src[this.pos] === "E") {
      const save = this.pos;
      this.pos++;
      if (this.src[this.pos] === "+" || this.src[this.pos] === "-") this.pos++;
      if (/[0-9]/.test(this.src[this.pos] ?? "")) {
        while (this.pos < this.src.length && /[0-9]/.test(this.src[this.pos])) {
          this.pos++;
        }
      } else {
        this.pos = save;
      }
    }
    const raw = this.src.slice(start, this.pos);
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      throw new SyntaxError(`Bad number "${raw}"`);
    }
    return { type: "num", value };
  }

  private parseIdent(): ExprNode {
    const start = this.pos;
    while (
      this.pos < this.src.length &&
      /[a-zA-Z0-9_]/.test(this.src[this.pos])
    ) {
      this.pos++;
    }
    const name = this.src.slice(start, this.pos).toLowerCase();

    this.skipWs();
    if (this.src[this.pos] === "(") {
      this.pos++;
      const arg = this.parseExpr();
      if (!this.eat(")")) {
        throw new SyntaxError(`Expected ')' after ${name}(... at position ${this.pos}`);
      }
      if (!(name in FUNCTIONS)) {
        throw new SyntaxError(`Unknown function "${name}"`);
      }
      return { type: "fn", name, arg };
    }

    if (name === "x") return { type: "var" };
    if (name in CONSTANTS) return { type: "num", value: CONSTANTS[name] };
    throw new SyntaxError(`Unknown identifier "${name}"`);
  }
}

/**
 * Parses a mathematical expression string into an AST.
 *
 * @param src - Source string (e.g. `"x^2 + sin(2x)"`).
 * @returns Parsed AST.
 * @throws {SyntaxError} if the input cannot be parsed.
 */
export function parseExpression(src: string): ExprNode {
  return new Parser(src).parse();
}

/**
 * Evaluates a parsed AST at a given x value.
 *
 * @param node - The AST.
 * @param x - The value of the variable.
 * @returns Numeric result. May be NaN or Infinity for domain errors.
 */
export function evaluate(node: ExprNode, x: number): number {
  switch (node.type) {
    case "num":
      return node.value;
    case "var":
      return x;
    case "neg":
      return -evaluate(node.arg, x);
    case "fn": {
      const f = FUNCTIONS[node.name];
      return f(evaluate(node.arg, x));
    }
    case "bin": {
      const a = evaluate(node.left, x);
      const b = evaluate(node.right, x);
      switch (node.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "^":
          return Math.pow(a, b);
      }
    }
  }
}

/**
 * Parses `src` once and returns a fast evaluator closure.
 *
 * @param src - Source expression.
 * @returns A function mapping `x` to the numeric result.
 * @throws {SyntaxError} if the expression is invalid.
 */
export function compile(src: string): (x: number) => number {
  const ast = parseExpression(src);
  return (x: number) => evaluate(ast, x);
}

/**
 * Tries to compile `src`. Returns either `{ ok: true, fn }` or
 * `{ ok: false, error }`, never throws.
 */
export function tryCompile(
  src: string
): { ok: true; fn: (x: number) => number } | { ok: false; error: string } {
  try {
    return { ok: true, fn: compile(src) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Numerical first derivative using the centred difference.
 *
 * Uses an adaptive `h` chosen so the step remains well-scaled relative to `x`,
 * which keeps accuracy reasonable for both small and large inputs.
 *
 * @param f - Target function.
 * @param x - Point at which to estimate `f'(x)`.
 * @returns Approximate derivative.
 */
export function numericalDerivative(
  f: (x: number) => number,
  x: number
): number {
  const h = Math.max(1e-6, Math.abs(x) * 1e-6);
  return (f(x + h) - f(x - h)) / (2 * h);
}

/**
 * Numerical second derivative using the standard centred three-point stencil.
 */
export function numericalSecondDerivative(
  f: (x: number) => number,
  x: number
): number {
  const h = Math.max(1e-4, Math.abs(x) * 1e-4);
  return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
}
