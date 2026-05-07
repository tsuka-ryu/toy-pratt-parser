type Token = { kind: "Atom"; value: string } | { kind: "Op"; value: string } | { kind: "Eof" };

const Atom = (value: string): Token => ({ kind: "Atom", value });
const Op = (value: string): Token => ({ kind: "Op", value });
const Eof: Token = { kind: "Eof" };

export class Lexer {
  private tokens: Token[];

  constructor(input: string) {
    this.tokens = [...input]
      .filter((c) => !/\s/.test(c))
      .map((c) => {
        if (/[0-9a-zA-Z]/.test(c)) {
          return Atom(c);
        } else {
          return Op(c);
        }
      });
    this.tokens.reverse();
  }

  next(): Token {
    return this.tokens.pop() ?? Eof;
  }

  peek(): Token {
    return this.tokens[this.tokens.length - 1] ?? Eof;
  }
}

type S = { tag: "Atom"; value: string } | { tag: "Cons"; head: string; rest: S[] };

function display(s: S): string {
  switch (s.tag) {
    case "Atom":
      return s.value;
    case "Cons":
      return `(${s.head}${s.rest.map((r) => " " + display(r)).join("")})`;
  }
}

export function expr(input: string): string {
  const lexer = new Lexer(input);
  return display(expr_bp(lexer, 0));
}

function expr_bp(lexer: Lexer, min_bp: number): S {
  const t = lexer.next();
  let lhs: S;
  if (t.kind === "Atom") {
    lhs = { tag: "Atom", value: t.value };
  } else if (t.kind === "Op" && t.value === "(") {
    lhs = expr_bp(lexer, 0);
    const closing = lexer.next();
    if (closing.kind !== "Op" || closing.value !== ")")
      throw new Error(`expected ')' but got ${JSON.stringify(closing)}`);
  } else if (t.kind === "Op") {
    const [, r_bp] = prefix_binding_power(t.value);
    const rhs = expr_bp(lexer, r_bp);
    lhs = { tag: "Cons", head: t.value, rest: [rhs] };
  } else {
    throw new Error(`bad token: ${JSON.stringify(t)}`);
  }

  for (;;) {
    const op = lexer.peek();
    if (op.kind === "Eof") break;
    if (op.kind !== "Op") throw new Error(`bad token: ${JSON.stringify(op)}`);

    const postfix = postfix_binding_power(op.value);
    if (postfix !== null) {
      const [l_bp] = postfix;
      if (l_bp < min_bp) break;
      lexer.next();
      if (op.value === "[") {
        const rhs = expr_bp(lexer, 0);
        const closing = lexer.next();
        if (closing.kind !== "Op" || closing.value !== "]")
          throw new Error(`expected ']' but got ${JSON.stringify(closing)}`);
        lhs = { tag: "Cons", head: op.value, rest: [lhs, rhs] };
      } else {
        lhs = { tag: "Cons", head: op.value, rest: [lhs] };
      }
      continue;
    }

    const infix = infix_binding_power(op.value);
    if (infix !== null) {
      const [l_bp, r_bp] = infix;
      if (l_bp < min_bp) break;
      lexer.next();
      if (op.value === "?") {
        const mhs = expr_bp(lexer, 0);
        const colon = lexer.next();
        if (colon.kind !== "Op" || colon.value !== ":")
          throw new Error(`expected ':' but got ${JSON.stringify(colon)}`);
        const rhs = expr_bp(lexer, r_bp);
        lhs = { tag: "Cons", head: op.value, rest: [lhs, mhs, rhs] };
      } else {
        const rhs = expr_bp(lexer, r_bp);
        lhs = { tag: "Cons", head: op.value, rest: [lhs, rhs] };
      }
      continue;
    }

    break;
  }

  return lhs;
}

function prefix_binding_power(op: string): [null, number] {
  switch (op) {
    case "+":
    case "-":
      return [null, 9];
    default:
      throw new Error(`bad op: ${op}`);
  }
}

function postfix_binding_power(op: string): [number, null] | null {
  switch (op) {
    case "!":
    case "[":
      return [11, null];
    default:
      return null;
  }
}

function infix_binding_power(op: string): [number, number] | null {
  switch (op) {
    case "=":
      return [2, 1];
    case "?":
      return [4, 3];
    case "+":
    case "-":
      return [5, 6];
    case "*":
    case "/":
      return [7, 8];
    case ".":
      return [14, 13];
    default:
      return null;
  }
}
