import { greeting, type GreetingOptions } from "./greeting.ts";

export type { GreetingOptions };

/** Says hello, to the world by default. */
export function hello(name = "World", options?: GreetingOptions): string {
  return `${greeting(options)} ${name}!`;
}
