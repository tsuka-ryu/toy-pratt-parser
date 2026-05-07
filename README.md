# tiny-js-parser

[Simple but Powerful Pratt Parsing](https://matklad.github.io/2020/04/13/simple-but-powerful-pratt-parsing.html) の TypeScript 実装です。

このリポジトリは Pratt パーサーの学習・実験用であり、実用的なトークナイザーとは無関係です。

## 概要

Pratt パーサーは演算子の優先順位と結合性を binding power（束縛力）という数値で表現し、再帰下降でシンプルに式を解析するアルゴリズムです。このリポジトリは上記のブログ記事の Rust 実装を TypeScript に移植したものです。

対応している演算子：

| 種別 | 演算子 |
|------|--------|
| prefix | `+`, `-` |
| postfix | `!`, `[` (インデックスアクセス) |
| infix | `=`, `?:` (三項), `+`, `-`, `*`, `/`, `.` |
| grouping | `(` `)` |

## 使い方

```ts
import { expr } from "./src/pratt_parser.ts";

expr("1+2*3");   // => "(+ 1 (* 2 3))"
expr("a?b:c");   // => "(? a b c)"
expr("a[i]!");   // => "(! ([ a i))"
```

## 実行

```sh
# テスト
npm test

# ウォッチモード
npm run test:watch
```

## ファイル構成

```
src/
  lexer.ts            # 独立したトークナイザー（Pratt パーサーとは無関係）
  lexer.test.ts
  pratt_parser.ts     # Pratt パーサー本体
  pratt_parser.test.ts
```

## 参考

- [Simple but Powerful Pratt Parsing — matklad's blog](https://matklad.github.io/2020/04/13/simple-but-powerful-pratt-parsing.html)
