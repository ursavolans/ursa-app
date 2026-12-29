// Reading and writing records in Postgres — server-only, strictly scoped by currentUserId() (#526).
// As in the prototype: check updatedAt before writing.
// If the server record is newer than what the screen saw, do not overwrite and return the fresh copy.
import { and, asc, eq, inArray } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import {
  type CollName,
  type HabitRow,
  type ProjectRow,
  type Row,
  collections,
} from "~/data/collections";
import { appDb } from "~/db/client";
import { habitSpheres, habits, projectSpheres, projects, spheres } from "~/db/schema";
import { currentUserId } from "~/server/auth-context";

export type SaveResult<C extends CollName> =
  | { ok: true; record: Row<C> }
  | { ok: false; code: "conflict"; record: Row<C> }
  | { ok: false; code: "not_found" };

/** Is the server record newer than what the screen saw? If the screen never saw it, also treat as newer. */
export function isNewer(server: Date, known: Date | null): boolean {
  return !known || server.getTime() > known.getTime();
}

// All collections share common fields (id, userId, createdAt, updatedAt, deletedAt) —
// from here we work with the table as "any table with these fields".
type Common = {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};
type ScopedTable = PgTable & {
  id: PgColumn;
  userId: PgColumn;
  updatedAt: PgColumn;
};

function tableOf(coll: CollName): ScopedTable {
  return collections[coll].table as unknown as ScopedTable;
}

const COMPOSITE_PK = new Set<CollName>(["diary", "settings"]);

/** Strip internal `userId` column before returning any record to the client. */
export function stripUserId<T extends { userId: string }>(row: T): Omit<T, "userId"> {
  const { userId: _u, ...rest } = row;
  return rest;
}

type Db = {
  select: ReturnType<typeof appDb>["select"];
  delete: ReturnType<typeof appDb>["delete"];
  insert: ReturnType<typeof appDb>["insert"];
};

type SphereLinkKind = "projectId" | "habitId";

async function sphereIdsByParent(
  tx: Db,
  kind: SphereLinkKind,
  parentIds: string[],
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (!parentIds.length) return map;
  if (kind === "projectId") {
    const rows = await tx
      .select()
      .from(projectSpheres)
      .where(inArray(projectSpheres.projectId, parentIds))
      .orderBy(asc(projectSpheres.position));
    for (const r of rows) {
      const list = map.get(r.projectId) ?? [];
      list.push(r.sphereId);
      map.set(r.projectId, list);
    }
    return map;
  }
  const rows = await tx
    .select()
    .from(habitSpheres)
    .where(inArray(habitSpheres.habitId, parentIds))
    .orderBy(asc(habitSpheres.position));
  for (const r of rows) {
    const list = map.get(r.habitId) ?? [];
    list.push(r.sphereId);
    map.set(r.habitId, list);
  }
  return map;
}

/** Keep only sphere IDs that actually belong to `userId` (prevents cross-user linking). */
export async function ownedSphereIds(
  tx: Db,
  userId: string,
  sphereIds: readonly string[],
): Promise<string[]> {
  const unique = [...new Set(sphereIds)];
  if (!unique.length) return [];
  const rows = await tx
    .select({ id: spheres.id })
    .from(spheres)
    .where(and(eq(spheres.userId, userId), inArray(spheres.id, unique)));
  const owned = new Set(rows.map((r) => r.id));
  return unique.filter((id) => owned.has(id));
}

function withProjectSpheres(
  row: typeof projects.$inferSelect,
  ids: Map<string, string[]>,
): ProjectRow {
  return { ...stripUserId(row), sphereIds: ids.get(row.id) ?? [] };
}

function withHabitSpheres(row: typeof habits.$inferSelect, ids: Map<string, string[]>): HabitRow {
  return { ...stripUserId(row), sphereIds: ids.get(row.id) ?? [] };
}

async function replaceProjectSpheres(
  tx: Db,
  userId: string,
  projectId: string,
  sphereIds: string[],
) {
  await tx.delete(projectSpheres).where(eq(projectSpheres.projectId, projectId));
  const owned = await ownedSphereIds(tx, userId, sphereIds);
  if (!owned.length) return;
  await tx
    .insert(projectSpheres)
    .values(owned.map((sphereId, position) => ({ projectId, sphereId, position })));
}

export async function replaceHabitSpheres(
  tx: Db,
  habitId: string,
  sphereIds: string[],
  userId = currentUserId(),
) {
  await tx.delete(habitSpheres).where(eq(habitSpheres.habitId, habitId));
  const owned = await ownedSphereIds(tx, userId, sphereIds);
  if (!owned.length) return;
  await tx
    .insert(habitSpheres)
    .values(owned.map((sphereId, position) => ({ habitId, sphereId, position })));
}

