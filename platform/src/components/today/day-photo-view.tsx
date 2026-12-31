// The photo of a day in the middle of the screen (#776). It grows softly out of the small photo that was
// tapped, in the day summary or in the preview of the calendar, and goes back into it. A tap beside the
// buttons closes it. The movement is a CSS transition between the two places, so closing halfway turns
// it around from where it is. Look: styles/today.css.
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { useDayPhotoId, useDayPhotoSrc } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { DayPhotoPicker, useDayPhotoEdit } from "./day-photo-edit";
import { usePhotoMove } from "./use-photo-move";

export function DayPhotoView({
  day,
  open,
  onClose,
}: {
  day: Day;
  open: boolean;
  onClose: () => void;
}) {
  const photoId = useDayPhotoId(day);
  const stored = useDayPhotoSrc(photoId);
  // A removed photo stays on the screen while it leaves
  const [src, setSrc] = useState(stored);
  if (stored && stored !== src) setSrc(stored);
  const { saving, choose, remove } = useDayPhotoEdit(day);

  const { phase, largeRef: img, start } = usePhotoMove<HTMLImageElement>(open, Boolean(src));

  return (
    <Dialog.Root open={phase !== "closed"} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay data-slot="dayphoto-scrim" data-phase={phase} />
        <Dialog.Content
          data-slot="dayphoto-view"
          data-day={day}
          data-phase={phase}
          data-gone={photoId ? undefined : ""}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Photo of the day</Dialog.Title>
          <Dialog.Close data-slot="dayphoto-close" aria-label="Close" />
          {src ? (
            <img ref={img} src={src} alt="Photo of the day" onLoad={start} />
          ) : (
            <p role="status">Loading photo…</p>
          )}
          <div data-slot="dayphoto-actions">
            <DayPhotoPicker
              label="Replace photo"
              saving={saving}
              onFile={(file) => void choose(file)}
            />
            <Button
              variant="ghost"
              data-danger=""
              disabled={saving || !stored}
              onClick={() => {
                if (!stored) return;
                void remove(stored);
                onClose();
              }}
            >
              Remove
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
