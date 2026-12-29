// Task spheres are stored in a separate task_spheres table. Both screens and agents write to it (#177).
// Strictly scoped by currentUserId() so a user cannot relink another user's tasks or spheres (#526).
import { and, eq } from "drizzle-orm";
import { appDb } from "~/db/client";
import { taskSpheres, tasks } from "~/db/schema";
import { currentUserId } from "~/server/auth-context";
import { ownedSphereIds } from "~/server/records";

/** Replace a task's spheres completely (matching sphereIds in the prototype). */
export async function replaceTaskSpheres(
  taskId: string,
  sphereIds: readonly string[],
  userId = currentUserId(),
) {
  await appDb().transaction(async (tx) => {
    const [task] = await tx
      .select({ id: tasks.id })
      .from(tasks)
      .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
      .limit(1);
    if (!task) return;
    await tx.delete(taskSpheres).where(eq(taskSpheres.taskId, taskId));
    const ids = await ownedSphereIds(tx, userId, sphereIds);
    if (!ids.length) return;
    await tx
      .insert(taskSpheres)
      .values(ids.map((sphereId, position) => ({ taskId, sphereId, position })));
  });
}