/** Verify parent FK references belong to `userId` so no user can attach to another user's records. */
async function ownsParents(
  tx: Db,
  coll: CollName,
  draft: Record<string, unknown>,
  userId: string,
): Promise<boolean> {
  if (
    (coll === "tasks" || coll === "milestones" || coll === "projectNotes") &&
    typeof draft.projectId === "string" &&
    draft.projectId
  ) {
    const [p] = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, draft.projectId), eq(projects.userId, userId)))
      .limit(1);
    if (!p) return false;
  }
  if (coll === "habitMarks" && typeof draft.habitId === "string" && draft.habitId) {
    const [h] = await tx
      .select({ id: habits.id })
      .from(habits)
      .where(and(eq(habits.id, draft.habitId), eq(habits.userId, userId)))
      .limit(1);
    if (!h) return false;
  }
  if (
    (coll === "sphereRatings" || coll === "spherePeriodNotes") &&
    typeof draft.sphereId === "string" &&
    draft.sphereId
  ) {
    const [s] = await tx
      .select({ id: spheres.id })
      .from(spheres)
      .where(and(eq(spheres.id, draft.sphereId), eq(spheres.userId, userId)))
      .limit(1);
    if (!s) return false;
  }
  return true;
}

export async function listRecords<C extends CollName>(
  coll: C,
  userId = currentUserId(),
): Promise<Row<C>[]> {
  if (coll === "projects") {
    const db = appDb();
    const rows = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(asc(projects.id));
    const ids = await sphereIdsByParent(
      db,
      "projectId",
      rows.map((r) => r.id),
    );
    return rows.map((r) => withProjectSpheres(r, ids)) as Row<C>[];
  }
  if (coll === "habits") {
    const db = appDb();
    const rows = await db
      .select()
      .from(habits)
      .where(eq(habits.userId, userId))
      .orderBy(asc(habits.id));
    const ids = await sphereIdsByParent(
      db,
      "habitId",
      rows.map((r) => r.id),
    );
    return rows.map((r) => withHabitSpheres(r, ids)) as Row<C>[];
  }
  const table = tableOf(coll);
  const rows = (await appDb()
    .select()
    .from(table)
    .where(eq(table.userId, userId))
    .orderBy(asc(table.id))) as Common[];
  return rows.map((r) => stripUserId(r)) as unknown as Row<C>[];
}

