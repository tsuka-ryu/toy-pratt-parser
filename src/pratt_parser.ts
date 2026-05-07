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

function expr_bp(lexer: Lexer): S {
  const t = lexer.next();
  /**
   * lhs = left-hand sideの略で、今まで解析済みの左側の式のこと
   * 1 + 2 * 3
     ^
     lhs = Atom("1")  ← まずここを取り出す
   */
  let lhs: S;
  if (t.kind === "Atom") {
    lhs = { tag: "Atom", value: t.value };
  } else {
    throw new Error(`bad token: ${JSON.stringify(t)}`);
  }

  for (;;) {
    const op = lexer.peek();
    if (op.kind === "Eof") break;
    if (op.kind !== "Op") throw new Error(`bad token: ${JSON.stringify(op)}`);
    const [l_bp, r_bp] = infix_binding_power(op.value);
    throw new Error("todo");
  }

  return lhs;
}

/**
 * 結合力（binding power）を計算する
 */
function infix_binding_power(op: string): [number, number] {
  switch (op) {
    case "+":
    case "-":
      return [1, 2];
    case "*":
    case "/":
      return [3, 4];
    default:
      throw new Error(`bad op: ${op}`);
  }
}
