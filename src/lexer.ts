export type TokenType =
  | "NUMBER"
  | "STRING"
  | "IDENT"
  | "LET"
  | "IF"
  | "RETURN"
  | "PLUS"
  | "MINUS"
  | "ASSIGN"
  | "EQ"
  | "EOF";

export type Token = {
  type: TokenType;
  value: string;
};

export function tokenize(source: string): Token[] {
  let current = 0;
  const tokens: Token[] = [];

  // クロージャで状態を持つ
  const isAtEnd = () => current >= source.length;
  const peek = () => source[current];
  const advance = () => source[current++];

  while (!isAtEnd()) {
    const c = advance();
  }

  tokens.push({ type: "EOF", value: "" });
  return tokens;
}
