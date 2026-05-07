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
  return display(expr_bp(lexer));
}

function expr_bp(_lexer: Lexer): S {
  throw new Error("todo");
}
