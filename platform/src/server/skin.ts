import { and, eq } from "drizzle-orm";
import { appDb } from "~/db/client";
import { settings } from "~/db/schema";
import { DEFAULT_SKIN, type Skin, resolveSkin } from "~/lib/skin";
import { currentUserId } from "~/server/auth-context";

/** Theme from settings for the current user; legacy values (A–D) resolve to Frosted Light ("frosted"). */
export async function readSkin(userId = currentUserId()): Promise<Skin> {
  try {
    const [row] = await appDb()
      .select({ theme: settings.theme })
      .from(settings)
      .where(and(eq(settings.userId, userId), eq(settings.id, "main")))
      .limit(1);
    return resolveSkin(row?.theme);
  } catch (e) {
    console.error("Theme: failed to read from settings", e);
    return DEFAULT_SKIN;
  }
}
