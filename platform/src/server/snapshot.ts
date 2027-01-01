// "Download everything" / "Upload from file" / "Erase everything" (P5.13, #201).
// File format matches snapshot() in the prototype. Task time is monthly in the file (timeLogs),
// and one row per task per day in the database. "Erase" preserves settings and sessions.
// Scheduled backups are not here (P6): in the summary they show "not yet".
// Here: export, summary, "Erase", and server function entry points. Database merge is in
// snapshot-apply.ts, and file-to-column values are in snapshot-values.ts (#330).
import { and, count, eq, inArray, isNull } from "drizzle-orm";
import { appDb } from "~/db/client";
import * as t from "~/db/schema";
import { currentUserId } from "~/server/auth-context";
import {
  COLLS,
  type CurrentIndex,
  type ImportPlan,
  type ProtoRec,
  type SnapshotFile,
  type TimeEntryLike,
  planImport,
  readDump,
  SCHEMA,
  timeLogsFromEntries,
} from "~/lib/snapshot";
import { type Exec, type Tx, applyPlan } from "./snapshot-apply";

export { applyPlan };

export type DataSummary = { records: number; lastExportAt: string | null };

const iso = (d: Date | null | undefined): string | null => (d ? d.toISOString() : null);

function base(row: { id: string; createdAt: Date; updatedAt: Date; deletedAt: Date | null }) {
  return {
    id: row.id,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
    deletedAt: iso(row.deletedAt),
  };
}

function byParent(
  rows: { position: number; sphereId: string; parent: string }[],
): Map<string, string[]> {
  const grouped = new Map<string, { position: number; sphereId: string }[]>();
  for (const r of rows) {
    const list = grouped.get(r.parent) ?? [];
    list.push(r);
    grouped.set(r.parent, list);
  }
  const out = new Map<string, string[]>();
  for (const [parent, list] of grouped) {
    list.sort((a, b) => a.position - b.position);
    out.set(
      parent,
      list.map((r) => r.sphereId),
    );
  }
  return out;
}

