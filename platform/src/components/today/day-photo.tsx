// Photo of the day (#467, #656, #776), opened from the day summary and from the calendar: a day with a
// photo shows it in the middle of the screen (day-photo-view.tsx), a day without one opens the sheet
// that asks for it. The only place where the photo is added, replaced or removed. Look: styles/today.css.
import { useState } from "react";
import { Sheet } from "~/components/ui/sheet";
import { useDayPhotoMap } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { dayDateLine } from "~/lib/format";
import { DayPhotoPicker, useDayPhotoEdit } from "./day-photo-edit";
import { DayPhotoView } from "./day-photo-view";

export function DayPhoto({ day, onClose }: { day: Day | null; onClose: () => void }) {
  const photoMap = useDayPhotoMap();
  // Chosen on opening and kept while it leaves, also when the photo came or went meanwhile
  const [asked, setAsked] = useState<Day | null>(null);
  const [shown, setShown] = useState<{ day: Day; large: boolean } | null>(null);
  if (day !== asked) {
    setAsked(day);
    if (day) setShown({ day, large: photoMap.has(day) });
  }

  return (
    <>
      <Sheet
        open={day !== null && shown?.large === false}
        onOpenChange={(open) => !open && onClose()}
        title="Photo of the day"
      >
        {shown && !shown.large ? (
          <NewDayPhoto key={shown.day} day={shown.day} onClose={onClose} />
        ) : null}
      </Sheet>
      {shown?.large ? (
        <DayPhotoView key={shown.day} day={shown.day} open={day !== null} onClose={onClose} />
      ) : null}
    </>
  );
}

function NewDayPhoto({ day, onClose }: { day: Day; onClose: () => void }) {
  const { saving, choose } = useDayPhotoEdit(day);
  return (
    <div data-slot="dayphoto-sheet" data-day={day}>
      <p data-slot="dayphoto-text">
        One photo for {dayDateLine(day)}. It is shown in the day circle and the day summary.
      </p>
      <DayPhotoPicker
        label="Choose photo"
        saving={saving}
        onFile={async (file) => {
          if (await choose(file)) onClose();
        }}
      />
    </div>
  );
}
