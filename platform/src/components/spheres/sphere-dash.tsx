// Stars summary of Spheres (docs/design-reference.md, "Compact Stars"): the constellation opens
// expanded with no sphere selected; a tap on a star compresses it and shows that sphere.
import { useMemo, useState } from "react";
import { useCollection, useRecords } from "~/data/use-data";
import { addDays, type Day, diffDays } from "~/lib/dates";
import {
  latestRatingInPeriod,
  periodNoteFor,
  ratingDayForPeriod,
  ratingsInPeriod,
  spherePeriodKey,
  spherePeriodNoteId,
  sphereRatingId,
} from "~/lib/sphere-feeling";
import { constellationScaleDays, type PeriodKind, type WheelRow } from "~/lib/sphere-wheel";
import { CompactStars } from "./compact-stars";

export function SphereDash({
  rows,
  kind,
  from,
  to,
}: {
  rows: WheelRow[];
  kind: PeriodKind;
  from: Day;
  to: Day;
}) {
  const [sel, setSel] = useState<string | null>(null);
  const ratings = useCollection("sphereRatings").data ?? [];
  const periodNotes = useCollection("spherePeriodNotes").data ?? [];
  const ratingRec = useRecords("sphereRatings");
  const noteRec = useRecords("spherePeriodNotes");

  const feelings = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of rows) {
      const latest = latestRatingInPeriod(ratings, row.id, from, to);
      if (latest) map.set(row.id, latest.value);
    }
    return map;
  }, [rows, ratings, from, to]);

  const picked = rows.find((row) => row.id === sel) ?? null;
  if (!rows.length) return null;
  const days = Array.from({ length: diffDays(from, to) + 1 }, (_, i) => addDays(from, i));
  const rating = picked ? (feelings.get(picked.id) ?? null) : null;
  const note = picked ? periodNoteFor(periodNotes, picked.id, from, to) : undefined;

  return (
    <CompactStars
      {...{ rows, picked, feelings, kind, days, rating }}
      total={constellationScaleDays(from, to, rows)}
      note={note?.text ?? ""}
      onPick={setSel}
      onRate={async (stop) => {
        if (!picked) return false;
        if (stop === rating) {
          for (const r of ratingsInPeriod(ratings, picked.id, from, to))
            if (!(await ratingRec.removeAsync(r.id, { silent: true }))) return false;
          return true;
        }
        const day = ratingDayForPeriod(from, to);
        return ratingRec.saveAsync(
          { id: sphereRatingId(picked.id, day), sphereId: picked.id, day, value: stop },
          { silent: true },
        );
      }}
      onNote={async (text) => {
        if (!picked) return false;
        return text.trim()
          ? noteRec.saveAsync(
              {
                id: spherePeriodNoteId(picked.id, from, to),
                sphereId: picked.id,
                periodKey: spherePeriodKey(from, to),
                text: text.trim(),
              },
              { silent: true },
            )
          : !note || noteRec.removeAsync(note.id, { silent: true });
      }}
    />
  );
}
