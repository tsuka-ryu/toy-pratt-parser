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

export function tokenize(_input: string): Token[] {
  throw new Error("未実装");
}
