export interface GreetingOptions {
  /** Say it out loud. */
  loud?: boolean;
}

export function greeting({ loud = false }: GreetingOptions = {}): string {
  return loud ? "HELLO" : "Hello";
}
