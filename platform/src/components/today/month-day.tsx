// One day of the month in the Calendar (#770): a portrait card. The photo of the day fills it and the
// number stands on a plate in the corner; a day without a photo is a quiet card. Styled in calendar.css.
// The day strip on Today has its own day (day-strip.tsx) and shares the labels.
import { useDayPhotoSrc } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { MONTHS } from "~/lib/format";
import { cn } from "~/lib/utils";

export function dayNum(day: Day): number {
  return Number(day.slice(8, 10));
}

export function dayLabel(day: Day): string {
  return `${dayNum(day)} ${MONTHS[Number(day.slice(5, 7)) - 1]!.toLowerCase()}`;
}

export function MonthDay({
  day,
  today,
  shown,
  photoId = null,
  onTap,
}: {
  day: Day;
  today: Day;
  /** The day of the preview */
  shown: boolean;
  /** Photo of the day record ID (#467) */
  photoId?: string | null;
  onTap: (day: Day, shown: boolean) => void;
}) {
  const photoSrc = useDayPhotoSrc(photoId);

  return (
    <button
      type="button"
      data-slot="day"
      data-d={day}
      aria-label={dayLabel(day)}
      aria-pressed={shown}
      aria-current={day === today ? "date" : undefined}
      className={cn("day", day === today && "today", shown && "sel", photoSrc && "has-photo")}
      onClick={() => onTap(day, shown)}
    >
      {photoSrc ? <img data-slot="day-photo" src={photoSrc} alt="" /> : null}
      <b>{dayNum(day)}</b>
    </button>
  );
}
