export const TokenTypeObject = {
  // 記号1個のトークン
  PLUS: "PLUS",
  MINUS: "MINUS",
  STAR: "STAR",

  // 記号1個または2個によるトークン
  EQ: "EQ",
  EQ_EQ: "EQ_EQ",

  // リテラル
  NUMBER: "NUMBER",
  STRING: "STRING",
  IDENT: "IDENT",

  // キーワード
  LET: "LET",
  IF: "IF",
  RETURN: "RETURN",

  // 終端記号
  EOF: "EOF",
} as const;

export type TokenType = keyof typeof TokenTypeObject;

export type Token = {
  type: TokenType;
  value: string | null;
};

type Lexer = {
  peek: () => string;
  advance: () => string;
  isAtEnd: () => boolean;
  emit: (t: Token) => void;
};

const keywords = new Map([
  ["let", TokenTypeObject.LET],
  ["if", TokenTypeObject.IF],
  ["return", TokenTypeObject.RETURN],
]);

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
  l.emit({ type: TokenTypeObject.NUMBER, value: num });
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

  l.emit({ type: TokenTypeObject.STRING, value: str });
}

function tokenizeIdentifier(l: Lexer, first: string) {
  let ident = first;
  while (!l.isAtEnd() && isAlphaNumeric(l.peek())) ident += l.advance();

  let type: TokenType | undefined = keywords.get(ident);

  if (type == null) type = TokenTypeObject.IDENT;

  l.emit({ type, value: ident });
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

    switch (c) {
      case "+":
        lexer.emit({ type: TokenTypeObject.PLUS, value: "+" });
        break;

      case "-":
        lexer.emit({ type: TokenTypeObject.MINUS, value: "-" });
        break;

      case "*":
        lexer.emit({ type: TokenTypeObject.STAR, value: "*" });
        break;

      case "=":
        if (lexer.peek() == "=") {
          lexer.advance();
          lexer.emit({ type: TokenTypeObject.EQ_EQ, value: "==" });
          break;
        }
        lexer.emit({ type: TokenTypeObject.EQ, value: "=" });
        break;

      case " ":
      case "\r":
      case "\t":
      case "\n":
        break;

      default: {
        if (isDigit(c)) tokenizeNumber(lexer, c);
        else if (c == '"') tokenizeString(lexer);
        else if (isAlpha(c)) tokenizeIdentifier(lexer, c);
        else {
          throw Error("知らない子ですね");
        }
      }
    }
  }

  tokens.push({ type: TokenTypeObject.EOF, value: "" });
  return tokens;
}
