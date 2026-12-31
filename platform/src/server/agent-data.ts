// Everything needed by /mcp tools (#177) in a single read pass. Read-only select queries.
// MCP agent access is strictly owner-only (OWNER_USER_ID, #526).
import { eq } from "drizzle-orm";
import { appDb } from "~/db/client";
import { taskSpheres, tasks as tasksTable, timeEntries } from "~/db/schema";
import type { AgentData } from "~/lib/agent-view";
import { OWNER_USER_ID } from "~/server/auth-context";
import { listRecords, stripUserId } from "~/server/records";

export async function loadAgentData(): Promise<AgentData> {
  const db = appDb();
  const [
    tasks,
    habits,
    habitMarks,
    projects,
    spheres,
    sphereRatings,
    milestones,
    notes,
    diary,
    links,
    times,
  ] = await Promise.all([
    listRecords("tasks", OWNER_USER_ID),
    listRecords("habits", OWNER_USER_ID),
    listRecords("habitMarks", OWNER_USER_ID),
    listRecords("projects", OWNER_USER_ID),
    listRecords("spheres", OWNER_USER_ID),
    listRecords("sphereRatings", OWNER_USER_ID),
    listRecords("milestones", OWNER_USER_ID),
    listRecords("projectNotes", OWNER_USER_ID),
    listRecords("diary", OWNER_USER_ID),
    db
      .select({
        taskId: taskSpheres.taskId,
        sphereId: taskSpheres.sphereId,
        position: taskSpheres.position,
      })
      .from(taskSpheres)
      .innerJoin(tasksTable, eq(tasksTable.id, taskSpheres.taskId))
      .where(eq(tasksTable.userId, OWNER_USER_ID)),
    db.select().from(timeEntries).where(eq(timeEntries.userId, OWNER_USER_ID)),
  ]);
  return {
    tasks,
    habits,
    habitMarks,
    projects,
    spheres,
    sphereRatings,
    milestones,
    notes,
    diary,
    taskSpheres: links,
    timeEntries: times.map(stripUserId),
  };
}

/** The shopping lists (#827) are read on their own: no other tool needs them. */
export const loadShopping = () => listRecords("shoppingItems", OWNER_USER_ID);
