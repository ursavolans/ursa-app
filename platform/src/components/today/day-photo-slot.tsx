// The small place of the photo of the day (#830), in the day summary and in the preview of the calendar.
// Without a photo it opens the photo picker of the phone at once, no window of our own in between: the
// chosen photo appears right here, blurred while it is saved, and becomes sharp when it is. With a photo a
// tap opens it in the middle of the screen (day-photo-view.tsx). Look: styles/today.css; the size and the
// colors belong to the place, day-summary.css and calendar.css.
import { useDayPhotoId, useDayPhotoSrc } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { DayPhotoInput, useDayPhotoEdit } from "./day-photo-edit";

export function DayPhotoSlot({
  day,
  place,
  openLabel,
  onOpen,
}: {
  day: Day;
  place: "sum-photo" | "cal-pv-photo";
  openLabel: string;
  onOpen?: () => void;
}) {
  const photoId = useDayPhotoId(day);
  const stored = useDayPhotoSrc(photoId);
  const { saving, chosen, choose } = useDayPhotoEdit(day);
  const src = chosen ?? stored;
  const empty = !photoId && !chosen;

  return (
    <div
      data-slot={place}
      data-empty={empty ? "" : undefined}
      data-saving={chosen ? "" : undefined}
    >
      {src ? <img src={src} alt="" /> : null}
      {empty ? (
        <label>
          <b aria-hidden="true">+</b>
          <span aria-live="polite">{saving ? "Saving…" : "Photo"}</span>
          <DayPhotoInput
            label="Add photo of the day"
            saving={saving}
            onFile={(file) => void choose(file)}
          />
        </label>
      ) : (
        <button type="button" aria-label={openLabel} disabled={saving} onClick={onOpen} />
      )}
    </div>
  );
}
