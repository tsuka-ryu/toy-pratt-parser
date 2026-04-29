import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { tokenize } from "./lexer.ts";
import type { Token } from "./lexer.ts";

describe("Lexer", () => {
  describe("数値リテラル", () => {
    it("整数をトークナイズできる", () => {
      const tokens = tokenize("42");
      assert.deepEqual(tokens, [
        { type: "NUMBER", value: "42" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
  });

  describe("文字列リテラル", () => {
    it("ダブルクォートの文字列をトークナイズできる", () => {
      const tokens = tokenize('"hello"');
      assert.deepEqual(tokens, [
        { type: "STRING", value: "hello" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
  });

  describe("識別子とキーワード", () => {
    it("識別子をトークナイズできる", () => {
      const tokens = tokenize("foo");
      assert.deepEqual(tokens, [
        { type: "IDENT", value: "foo" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("let キーワードをトークナイズできる", () => {
      const tokens = tokenize("let");
      assert.deepEqual(tokens, [
        { type: "LET", value: "let" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("if キーワードをトークナイズできる", () => {
      const tokens = tokenize("if");
      assert.deepEqual(tokens, [
        { type: "IF", value: "if" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("return キーワードをトークナイズできる", () => {
      const tokens = tokenize("return");
      assert.deepEqual(tokens, [
        { type: "RETURN", value: "return" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("キーワードを接頭辞に持つ識別子は IDENT になる", () => {
      const tokens = tokenize("iffy");
      assert.deepEqual(tokens, [
        { type: "IDENT", value: "iffy" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
  });

  describe("演算子", () => {
    it("+ をトークナイズできる", () => {
      const tokens = tokenize("+");
      assert.deepEqual(tokens, [
        { type: "PLUS", value: "+" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("- をトークナイズできる", () => {
      const tokens = tokenize("-");
      assert.deepEqual(tokens, [
        { type: "MINUS", value: "-" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("= をトークナイズできる", () => {
      const tokens = tokenize("=");
      assert.deepEqual(tokens, [
        { type: "EQ", value: "=" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
    it("== をトークナイズできる", () => {
      const tokens = tokenize("==");
      assert.deepEqual(tokens, [
        { type: "EQ_EQ", value: "==" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
  });

  describe("複合式", () => {
    it("let x = 1 + 2 をトークナイズできる", () => {
      const tokens = tokenize("let x = 1 + 2");
      assert.deepEqual(tokens, [
        { type: "LET", value: "let" },
        { type: "IDENT", value: "x" },
        { type: "EQ", value: "=" },
        { type: "NUMBER", value: "1" },
        { type: "PLUS", value: "+" },
        { type: "NUMBER", value: "2" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });

    it("空白・タブ・改行を無視する", () => {
      const tokens = tokenize("  42  \n\t  ");
      assert.deepEqual(tokens, [
        { type: "NUMBER", value: "42" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });

    it("複数行のコードをトークナイズできる", () => {
      const tokens = tokenize("let x = 1\nreturn x");
      assert.deepEqual(tokens, [
        { type: "LET", value: "let" },
        { type: "IDENT", value: "x" },
        { type: "EQ", value: "=" },
        { type: "NUMBER", value: "1" },
        { type: "RETURN", value: "return" },
        { type: "IDENT", value: "x" },
        { type: "EOF", value: "" },
      ] satisfies Token[]);
    });
  });
});
