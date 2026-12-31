// A day without a photo asks for one (#819): the empty slot that was tapped, "+ Photo", grows into the
// middle of the screen, and the whole frame opens the photo picker of the phone. The chosen photo stands in
// the frame for a moment and goes back into the slot. A tap beside the frame closes it.
// Look: styles/today.css.
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { useDayPhotoId, useDayPhotoSrc } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { dayDateLine } from "~/lib/format";
import { DayPhotoInput, useDayPhotoEdit } from "./day-photo-edit";
import { usePhotoMove } from "./use-photo-move";

/** How long the chosen photo stands in the frame before it goes into the slot */
const SHOWN_MS = 560;

export function DayPhotoAsk({
  day,
  open,
  onClose,
}: {
  day: Day;
  open: boolean;
  onClose: () => void;
}) {
  const src = useDayPhotoSrc(useDayPhotoId(day));
  const { saving, choose } = useDayPhotoEdit(day);
  const { phase, largeRef, start } = usePhotoMove<HTMLLabelElement>(open, true);
  const frame = useCallback(
    (el: HTMLLabelElement | null) => {
      largeRef.current = el;
      if (el) start();
    },
    [largeRef, start],
  );

  // Only the frame that is still open closes by itself: a slow save may end after it was left
  const [chosen, setChosen] = useState(false);
  if (chosen && !open) setChosen(false);
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!chosen) return;
    const timer = window.setTimeout(() => close(), SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [chosen]);

  return (
    <Dialog.Root open={phase !== "closed"} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay data-slot="dayphoto-scrim" data-phase={phase} data-light="" />
        <Dialog.Content
          data-slot="dayphoto-ask"
          data-day={day}
          data-phase={phase}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Photo of the day</Dialog.Title>
          <Dialog.Close data-slot="dayphoto-close" aria-label="Close" />
          <label ref={frame} data-slot="dayphoto-frame" aria-disabled={saving || undefined}>
            <b aria-hidden="true">+</b>
            <span data-slot="dayphoto-word">{saving ? "Saving…" : "Choose photo"}</span>
            <span data-slot="dayphoto-date">{dayDateLine(day)}</span>
            <DayPhotoInput
              saving={saving || chosen}
              onFile={async (file) => {
                if (await choose(file)) setChosen(true);
              }}
            />
            {src ? <img src={src} alt="" /> : null}
          </label>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
