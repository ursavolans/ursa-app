// Plate of a project without a photo: which of the four drawings of the theme it takes.
// A project may store a chosen plate (1..4, #874); without one it falls back to its id so existing
// projects keep the drawing they had on every device.
// Drawings: public/art/plate-<theme>-1…4.svg, attached in styles/tokens.css (--plate-1…4).
import { okCover } from "./projects";

export const PLATES = 4;

/** 1–4: the stored choice when valid, otherwise derived from the characters of the id (FNV-1a). */
export function plateOf(id: string, chosen?: number | null): number {
  if (typeof chosen === "number" && Number.isInteger(chosen) && chosen >= 1 && chosen <= PLATES)
    return chosen;
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193) >>> 0;
  return (((h ^ (h >>> 15)) >>> 0) % PLATES) + 1;
}

type PlateProject = {
  id: string;
  plate?: number | null;
  cover?: string | null;
  deletedAt?: Date | null;
  year?: number | null;
  years?: number[] | null;
};

/**
 * Default drawing for a new project in a year (#874): picks a drawing not yet used by any live
 * project without a photo in that year; when all four are taken, falls back to plateOf(id).
 */
export function pickUnusedPlate(
  year: number,
  projects: readonly PlateProject[],
  id: string,
): number {
  const used = new Set<number>();
  for (const p of projects) {
    if (p.deletedAt || okCover(p.cover)) continue;
    const yrs = p.years?.length ? p.years : p.year != null ? [p.year] : [];
    if (!yrs.includes(year)) continue;
    used.add(plateOf(p.id, p.plate));
  }
  const free = Array.from({ length: PLATES }, (_, i) => i + 1).filter((n) => !used.has(n));
  if (!free.length) return plateOf(id);
  return free[(plateOf(id) - 1) % free.length]!;
}
