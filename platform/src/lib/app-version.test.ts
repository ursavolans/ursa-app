import { describe, expect, test } from "bun:test";
import {
  APP_VERSION,
  forgetTriedVersion,
  heldWhileLeaving,
  keepTriedVersion,
  leaveForUpdate,
  triedVersion,
  versionOf,
  versionStep,
} from "./app-version";

const OLD = "mjo1aaaa";
const NEW = "mjo2bbbb";
const base = { running: OLD, answer: NEW, tried: null, quiet: true };

const memory = () => {
  const kept = new Map<string, string>();
  return {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  };
};
const refuse = () => {
  throw new DOMException("refused", "QuotaExceededError");
};

test("without a build the version is dev", () => {
  expect(APP_VERSION).toBe("dev");
});

describe("versionOf", () => {
  test("takes the name of a build", () => {
    expect(versionOf(`${NEW}\n`)).toBe(NEW);
    expect(versionOf(Date.now().toString(36))).not.toBeNull();
    expect(versionOf("dev")).toBe("dev");
  });

  test("takes nothing else for a name", () => {
    for (const text of ["", "ok", "<!DOCTYPE html>", "Bad gateway", '{"code":"x"}', "MJO2BBBB"])
      expect(versionOf(text)).toBeNull();
  });
});

describe("versionStep", () => {
  test("the same version stays", () => {
    expect(versionStep({ ...base, answer: OLD })).toBe("stay");
  });

  test("another version is loaded at a quiet moment and waits for one otherwise", () => {
    expect(versionStep(base)).toBe("load");
    expect(versionStep({ ...base, quiet: false })).toBe("wait");
  });

  test("a rollback is loaded like any other version", () => {
    expect(versionStep({ running: NEW, answer: OLD, tried: NEW, quiet: true })).toBe("load");
  });

  test("a version that was tried is not loaded again", () => {
    expect(versionStep({ ...base, tried: NEW })).toBe("stay");
    expect(versionStep({ ...base, tried: NEW, quiet: false })).toBe("stay");
  });

  test("an unknown version changes nothing", () => {
    expect(versionStep({ ...base, answer: null })).toBe("stay");
  });

  test("without a storage nothing is loaded", () => {
    expect(versionStep({ ...base, tried: undefined })).toBe("stay");
  });
});

test("a failed request is held back only while the application leaves for an update", async () => {
  const failed = (holdMs: number) =>
    Promise.race([
      heldWhileLeaving(new TypeError("cut off"), holdMs).catch((e: Error) => e.message),
      Bun.sleep(20).then(() => "held"),
    ]);
  expect(await failed(200)).toBe("cut off");
  leaveForUpdate();
  expect(await failed(200)).toBe("held");
  expect(await failed(1)).toBe("cut off");
});

describe("the version that was tried", () => {
  test("is remembered and forgotten", () => {
    const store = memory();
    expect(triedVersion(store)).toBeNull();
    expect(keepTriedVersion(NEW, store)).toBe(true);
    expect(triedVersion(store)).toBe(NEW);
    forgetTriedVersion(store);
    expect(triedVersion(store)).toBeNull();
  });

  test("says so when it cannot be remembered", () => {
    expect(triedVersion(null)).toBeUndefined();
    expect(keepTriedVersion(NEW, null)).toBe(false);
    const full = { ...memory(), setItem: refuse };
    expect(keepTriedVersion(NEW, full)).toBe(false);
    expect(triedVersion({ ...memory(), getItem: refuse })).toBeUndefined();
  });
});
