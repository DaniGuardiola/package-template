import { expect, test } from "bun:test";
import { hello } from "../src/index.ts";

test("greets the world by default", () => {
  expect(hello()).toBe("Hello World!");
});

test("greets someone, loudly", () => {
  expect(hello("Dani", { loud: true })).toBe("HELLO Dani!");
});
