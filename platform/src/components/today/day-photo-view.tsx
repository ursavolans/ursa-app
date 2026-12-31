// The photo of a day in the middle of the screen (#776). It grows softly out of the small photo that was
// tapped, in the day summary or in the preview of the calendar, and goes back into it. A tap beside the
// buttons closes it. The movement is a CSS transition between the two places, so closing halfway turns
// it around from where it is. Look: styles/today.css.
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { useDayPhotoId, useDayPhotoSrc } from "~/data/use-day-photos";
import type { Day } from "~/lib/dates";
import { DayPhotoPicker, useDayPhotoEdit } from "./day-photo-edit";

/** wait — the picture is being read, it stands in the small photo; leave — on its way back. */
type Phase = "wait" | "open" | "leave" | "closed";

/** The way back lasts 0.32 s (today.css) */
const LEAVE_MS = 340;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Tells the styles where the small photo is, measured from the place of the large one. */
function aimAtSmallPhoto(img: HTMLElement) {
  const small =
    document.querySelector<HTMLElement>('[data-slot="cal-pv-photo"]') ??
    document.querySelector<HTMLElement>('[data-slot="sum-photo"]');
  const { offsetWidth: width, offsetHeight: height } = img;
  if (!small || !width || !height) return;
  const at = small.getBoundingClientRect();
  const side = Math.min(width, height);
  const scale = at.width / side;
  const set = (name: string, value: string) => img.style.setProperty(name, value);
  set("--dp-x", `${at.left + at.width / 2 - img.offsetLeft - width / 2}px`);
  set("--dp-y", `${at.top + at.height / 2 - img.offsetTop - height / 2}px`);
  set("--dp-scale", String(scale));
  // The small photo is a square out of the middle of the picture
  set("--dp-cut-x", `${(width - side) / 2}px`);
  set("--dp-cut-y", `${(height - side) / 2}px`);
  set("--dp-r", `${parseFloat(getComputedStyle(small).borderTopLeftRadius) / scale}px`);
}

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

  const [phase, setPhase] = useState<Phase>("closed");
  if (open && phase === "closed") setPhase(src ? "wait" : "open");
  if (open && phase === "leave") setPhase("open");
  if (!open && (phase === "open" || phase === "wait")) setPhase("leave");

  const img = useRef<HTMLImageElement | null>(null);
  const start = useCallback(() => {
    const el = img.current;
    if (!el) return;
    aimAtSmallPhoto(el);
    // The first place has to be laid out before the way to the second one begins
    void el.getBoundingClientRect();
    setPhase((p) => (p === "wait" ? "open" : p));
  }, []);

  useLayoutEffect(() => {
    if (phase === "leave" && img.current) aimAtSmallPhoto(img.current);
  }, [phase]);
  useEffect(() => {
    if (phase !== "leave") return;
    const timer = window.setTimeout(
      () => setPhase((p) => (p === "leave" ? "closed" : p)),
      calm() ? 0 : LEAVE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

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
