import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parse } from "./parser.ts";
import type { Program } from "./parser.ts";

describe("Parser", () => {
  describe("数値リテラル", () => {
    it("整数をパースできる", () => {
      const ast = parse("42");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "Literal",
              value: 42,
              raw: "42",
            },
          },
        ],
      } satisfies Program);
    });
  });

  describe("文字列リテラル", () => {
    it("ダブルクォートの文字列をパースできる", () => {
      const ast = parse('"hello"');
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "Literal",
              value: "hello",
              raw: '"hello"',
            },
          },
        ],
      } satisfies Program);
    });
  });

  describe("識別子", () => {
    it("識別子をパースできる", () => {
      const ast = parse("foo");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "Identifier",
              name: "foo",
            },
          },
        ],
      } satisfies Program);
    });
  });

  describe("二項演算", () => {
    it("加算をパースできる", () => {
      const ast = parse("1 + 2");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "BinaryExpression",
              operator: "+",
              left: { type: "Literal", value: 1, raw: "1" },
              right: { type: "Literal", value: 2, raw: "2" },
            },
          },
        ],
      } satisfies Program);
    });

    it("減算をパースできる", () => {
      const ast = parse("10 - 3");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "BinaryExpression",
              operator: "-",
              left: { type: "Literal", value: 10, raw: "10" },
              right: { type: "Literal", value: 3, raw: "3" },
            },
          },
        ],
      } satisfies Program);
    });

    it("乗算が加算より優先される", () => {
      const ast = parse("1 + 2 * 3");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "BinaryExpression",
              operator: "+",
              left: { type: "Literal", value: 1, raw: "1" },
              right: {
                type: "BinaryExpression",
                operator: "*",
                left: { type: "Literal", value: 2, raw: "2" },
                right: { type: "Literal", value: 3, raw: "3" },
              },
            },
          },
        ],
      } satisfies Program);
    });

    it("等値比較をパースできる", () => {
      const ast = parse("x == 1");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ExpressionStatement",
            expression: {
              type: "BinaryExpression",
              operator: "==",
              left: { type: "Identifier", name: "x" },
              right: { type: "Literal", value: 1, raw: "1" },
            },
          },
        ],
      } satisfies Program);
    });
  });

  describe("変数宣言", () => {
    it("let 宣言をパースできる", () => {
      const ast = parse("let x = 42");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "VariableDeclaration",
            kind: "let",
            declarations: [
              {
                type: "VariableDeclarator",
                id: { type: "Identifier", name: "x" },
                init: { type: "Literal", value: 42, raw: "42" },
              },
            ],
          },
        ],
      } satisfies Program);
    });

    it("let 宣言の右辺に二項演算を持てる", () => {
      const ast = parse("let x = 1 + 2");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "VariableDeclaration",
            kind: "let",
            declarations: [
              {
                type: "VariableDeclarator",
                id: { type: "Identifier", name: "x" },
                init: {
                  type: "BinaryExpression",
                  operator: "+",
                  left: { type: "Literal", value: 1, raw: "1" },
                  right: { type: "Literal", value: 2, raw: "2" },
                },
              },
            ],
          },
        ],
      } satisfies Program);
    });

    it("let 宣言の右辺に文字列を持てる", () => {
      const ast = parse('let name = "hello"');
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "VariableDeclaration",
            kind: "let",
            declarations: [
              {
                type: "VariableDeclarator",
                id: { type: "Identifier", name: "name" },
                init: { type: "Literal", value: "hello", raw: '"hello"' },
              },
            ],
          },
        ],
      } satisfies Program);
    });
  });

  describe("return 文", () => {
    it("識別子を返す return 文をパースできる", () => {
      const ast = parse("return x");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ReturnStatement",
            argument: { type: "Identifier", name: "x" },
          },
        ],
      } satisfies Program);
    });

    it("数値を返す return 文をパースできる", () => {
      const ast = parse("return 42");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "ReturnStatement",
            argument: { type: "Literal", value: 42, raw: "42" },
          },
        ],
      } satisfies Program);
    });
  });

  describe("複数文", () => {
    it("let 宣言と return 文を続けてパースできる", () => {
      const ast = parse("let x = 1\nreturn x");
      assert.deepEqual(ast, {
        type: "Program",
        body: [
          {
            type: "VariableDeclaration",
            kind: "let",
            declarations: [
              {
                type: "VariableDeclarator",
                id: { type: "Identifier", name: "x" },
                init: { type: "Literal", value: 1, raw: "1" },
              },
            ],
          },
          {
            type: "ReturnStatement",
            argument: { type: "Identifier", name: "x" },
          },
        ],
      } satisfies Program);
    });
  });
});
