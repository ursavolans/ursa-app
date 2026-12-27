import { expect, test } from "bun:test";
import { countWrite, isWriting } from "./writes";

const later = () => Date.now() + 1_000;

test("a write counts until a second after its answer", async () => {
  expect(isWriting()).toBe(false);
  const { promise, resolve } = Promise.withResolvers<string>();
  const write = countWrite(() => promise);
  expect(isWriting(later())).toBe(true);
  resolve("saved");
  expect(await write).toBe("saved");
  expect(isWriting()).toBe(true);
  expect(isWriting(later())).toBe(false);
});

test("a failed write leaves the count too, and the error reaches the caller", async () => {
  const write = countWrite(() => Promise.reject(new TypeError("no connection")));
  expect(isWriting(later())).toBe(true);
  expect(await write.catch((e: Error) => e.message)).toBe("no connection");
  expect(isWriting(later())).toBe(false);
});

test("of two writes the longer one decides", async () => {
  const slow = Promise.withResolvers<void>();
  const first = countWrite(() => slow.promise);
  await countWrite(async () => {});
  expect(isWriting(later())).toBe(true);
  slow.resolve();
  await first;
  expect(isWriting(later())).toBe(false);
});
