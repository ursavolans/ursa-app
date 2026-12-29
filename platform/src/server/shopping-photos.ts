// Server operations for optional Shopping item photos (#72): stored in `ursa.photos`
// so thumbnails load lazily and snapshot export/import stays unified.
import { and, eq, isNull } from "drizzle-orm";
import { appDb } from "~/db/client";
import { photos } from "~/db/schema";

/** Read a single active photo data URL by ID. */
export async function getShoppingPhoto(id: string): Promise<string | null> {
  const [photo] = await appDb()
    .select({ data: photos.data })
    .from(photos)
    .where(and(eq(photos.id, id), isNull(photos.deletedAt)))
    .limit(1);
  return photo?.data ?? null;
}

/** Store a compressed JPEG data URL for a shopping item (idempotent on retries). */
export async function saveShoppingPhoto(
  id: string,
  data: string,
  now = new Date(),
): Promise<{ ok: true }> {
  await appDb()
    .insert(photos)
    .values({ id, data, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: photos.id });
  return { ok: true };
}

/** Soft-delete a replaced or removed shopping item photo so unused images drop out of backups. */
export async function retireShoppingPhoto(id: string, now = new Date()): Promise<{ ok: true }> {
  await appDb()
    .update(photos)
    .set({ deletedAt: now, updatedAt: now })
    .where(and(eq(photos.id, id), isNull(photos.deletedAt)));
  return { ok: true };
}