export async function loadSnapshot(
  db: Exec,
  exportedAt = new Date(),
  userId = currentUserId(),
): Promise<SnapshotFile> {
  const [
    sphereRows,
    projectRows,
    psRows,
    milestoneRows,
    taskRows,
    tsRows,
    timeRows,
    habitRows,
    hsRows,
    markRows,
    noteRows,
    photoRows,
    outboxRows,
    dayLogRows,
    goalRows,
    ideaRows,
    shoppingRows,
    subscriptionRows,
    leftoverRows,
    settingsRows,
    diaryRows,
    sphereRatingRows,
    spherePeriodNoteRows,
  ] = await Promise.all([
    db.select().from(t.spheres).where(eq(t.spheres.userId, userId)),
    db.select().from(t.projects).where(eq(t.projects.userId, userId)),
    db
      .select({
        projectId: t.projectSpheres.projectId,
        sphereId: t.projectSpheres.sphereId,
        position: t.projectSpheres.position,
      })
      .from(t.projectSpheres)
      .innerJoin(t.projects, eq(t.projects.id, t.projectSpheres.projectId))
      .where(eq(t.projects.userId, userId)),
    db.select().from(t.milestones).where(eq(t.milestones.userId, userId)),
    db.select().from(t.tasks).where(eq(t.tasks.userId, userId)),
    db
      .select({
        taskId: t.taskSpheres.taskId,
        sphereId: t.taskSpheres.sphereId,
        position: t.taskSpheres.position,
      })
      .from(t.taskSpheres)
      .innerJoin(t.tasks, eq(t.tasks.id, t.taskSpheres.taskId))
      .where(eq(t.tasks.userId, userId)),
    db.select().from(t.timeEntries).where(eq(t.timeEntries.userId, userId)),
    db.select().from(t.habits).where(eq(t.habits.userId, userId)),
    db
      .select({
        habitId: t.habitSpheres.habitId,
        sphereId: t.habitSpheres.sphereId,
        position: t.habitSpheres.position,
      })
      .from(t.habitSpheres)
      .innerJoin(t.habits, eq(t.habits.id, t.habitSpheres.habitId))
      .where(eq(t.habits.userId, userId)),
    db.select().from(t.habitMarks).where(eq(t.habitMarks.userId, userId)),
    db.select().from(t.projectNotes).where(eq(t.projectNotes.userId, userId)),
    db.select().from(t.photos).where(eq(t.photos.userId, userId)),
    db.select().from(t.outbox).where(eq(t.outbox.userId, userId)),
    db.select().from(t.dayLogs).where(eq(t.dayLogs.userId, userId)),
    db.select().from(t.goals).where(eq(t.goals.userId, userId)),
    db.select().from(t.ideas).where(eq(t.ideas.userId, userId)),
    db.select().from(t.shoppingItems).where(eq(t.shoppingItems.userId, userId)),
    db.select().from(t.subscriptions).where(eq(t.subscriptions.userId, userId)),
    db.select().from(t.leftovers).where(eq(t.leftovers.userId, userId)),
    db.select().from(t.settings).where(eq(t.settings.userId, userId)),
    db.select().from(t.diary).where(eq(t.diary.userId, userId)),
    db.select().from(t.sphereRatings).where(eq(t.sphereRatings.userId, userId)),
    db.select().from(t.spherePeriodNotes).where(eq(t.spherePeriodNotes.userId, userId)),
  ]);

  const projectSpheres = byParent(
    psRows.map((r) => ({ parent: r.projectId, sphereId: r.sphereId, position: r.position })),
  );
  const taskSpheres = byParent(
    tsRows.map((r) => ({ parent: r.taskId, sphereId: r.sphereId, position: r.position })),
  );
  const habitSpheres = byParent(
    hsRows.map((r) => ({ parent: r.habitId, sphereId: r.sphereId, position: r.position })),
  );

  const timeLike: TimeEntryLike[] = timeRows.map((r) => ({
    taskId: r.taskId,
    day: r.day,
    minutes: r.minutes,
    segments: r.segments,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
    deletedAt: iso(r.deletedAt),
  }));

  const leftovers = (coll: string) =>
    leftoverRows
      .filter((r) => r.collection === coll)
      .map((r) => {
        const data = r.data;
        const rec =
          data && typeof data === "object" && !Array.isArray(data) ? { ...data } : { id: r.id };
        return { ...rec, id: r.id } as ProtoRec;
      });

  const settingsRow = settingsRows.find((r) => r.id === "main") ?? null;

  return {
    app: "Ursa Life",
    schemaVersion: SCHEMA,
    exportedAt: exportedAt.toISOString(),
    settings: settingsRow
      ? {
          ...base(settingsRow),
          theme: settingsRow.theme,
          groupMode: settingsRow.groupMode,
          showRating: settingsRow.showRating,
          spheresSetup: settingsRow.spheresSetup,
          lastExportAt: iso(settingsRow.lastExportAt),
          schemaVersion: settingsRow.schemaVersion,
        }
      : null,
    data: {
      spheres: sphereRows.map((r) => ({
        ...base(r),
        title: r.title,
        includes: r.includes,
        vision: r.vision,
        color: r.color,
        icon: r.icon,
        order: r.order,
        archived: r.archived,
      })),
      projects: projectRows.map((r) => ({
        ...base(r),
        title: r.title,
        vision: r.vision,
        results: r.results,
        icon: r.icon,
        cover: r.cover,
        plate: r.plate,
        year: r.year,
        years: r.years,
        focusYears: r.focusYears,
        deadline: r.deadline,
        status: r.status,
        nextTaskId: r.nextTaskId,
        currentStageId: r.currentStageId,
        pinnedNoteId: r.pinnedNoteId,
        link: r.link,
        links: r.links,
        obsidianNote: r.obsidianNote,
        order: r.order,
        starred: r.starred,
        closedAt: iso(r.closedAt),
        sphereIds: projectSpheres.get(r.id) ?? [],
      })),
      milestones: milestoneRows.map((r) => ({
        ...base(r),
        projectId: r.projectId,
        title: r.title,
        order: r.order,
        achieved: r.achieved,
      })),
      tasks: taskRows.map((r) => ({
        ...base(r),
        title: r.title,
        note: r.note,
        projectId: r.projectId,
        date: r.date,
        dayPart: r.dayPart,
        time: r.time,
        order: r.order,
        orderS: r.orderS,
        orderP: r.orderP,
        orderN: r.orderN,
        status: r.status,
        doneAt: iso(r.doneAt),
        rating: r.rating,
        firstPlannedDate: r.firstPlannedDate,
        carriedCount: r.carriedCount,
        nowDay: r.nowDay,
        repeat: r.repeat,
        repeatDone: r.repeatDone,
        repeatSkip: r.repeatSkip,
        sphereIds: taskSpheres.get(r.id) ?? [],
      })),
      notes: leftovers("notes"),
      projectNotes: noteRows.map((r) => ({
        ...base(r),
        projectId: r.projectId,
        date: r.date,
        text: r.text,
        photoId: r.photoId,
        photoIds: r.photoIds,
      })),
      photos: photoRows.map((r) => ({ ...base(r), data: r.data })),
      habits: habitRows.map((r) => ({
        ...base(r),
        title: r.title,
        kind: r.kind,
        dir: r.dir,
        goal: r.goal,
        unit: r.unit,
        step: r.step,
        weekdays: r.weekdays,
        pastPlans: r.pastPlans,
        dayPart: r.dayPart,
        color: r.color,
        icon: r.icon,
        projectId: r.projectId,
        archived: r.archived,
        inBalance: r.inBalance,
        order: r.order,
        orderS: r.orderS,
        orderP: r.orderP,
        orderN: r.orderN,
        nowDay: r.nowDay,
        startDate: r.startDate,
        endDate: r.endDate,
        sphereIds: habitSpheres.get(r.id) ?? [],
      })),
      habitLogs: leftovers("habitLogs"),
      habitMarks: markRows.map((r) => ({
        ...base(r),
        habitId: r.habitId,
        day: r.day,
        value: r.value,
        slip: r.slip,
      })),
      timeLogs: timeLogsFromEntries(timeLike),
      outbox: outboxRows.map((r) => ({
        ...base(r),
        kind: r.kind,
        projectId: r.projectId,
        refId: r.refId,
        text: r.text,
        day: r.day,
        deliveredAt: iso(r.deliveredAt),
      })),
      dayLogs: dayLogRows.map((r) => ({ ...base(r), day: r.day, time: r.time, text: r.text })),
      goals: goalRows.map((r) => ({
        ...base(r),
        title: r.title,
        why: r.why,
        years: r.years,
        status: r.status,
        closedAt: iso(r.closedAt),
        projectIds: r.projectIds,
        sphereIds: r.sphereIds,
        order: r.order,
      })),
      ideas: ideaRows.map((r) => ({
        ...base(r),
        day: r.day,
        text: r.text,
        grownKind: r.grownKind,
        grownId: r.grownId,
        keptDay: r.keptDay,
      })),
      shoppingItems: shoppingRows.map((r) => ({
        ...base(r),
        list: r.list,
        title: r.title,
        section: r.section,
        category: r.category,
        checked: r.checked,
        checkedAt: iso(r.checkedAt),
        photoId: r.photoId,
        url: r.url,
        note: r.note,
        order: r.order,
      })),
      subscriptions: subscriptionRows.map((r) => ({
        ...base(r),
        name: r.name,
        amount: r.amount,
        currency: r.currency,
        cycle: r.cycle,
        nextRenewal: r.nextRenewal,
        status: r.status,
        remindDays: r.remindDays,
        paymentMethod: r.paymentMethod,
        url: r.url,
        note: r.note,
      })),
      // Diary (#158): one entry per day, record id is the day itself.
      diary: diaryRows.map((r) => ({
        ...base(r),
        day: r.day,
        text: r.text,
        mood: r.mood,
        moodLabel: r.moodLabel,
        energy: r.energy,
        fav: r.fav,
        photoId: r.photoId,
      })),
      sphereRatings: sphereRatingRows.map((r) => ({
        ...base(r),
        sphereId: r.sphereId,
        day: r.day,
        value: r.value,
      })),
      spherePeriodNotes: spherePeriodNoteRows.map((r) => ({
        ...base(r),
        sphereId: r.sphereId,
        periodKey: r.periodKey,
        text: r.text,
      })),
    },
  };
}

