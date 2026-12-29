// Turning an entry into another kind (#694): the new record is made and the old one left in a single
// transaction, so that neither is lost or doubled. "Undo" goes the same way back.
// Scoped strictly to currentUserId() (#526). What becomes of the old record: lib/turn-into.ts.
import { and, eq, gt, isNull } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { collections, type Draft, type Row } from "~/data/collections";
import { appDb } from "~/db/client";
import { habitMarks, taskSpheres, timeEntries } from "~/db/schema";
import { today } from "~/lib/dates";
import { habitMarkId, type HabitRecord } from "~/lib/habits";
import {
  type EntryColl,
  habitLeaving,
  ideaLeaving,
  type Leaving,
  taskLeaving,
} from "~/lib/turn-into";
import { currentUserId } from "~/server/auth-context";
import { isNewer, ownedSphereIds, replaceHabitSpheres, stripUserId } from "./records";

/** A record on the screen: which one and as of when. */
export type EntryRef = { coll: EntryColl; id: string; knownUpdatedAt: Date | null };
export type EntryRecord = { [C in EntryColl]: { coll: C; record: Draft<C> } }[EntryColl];

/** `at` is the time of the write: "Undo" names both records by it. */
export type TurnResult = { ok: true; at: Date } | { ok: false; code: "conflict" | "not_found" };

type Tx = Parameters<Parameters<ReturnType<typeof appDb>["transaction"]>[0]>[0];
type Common = { id: string; userId: string; updatedAt: Date; deletedAt: Date | null };

const tableOf = (coll: EntryColl) => {
  const table = collections[coll].table;
  return table as unknown as PgTable & { id: PgColumn; userId: PgColumn };
};

async function locked(tx: Tx, userId: string, { coll, id, knownUpdatedAt }: EntryRef) {
  const table = tableOf(coll);
  const [row] = (await tx
    .select()
    .from(table)
    .where(and(eq(table.id, id), eq(table.userId, userId)))
    .for("update")) as Common[];
  if (!row) return { ok: false, code: "not_found" } as const;
  if (isNewer(row.updatedAt, knownUpdatedAt)) return { ok: false, code: "conflict" } as const;
  return { ok: true, row } as const;
}

const write = (
  tx: Tx,
  userId: string,
  coll: EntryColl,
  id: string,
  fields: Record<string, unknown>,
) => {
  const table = tableOf(coll);
  return tx
    .update(table)
    .set(fields)
    .where(and(eq(table.id, id), eq(table.userId, userId)));
};

async function leavingOf(
  tx: Tx,
  userId: string,
  coll: EntryColl,
  row: Common,
  made: EntryRecord,
  now: Date,
): Promise<Leaving<Record<string, unknown>>> {
  const day = today(now);
  if (coll === "tasks") {
    const spent = await tx
      .select({ day: timeEntries.day })
      .from(timeEntries)
      .where(
        and(
          eq(timeEntries.taskId, row.id),
          eq(timeEntries.userId, userId),
          isNull(timeEntries.deletedAt),
          gt(timeEntries.minutes, 0),
        ),
      );
    const task = stripUserId(row) as unknown as Row<"tasks">;
    const { createdAt: _c, updatedAt: _u, deletedAt: _d, ...base } = task;
    return taskLeaving(base, task, { today: day, spentDays: spent.map((s) => s.day), at: now });
  }
  if (coll === "habits") {
    const [mark] = await tx
      .select({ value: habitMarks.value })
      .from(habitMarks)
      .where(
        and(
          eq(habitMarks.id, habitMarkId(row.id, day)),
          eq(habitMarks.userId, userId),
          isNull(habitMarks.deletedAt),
        ),
      );
    return habitLeaving(stripUserId(row) as unknown as HabitRecord, {
      today: day,
      markedToday: !!mark,
    });
  }
  return coll === "ideas" ? ideaLeaving(made.coll, made.record.id) : "remove";
}

export async function turnInto(
  from: EntryRef,
  made: EntryRecord,
  /** Spheres of a new task; a habit carries its own */
  taskSphereIds: readonly string[],
  now = new Date(),
  userId = currentUserId(),
): Promise<TurnResult> {
  return appDb().transaction(async (tx) => {
    const old = await locked(tx, userId, from);
    if (!old.ok) return old;
    if (old.row.deletedAt) return { ok: false, code: "conflict" };

    const leaving = await leavingOf(tx, userId, from.coll, old.row, made, now);
    const fields = leaving === "remove" ? { deletedAt: now } : leaving === "keep" ? {} : leaving;
    await write(tx, userId, from.coll, from.id, { ...fields, updatedAt: now });

    const { sphereIds, ...record } = made.record as { id: string; sphereIds?: string[] };
    await tx
      .insert(tableOf(made.coll))
      .values({ ...record, userId, createdAt: now, updatedAt: now });
    if (made.coll === "habits") await replaceHabitSpheres(tx, record.id, sphereIds ?? [], userId);
    const owned = made.coll === "tasks" ? await ownedSphereIds(tx, userId, taskSphereIds) : [];
    if (owned.length) {
      await tx
        .insert(taskSpheres)
        .values(owned.map((sphereId, position) => ({ taskId: record.id, sphereId, position })));
    }
    return { ok: true, at: now };
  });
}

/** "Undo": the new record is removed and the old one stands as it was before. */
export async function turnBack(
  made: EntryRef,
  back: EntryRecord & { knownUpdatedAt: Date | null },
  now = new Date(),
  userId = currentUserId(),
): Promise<TurnResult> {
  return appDb().transaction(async (tx) => {
    const { sphereIds: _, ...record } = back.record as { id: string; sphereIds?: string[] };
    const fresh = await locked(tx, userId, made);
    if (!fresh.ok) return fresh;
    const old = await locked(tx, userId, {
      coll: back.coll,
      id: record.id,
      knownUpdatedAt: back.knownUpdatedAt,
    });
    if (!old.ok) return old;
    await write(tx, userId, made.coll, made.id, { deletedAt: now, updatedAt: now });
    await write(tx, userId, back.coll, record.id, { ...record, deletedAt: null, updatedAt: now });
    return { ok: true, at: now };
  });
}
