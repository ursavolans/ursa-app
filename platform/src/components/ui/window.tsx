// A small window in the middle of the screen, over the page it belongs to (#866, #893): for a short
// text written apart from a list. Made of the glass of a sheet and takes the same content:
// SheetHead or FormHead, and SheetBody. Closes with the buttons of its form, a tap outside or
// Escape. With the keyboard open it stands in the middle of what is left above it
// (use-keyboard.ts). Look: styles/parts.css.
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import { useKeyboard } from "./use-keyboard";

export function WindowFrame({
  open,
  onOpenChange,
  children,
  onTop = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  /** The scrim also covers a sheet that is already open underneath */
  onTop?: boolean;
}) {
  useKeyboard(open);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            "fixed inset-x-0 top-0 bottom-[calc(-1*var(--screen-gap))] bg-scrim motion-safe:animate-part-in motion-safe:data-[state=closed]:animate-part-out",
            onTop ? "z-9" : "z-8",
          )}
        />
        <Dialog.Content
          data-slot="sheet"
          data-window=""
          aria-describedby={undefined}
          // The window itself takes the focus: a focused field would bring the keyboard at once
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (e.currentTarget as HTMLElement).focus();
          }}
          className="fixed inset-x-0 z-9 m-auto flex h-fit w-window max-w-[calc(100%-2*var(--sp-6))] flex-col overflow-hidden rounded-sheet outline-none motion-safe:animate-menu-in motion-safe:data-[state=closed]:animate-part-out"
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