export async function summarize(db: Exec, userId = currentUserId()): Promise<DataSummary> {
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
  const [
    spheres,
    projects,
    milestones,
    tasks,
    habits,
    marks,
    notes,
    photos,
    outbox,
    dayLogs,
    goals,
    ideas,
    shoppingItems,
    subscriptions,
    diaryCount,
    timeRows,
    leftoverRows,
    settingsRows,
  ] = await Promise.all([
    n(
      db
        .select({ n: count() })
        .from(t.spheres)
        .where(and(eq(t.spheres.userId, userId), isNull(t.spheres.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.projects)
        .where(and(eq(t.projects.userId, userId), isNull(t.projects.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.milestones)
        .where(and(eq(t.milestones.userId, userId), isNull(t.milestones.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.tasks)
        .where(and(eq(t.tasks.userId, userId), isNull(t.tasks.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.habits)
        .where(and(eq(t.habits.userId, userId), isNull(t.habits.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.habitMarks)
        .where(and(eq(t.habitMarks.userId, userId), isNull(t.habitMarks.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.projectNotes)
        .where(and(eq(t.projectNotes.userId, userId), isNull(t.projectNotes.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.photos)
        .where(and(eq(t.photos.userId, userId), isNull(t.photos.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.outbox)
        .where(and(eq(t.outbox.userId, userId), isNull(t.outbox.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.dayLogs)
        .where(and(eq(t.dayLogs.userId, userId), isNull(t.dayLogs.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.goals)
        .where(and(eq(t.goals.userId, userId), isNull(t.goals.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.ideas)
        .where(and(eq(t.ideas.userId, userId), isNull(t.ideas.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.shoppingItems)
        .where(and(eq(t.shoppingItems.userId, userId), isNull(t.shoppingItems.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.subscriptions)
        .where(and(eq(t.subscriptions.userId, userId), isNull(t.subscriptions.deletedAt))),
    ),
    n(
      db
        .select({ n: count() })
        .from(t.diary)
        .where(and(eq(t.diary.userId, userId), isNull(t.diary.deletedAt))),
    ),
    db
      .select({ day: t.timeEntries.day, deletedAt: t.timeEntries.deletedAt })
      .from(t.timeEntries)
      .where(eq(t.timeEntries.userId, userId)),
    db.select({ data: t.leftovers.data }).from(t.leftovers).where(eq(t.leftovers.userId, userId)),
    db
      .select({ lastExportAt: t.settings.lastExportAt })
      .from(t.settings)
      .where(and(eq(t.settings.userId, userId), eq(t.settings.id, "main"))),
  ]);
  const months = new Set<string>();
  for (const row of timeRows) if (!row.deletedAt) months.add(row.day.slice(0, 7));
  let leftoverLive = 0;
  for (const row of leftoverRows) {
    const data = row.data;
    const deleted =
      data && typeof data === "object" && !Array.isArray(data)
        ? (data as { deletedAt?: unknown }).deletedAt
        : null;
    if (!deleted) leftoverLive++;
  }
  return {
    records:
      spheres +
      projects +
      milestones +
      tasks +
      habits +
      marks +
      notes +
      photos +
      outbox +
      dayLogs +
      goals +
      ideas +
      shoppingItems +
      subscriptions +
      diaryCount +
      months.size +
      leftoverLive,
    lastExportAt: iso(settingsRows[0]?.lastExportAt ?? null),
  };
}

/** Erase records for `userId` only. Settings, sessions, and other users remain intact. */
export async function wipeData(tx: Tx, userId = currentUserId()) {
  const habitIds = (
    await tx.select({ id: t.habits.id }).from(t.habits).where(eq(t.habits.userId, userId))
  ).map((r) => r.id);
  const taskIds = (
    await tx.select({ id: t.tasks.id }).from(t.tasks).where(eq(t.tasks.userId, userId))
  ).map((r) => r.id);
  const projectIds = (
    await tx.select({ id: t.projects.id }).from(t.projects).where(eq(t.projects.userId, userId))
  ).map((r) => r.id);

  await tx.delete(t.timers).where(eq(t.timers.userId, userId));
  await tx.delete(t.timeEntries).where(eq(t.timeEntries.userId, userId));
  await tx.delete(t.habitMarks).where(eq(t.habitMarks.userId, userId));
  if (habitIds.length) {
    await tx.delete(t.habitSpheres).where(inArray(t.habitSpheres.habitId, habitIds));
  }
  await tx.delete(t.habits).where(eq(t.habits.userId, userId));
  if (taskIds.length) {
    await tx.delete(t.taskSpheres).where(inArray(t.taskSpheres.taskId, taskIds));
  }
  await tx
    .update(t.projects)
    .set({ nextTaskId: null, currentStageId: null, pinnedNoteId: null })
    .where(eq(t.projects.userId, userId));
  await tx.delete(t.tasks).where(eq(t.tasks.userId, userId));
  await tx.delete(t.projectNotes).where(eq(t.projectNotes.userId, userId));
  await tx.delete(t.diary).where(eq(t.diary.userId, userId));
  await tx.delete(t.photos).where(eq(t.photos.userId, userId));
  await tx.delete(t.milestones).where(eq(t.milestones.userId, userId));
  await tx.delete(t.outbox).where(eq(t.outbox.userId, userId));
  await tx.delete(t.dayLogs).where(eq(t.dayLogs.userId, userId));
  await tx.delete(t.goals).where(eq(t.goals.userId, userId));
  await tx.delete(t.ideas).where(eq(t.ideas.userId, userId));
  await tx.delete(t.shoppingItems).where(eq(t.shoppingItems.userId, userId));
  await tx.delete(t.subscriptions).where(eq(t.subscriptions.userId, userId));
  if (projectIds.length) {
    await tx.delete(t.projectSpheres).where(inArray(t.projectSpheres.projectId, projectIds));
  }
  await tx.delete(t.projects).where(eq(t.projects.userId, userId));
  await tx.delete(t.spherePeriodNotes).where(eq(t.spherePeriodNotes.userId, userId));
  await tx.delete(t.sphereRatings).where(eq(t.sphereRatings.userId, userId));
  await tx.delete(t.spheres).where(eq(t.spheres.userId, userId));
  await tx.delete(t.leftovers).where(eq(t.leftovers.userId, userId));
}

export async function indexOf(db: Exec, userId = currentUserId()): Promise<CurrentIndex> {
  const snap = await loadSnapshot(db, new Date(), userId);
  const index: CurrentIndex = {};
  for (const coll of COLLS) {
    const map: Record<string, string> = {};
    for (const rec of snap.data[coll] ?? []) map[rec.id] = String(rec.updatedAt ?? "");
    index[coll] = map;
  }
  return index;
}

export async function previewDump(
  obj: unknown,
  userId = currentUserId(),
): Promise<
  | { ok: true; plan: Pick<ImportPlan, "add" | "upd" | "same" | "bad"> }
  | { ok: false; error: "not-file" | "newer" }
> {
  const read = readDump(obj);
  if (!read.ok) return read;
  const plan = planImport(read.dump, await indexOf(appDb(), userId));
  return { ok: true, plan: { add: plan.add, upd: plan.upd, same: plan.same, bad: plan.bad } };
}

export async function importDump(
  obj: unknown,
  userId = currentUserId(),
): Promise<{ done: number; total: number }> {
  const read = readDump(obj);
  if (!read.ok) throw new Error(read.error === "newer" ? "newer" : "not-file");
  return appDb().transaction(async (tx) => {
    const plan = planImport(read.dump, await indexOf(tx, userId));
    const done = await applyPlan(tx, plan.items, new Date(), userId);
    return { done, total: plan.items.length };
  });
}

export async function wipeAll(userId = currentUserId()) {
  await appDb().transaction((tx) => wipeData(tx, userId));
}
