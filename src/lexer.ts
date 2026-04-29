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

type Lexer = {
  peek: () => string;
  advance: () => string;
  isAtEnd: () => boolean;
  emit: (t: Token) => void;
};

function isDigit(c: string) {
  return c >= "0" && c <= "9";
}

function isAlpha(c: string) {
  return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || c == "_";
}

function isAlphaNumeric(c: string) {
  return isAlpha(c) || isDigit(c);
}

function tokenizeNumber(l: Lexer, first: string) {
  let num = first;
  while (!l.isAtEnd() && isDigit(l.peek())) {
    num += l.advance();
  }
  l.emit({ type: "NUMBER", value: num });
}

function tokenizeString(l: Lexer) {
  let str = "";
  while (l.peek() != '"' && !l.isAtEnd()) {
    // NOTE:
    // str += は毎ループ新しい文字列を生成するため O(n²)
    // 効率化するなら start/current の位置を記録して最後に substring で切り出す
    str += l.advance();
  }

  if (l.isAtEnd()) {
    throw Error("文字列が終結してない");
  }

  l.advance(); // 右側の引用符を消費

  l.emit({ type: "STRING", value: str });
}

function tokenizeIdentifier(l: Lexer, first: string) {
  let ident = first;
  while (!l.isAtEnd() && isAlphaNumeric(l.peek())) ident += l.advance();
  l.emit({ type: "IDENT", value: ident });
}

export function tokenize(source: string): Token[] {
  let current = 0;
  const tokens: Token[] = [];

  const lexer: Lexer = {
    peek: () => source[current],
    advance: () => source[current++],
    isAtEnd: () => current >= source.length,
    emit: (t: Token) => tokens.push(t),
  };

  while (!lexer.isAtEnd()) {
    const c = lexer.advance();
    if (isDigit(c)) tokenizeNumber(lexer, c);
    if (c == '"') tokenizeString(lexer);
    if (isAlpha(c)) tokenizeIdentifier(lexer, c);
  }

  tokens.push({ type: "EOF", value: "" });
  return tokens;
}
