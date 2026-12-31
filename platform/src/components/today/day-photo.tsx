// The photo of the day in the middle of the screen (#467, #776), opened from the day summary and from the
// calendar. Only a day with a photo opens it; an empty place asks for a photo by itself
// (day-photo-slot.tsx). Look: styles/today.css.
import { useState } from "react";
import type { Day } from "~/lib/dates";
import { DayPhotoView } from "./day-photo-view";

export function DayPhoto({ day, onClose }: { day: Day | null; onClose: () => void }) {
  // The day is kept while its photo leaves
  const [shown, setShown] = useState<Day | null>(null);
  if (day && day !== shown) setShown(day);

  return shown ? (
    <DayPhotoView key={shown} day={shown} open={day !== null} onClose={onClose} />
  ) : null;
}
