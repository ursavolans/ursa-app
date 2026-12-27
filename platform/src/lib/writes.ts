// Writes on their way to the server, counted in the one place all of them pass (serverFnFetch in
// start.ts), so that an update does not cut one off (#744).

/** One action may consist of several writes: the next one leaves a moment after the last answer. */
const SETTLE_MS = 1_000;

let running = 0;
let lastEnd = Number.NEGATIVE_INFINITY;

export async function countWrite<T>(write: () => Promise<T>): Promise<T> {
  running++;
  try {
    return await write();
  } finally {
    running--;
    lastEnd = Date.now();
  }
}

export const isWriting = (now = Date.now()): boolean => running > 0 || now - lastEnd < SETTLE_MS;
