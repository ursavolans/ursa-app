// Cross-device timer server functions (#766): Zod-validated RPCs over src/server/timers.ts.
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { recordId } from "~/data/collections";
import { isDay } from "~/lib/dates";
import { MAX_SEGMENTS } from "~/lib/parallel-time";
import {
  creditHabitGoal,
  focusTimer,
  importTimers,
  listTimerPool,
  stopTimer,
  toggleTimer,
  touchTimerActivity,
} from "~/server/timers";

const shortErrors = createMiddleware({ type: "function" }).server(async ({ next }) => {
  try {
    return await next();
  } catch (e) {
    if (e instanceof z.ZodError) throw new Error("invalid");
    console.error("timer-fns:", e);
    throw new Error("server_error");
  }
});

const dayInput = z
  .string()
  .refine(isDay, "Not a day")
  .transform((d) => d);

const timerKeyInput = z
  .string()
  .regex(/^(task|habit):[A-Za-z0-9_.~:@+-]{1,120}$/)
  .refine((k) => !k.endsWith(":.") && !k.endsWith(":.."));

const timerItemInput = z
  .object({
    kind: z.enum(["task", "habit"]),
    id: recordId,
    title: z.string().max(200),
    color: z.string().max(50),
    day: dayInput,
    leftMin: z
      .number()
      .finite()
      .min(0)
      .max(24 * 60)
      .optional(),
  })
  .strict();

const segmentTuple = z.tuple([z.number().int().min(0), z.number().int().min(0)]);

const legacyTimerInput = timerItemInput
  .extend({
    startedAt: z.number().int().min(0).optional(),
    runningSince: z.number().int().min(0).nullable(),
    accMs: z
      .number()
      .min(0)
      .max(365 * 24 * 3_600_000),
    segs: z.array(segmentTuple).max(MAX_SEGMENTS).optional(),
    touchedAt: z.number().int().min(0).optional(),
    lastActiveAt: z.number().int().min(0).optional(),
  })
  .strict();

/** Fetch the current user's active and paused timer pool. */
export const listTimersFn = createServerFn({ method: "GET" })
  .middleware([shortErrors])
  .handler(() => listTimerPool());

/** Start a timer in parallel, or pause/resume an existing one. */
export const toggleTimerFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(timerItemInput)
  .handler(({ data }) => toggleTimer(data));

/** Choose which active or paused timer is shown on the floating panel. */
export const focusTimerFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ key: timerKeyInput }).strict())
  .handler(({ data }) => focusTimer(data.key));

/** Stop a timer atomically and record its elapsed minutes to the task or habit. */
export const stopTimerFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ key: timerKeyInput }).strict())
  .handler(({ data }) => stopTimer(data.key));

export const creditHabitGoalFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ key: timerKeyInput, startedAt: z.number().int().nonnegative() }).strict())
  .handler(({ data }) => creditHabitGoal(data.key, data.startedAt));

/** One-time migration of legacy browser-local timers to the server. */
export const importTimersFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .validator(z.object({ sessions: z.array(legacyTimerInput).max(50) }).strict())
  .handler(({ data }) => importTimers(data.sessions));

/** Passive activity heartbeat for running timers (preserves sleep anchors on the server). */
export const touchTimerActivityFn = createServerFn({ method: "POST" })
  .middleware([shortErrors])
  .handler(() => touchTimerActivity());
