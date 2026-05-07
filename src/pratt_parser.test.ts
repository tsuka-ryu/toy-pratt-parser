import { test } from "node:test";
import assert from "node:assert/strict";
import { expr } from "./pratt_parser.ts";

test("1", () => {
  assert.equal(expr("1"), "1");
});

test("1 + 2 * 3", () => {
  assert.equal(expr("1 + 2 * 3"), "(+ 1 (* 2 3))");
});

test("a + b * c * d + e", () => {
  assert.equal(expr("a + b * c * d + e"), "(+ (+ a (* (* b c) d)) e)");
});

test("f . g . h", () => {
  assert.equal(expr("f . g . h"), "(. f (. g h))");
});

test("1 + 2 + f . g . h * 3 * 4", () => {
  assert.equal(expr("1 + 2 + f . g . h * 3 * 4"), "(+ (+ 1 2) (* (* (. f (. g h)) 3) 4))");
});

test("--1 * 2", () => {
  assert.equal(expr("--1 * 2"), "(* (- (- 1)) 2)");
});

test("--f . g", () => {
  assert.equal(expr("--f . g"), "(- (- (. f g)))");
});

test("-9!", () => {
  assert.equal(expr("-9!"), "(- (! 9))");
});

test("f . g !", () => {
  assert.equal(expr("f . g !"), "(! (. f g))");
});

test("(((0)))", () => {
  assert.equal(expr("(((0)))"), "0");
});

test("x[0][1]", () => {
  assert.equal(expr("x[0][1]"), "([ ([ x 0) 1)");
});

test("a ? b : c ? d : e", () => {
  assert.equal(expr("a ? b : c ? d : e"), "(? a b (? c d e))");
});

test("a = 0 ? b : c = d", () => {
  assert.equal(expr("a = 0 ? b : c = d"), "(= a (= (? 0 b c) d))");
});
