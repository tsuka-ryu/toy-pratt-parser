import { test } from "node:test";
import assert from "node:assert/strict";
import { expr } from "./pratt_parser.ts";

test("1", () => {
  assert.equal(expr("1"), "1");
});

test("1 + 2 * 3", () => {
  assert.equal(expr("1 + 2 * 3"), "(+ 1 (* 2 3))");
});
