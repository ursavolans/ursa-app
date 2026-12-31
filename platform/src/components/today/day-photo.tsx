// Photo of the day (#467, #656, #776, #819), opened from the day summary and from the calendar, always in
// the middle of the screen: a day with a photo shows it (day-photo-view.tsx), a day without one shows an
// empty frame that asks for it (day-photo-ask.tsx). The only place where the photo is added, replaced or
// removed. Look: styles/today.css.
import { useState } from "react";
import { useDayPhotoMap } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { DayPhotoAsk } from "./day-photo-ask";
import { DayPhotoView } from "./day-photo-view";

export function DayPhoto({ day, onClose }: { day: Day | null; onClose: () => void }) {
  const photoMap = useDayPhotoMap();
  // Chosen on opening and kept while it leaves, also when the photo came or went meanwhile
  const [asked, setAsked] = useState<Day | null>(null);
  const [shown, setShown] = useState<{ day: Day; photo: boolean } | null>(null);
  if (day !== asked) {
    setAsked(day);
    if (day) setShown({ day, photo: photoMap.has(day) });
  }

  if (!shown) return null;
  const Large = shown.photo ? DayPhotoView : DayPhotoAsk;
  return <Large key={shown.day} day={shown.day} open={day !== null} onClose={onClose} />;
}