/** Write a single record (new or edit). draft has already been validated by Zod. */
export async function saveRecord<C extends CollName>(
  coll: C,
  draft: { id: string } & Record<string, unknown>,
  knownUpdatedAt: Date | null,
  now = new Date(),
  userId = currentUserId(),
): Promise<SaveResult<C>> {
  if (coll === "projects") {
    const { sphereIds, ...rest } = draft as { id: string; sphereIds?: string[] } & Record<
      string,
      unknown
    >;
    const nextSpheres = Array.isArray(sphereIds) ? sphereIds : undefined;
    return appDb().transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(projects)
        .where(eq(projects.id, draft.id))
        .for("update");
      if (current && current.userId !== userId) return { ok: false, code: "not_found" };
      if (current && isNewer(current.updatedAt, knownUpdatedAt)) {
        const ids = await sphereIdsByParent(tx, "projectId", [current.id]);
        return { ok: false, code: "conflict", record: withProjectSpheres(current, ids) as Row<C> };
      }
      const [saved] = await tx
        .insert(projects)
        .values({ ...rest, userId, createdAt: now, updatedAt: now } as typeof projects.$inferInsert)
        .onConflictDoUpdate({
          target: projects.id,
          set: { ...rest, updatedAt: now } as Partial<typeof projects.$inferInsert>,
        })
        .returning();
      if (nextSpheres) await replaceProjectSpheres(tx, userId, saved!.id, nextSpheres);
      const ids = await sphereIdsByParent(tx, "projectId", [saved!.id]);
      return { ok: true, record: withProjectSpheres(saved!, ids) as Row<C> };
    });
  }

  if (coll === "habits") {
    const { sphereIds, ...rest } = draft as { id: string; sphereIds?: string[] } & Record<
      string,
      unknown
    >;
    const nextSpheres = Array.isArray(sphereIds) ? sphereIds : undefined;
    return appDb().transaction(async (tx) => {
      const [current] = await tx.select().from(habits).where(eq(habits.id, draft.id)).for("update");
      if (current && current.userId !== userId) return { ok: false, code: "not_found" };
      if (current && isNewer(current.updatedAt, knownUpdatedAt)) {
        const ids = await sphereIdsByParent(tx, "habitId", [current.id]);
        return { ok: false, code: "conflict", record: withHabitSpheres(current, ids) as Row<C> };
      }
      const [saved] = await tx
        .insert(habits)
        .values({ ...rest, userId, createdAt: now, updatedAt: now } as typeof habits.$inferInsert)
        .onConflictDoUpdate({
          target: habits.id,
          set: { ...rest, updatedAt: now } as Partial<typeof habits.$inferInsert>,
        })
        .returning();
      if (nextSpheres) await replaceHabitSpheres(tx, saved!.id, nextSpheres, userId);
      const ids = await sphereIdsByParent(tx, "habitId", [saved!.id]);
      return { ok: true, record: withHabitSpheres(saved!, ids) as Row<C> };
    });
  }

  const table = tableOf(coll);
  const isComposite = COMPOSITE_PK.has(coll);
  return appDb().transaction(async (tx) => {
    if (!(await ownsParents(tx, coll, draft, userId))) {
      return { ok: false, code: "not_found" };
    }
    const [current] = (await tx
      .select()
      .from(table)
      .where(
        isComposite
          ? and(eq(table.userId, userId), eq(table.id, draft.id))
          : eq(table.id, draft.id),
      )
      .for("update")) as Common[];
    if (current && current.userId !== userId) {
      return { ok: false, code: "not_found" };
    }
    if (current && isNewer(current.updatedAt, knownUpdatedAt)) {
      return { ok: false, code: "conflict", record: stripUserId(current) as unknown as Row<C> };
    }
    // Date and period records reuse a deterministic ID when saved again after clearing.
    const revive =
      coll === "diary" || coll === "sphereRatings" || coll === "spherePeriodNotes"
        ? { deletedAt: null }
        : {};
    const [saved] = (await tx
      .insert(table)
      .values({ ...draft, userId, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({
        target: isComposite ? [table.userId, table.id] : table.id,
        set: { ...draft, ...revive, updatedAt: now },
      })
      .returning()) as Common[];
    return { ok: true, record: stripUserId(saved!) as unknown as Row<C> };
  });
}

/** Delete by marking deletedAt only; the record remains in the database. */
export async function removeRecord<C extends CollName>(
  coll: C,
  id: string,
  knownUpdatedAt: Date | null,
  now = new Date(),
  userId = currentUserId(),
): Promise<SaveResult<C>> {
  if (coll === "projects") {
    return appDb().transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(projects)
        .where(and(eq(projects.id, id), eq(projects.userId, userId)))
        .for("update");
      if (!current) return { ok: false, code: "not_found" };
      if (isNewer(current.updatedAt, knownUpdatedAt)) {
        const ids = await sphereIdsByParent(tx, "projectId", [current.id]);
        return { ok: false, code: "conflict", record: withProjectSpheres(current, ids) as Row<C> };
      }
      const [saved] = await tx
        .update(projects)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(projects.id, id), eq(projects.userId, userId)))
        .returning();
      const ids = await sphereIdsByParent(tx, "projectId", [saved!.id]);
      return { ok: true, record: withProjectSpheres(saved!, ids) as Row<C> };
    });
  }

  if (coll === "habits") {
    return appDb().transaction(async (tx) => {
      const [current] = await tx
        .select()
        .from(habits)
        .where(and(eq(habits.id, id), eq(habits.userId, userId)))
        .for("update");
      if (!current) return { ok: false, code: "not_found" };
      if (isNewer(current.updatedAt, knownUpdatedAt)) {
        const ids = await sphereIdsByParent(tx, "habitId", [current.id]);
        return { ok: false, code: "conflict", record: withHabitSpheres(current, ids) as Row<C> };
      }
      const [saved] = await tx
        .update(habits)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(habits.id, id), eq(habits.userId, userId)))
        .returning();
      const ids = await sphereIdsByParent(tx, "habitId", [saved!.id]);
      return { ok: true, record: withHabitSpheres(saved!, ids) as Row<C> };
    });
  }

  const table = tableOf(coll);
  return appDb().transaction(async (tx) => {
    const [current] = (await tx
      .select()
      .from(table)
      .where(and(eq(table.id, id), eq(table.userId, userId)))
      .for("update")) as Common[];
    if (!current) return { ok: false, code: "not_found" };
    if (isNewer(current.updatedAt, knownUpdatedAt)) {
      return { ok: false, code: "conflict", record: stripUserId(current) as unknown as Row<C> };
    }
    const [saved] = (await tx
      .update(table)
      .set({ deletedAt: now, updatedAt: now })
      .where(and(eq(table.id, id), eq(table.userId, userId)))
      .returning()) as Common[];
    return { ok: true, record: stripUserId(saved!) as unknown as Row<C> };
  });
}

/** Undo of a removal. A sphere keeps its links while it is removed, so clearing deletedAt is enough. */
export async function restoreSphere(
  id: string,
  knownUpdatedAt: Date | null,
  now = new Date(),
  userId = currentUserId(),
): Promise<SaveResult<"spheres">> {
  return appDb().transaction(async (tx) => {
    const [current] = await tx
      .select()
      .from(spheres)
      .where(and(eq(spheres.id, id), eq(spheres.userId, userId)))
      .for("update");
    if (!current) return { ok: false, code: "not_found" };
    if (isNewer(current.updatedAt, knownUpdatedAt)) {
      return { ok: false, code: "conflict", record: stripUserId(current) };
    }
    const [saved] = await tx
      .update(spheres)
      .set({ deletedAt: null, updatedAt: now })
      .where(and(eq(spheres.id, id), eq(spheres.userId, userId)))
      .returning();
    return { ok: true, record: stripUserId(saved!) };
  });
}
