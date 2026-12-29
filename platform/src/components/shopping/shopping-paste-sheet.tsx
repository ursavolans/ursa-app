// Sheet for pasting a Markdown shopping list (#72): headings become sections, list lines become Buy now items.
import { useMemo, useState } from "react";
import { Textarea } from "~/components/ui/field";
import { FormHead, SheetBody, SheetFrame } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { useCollection, useRecords } from "~/data/use-data";
import { newId } from "~/lib/id";
import { nextBuyOrder, parseMarkdownShoppingList } from "~/lib/shopping";

export function ShoppingPasteSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [text, setText] = useState("");
  const rows = useCollection("shoppingItems").data ?? [];
  const records = useRecords("shoppingItems");
  const sheetSave = useSheetSave();

  const parsed = useMemo(() => parseMarkdownShoppingList(text), [text]);
  const sections = useMemo(() => {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const line of parsed) {
      if (!line.section) continue;
      const key = line.section.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(line.section);
    }
    return out;
  }, [parsed]);

  const close = () => {
    setText("");
    onOpenChange(false);
  };

  const onSave = async () => {
    if (!parsed.length) return;
    const base = nextBuyOrder(rows);
    const now = new Date();
    const ok = await sheetSave.run(async () =>
      (
        await Promise.all(
          parsed.map((line, idx) =>
            records.saveAsync(
              {
                id: newId(),
                list: "buy",
                title: line.title,
                section: line.section,
                checked: line.checked,
                checkedAt: line.checked ? now : null,
                order: base + idx,
              },
              { silent: true },
            ),
          ),
        )
      ).every(Boolean),
    );
    if (!ok) return;
    toast(
      parsed.length === 1 ? "1 item added to Buy now" : `${parsed.length} items added to Buy now`,
    );
    close();
  };

  return (
    <SheetFrame open={open} onOpenChange={(o) => !o && close()} split>
      <div data-slot="shop-paste-ed" className="flex min-h-0 flex-1 flex-col">
        <FormHead
          title="Paste list"
          save={parsed.length ? `Import ${parsed.length}` : "Import"}
          onCancel={close}
          onSave={() => void onSave()}
          disabled={!parsed.length || sheetSave.busy}
        />
        <SheetBody>
          {sheetSave.failed ? <SaveErrorStrip /> : null}
          <p data-slot="shop-paste-hint">
            Paste a Markdown list from a chat or note. Headings become sections.
          </p>
          <Textarea
            rows={7}
            aria-label="Markdown list"
            placeholder={"## Produce\n- Apples\n- Spinach\n\n## Dairy\n- Oat milk"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {parsed.length > 0 ? (
            <div data-slot="shop-paste-preview">
              <span>
                {parsed.length} {parsed.length === 1 ? "item" : "items"}
                {sections.length
                  ? ` · ${sections.length} ${sections.length === 1 ? "section" : "sections"}`
                  : ""}
              </span>
              {sections.length > 0 ? <small>{sections.join(", ")}</small> : null}
            </div>
          ) : null}
        </SheetBody>
      </div>
    </SheetFrame>
  );
}
