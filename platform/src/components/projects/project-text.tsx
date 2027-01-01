// A text of a project edited in place, its vision or its results (#127): a tap turns the text into a growing field, leaving the
// field saves, Escape drops the change. A tap on a link opens the link.
import { useRef, useState } from "react";
import { LinkedText } from "~/components/projects/note-photo";
import { GrowText } from "~/components/ui/field";

export function ProjectText({
  label,
  empty,
  hint,
  text,
  onSave,
}: {
  label: string;
  /** The button in the place of a missing text */
  empty: string;
  /** What to write about, in the empty field */
  hint?: string;
  text: string;
  onSave: (text: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const drop = useRef(false);
  const edit = () => {
    drop.current = false;
    setDraft(text);
  };

  if (draft !== null)
    return (
      <GrowText
        className="pj-text-field"
        aria-label={label}
        placeholder={hint}
        autoFocus
        maxLength={5000}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={(e) => e.target.setSelectionRange(draft.length, draft.length)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          drop.current = true;
          e.currentTarget.blur();
        }}
        onBlur={() => {
          const next = draft.trim();
          if (!drop.current && next !== text.trim()) onSave(next);
          setDraft(null);
        }}
      />
    );

  return text.trim() ? (
    <div
      data-slot="pj-text"
      role="button"
      tabIndex={0}
      onClick={(e) => {
        if (!(e.target as Element).closest("a")) edit();
      }}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
        e.preventDefault();
        edit();
      }}
    >
      <LinkedText text={text} />
    </div>
  ) : (
    <button type="button" data-slot="pj-notext" onClick={edit}>
      {empty}
    </button>
  );
}
