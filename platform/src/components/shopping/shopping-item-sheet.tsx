// Sheet for creating or editing a Shopping item (#72): works for both Buy now and Wishlist.
import { useEffect, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { Chip } from "~/components/ui/chip";
import { Field, Input, Textarea } from "~/components/ui/field";
import { Segmented } from "~/components/ui/segmented";
import { FormHead, SheetBody, SheetFrame } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { useCollection, useRecords } from "~/data/use-data";
import { draftStore } from "~/lib/drafts";
import { newId } from "~/lib/id";
import { linkParse, linkSite } from "~/lib/links";
import {
  type ShoppingList,
  WISHLIST_CATEGORIES,
  WISHLIST_CATEGORY_LABELS,
  type WishlistCategory,
  knownBuySections,
  nextBuyOrder,
  normalizeSection,
} from "~/lib/shopping";

export type ShoppingSheetTarget =
  | { mode: "new"; list: ShoppingList; section?: string; category?: WishlistCategory }
  | { mode: "edit"; id: string }
  | null;

type ItemDraft = {
  title: string;
  list: ShoppingList;
  section: string;
  category: WishlistCategory | null;
  price: string;
  url: string;
  note: string;
};

const drafts = draftStore<ItemDraft>("shopping-item");

export function ShoppingItemSheet({
  target,
  onOpenChange,
  onTop,
}: {
  target: ShoppingSheetTarget;
  onOpenChange: (open: boolean) => void;
  onTop?: boolean;
}) {
  const open = target !== null;
  const [shown, setShown] = useState(target);
  if (target && target !== shown) setShown(target);

  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} onTop={onTop} split>
      {shown ? (
        <ShoppingItemForm
          key={
            shown.mode === "edit"
              ? `edit:${shown.id}`
              : `new:${shown.list}:${shown.section ?? ""}:${shown.category ?? ""}`
          }
          target={shown}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </SheetFrame>
  );
}

function ShoppingItemForm({
  target,
  onClose,
}: {
  target: NonNullable<ShoppingSheetTarget>;
  onClose: () => void;
}) {
  const rows = useCollection("shoppingItems").data ?? [];
  const records = useRecords("shoppingItems");
  const editId = target.mode === "edit" ? target.id : null;
  const found = editId ? rows.find((r) => r.id === editId) : undefined;
  const [known, setKnown] = useState(found);
  if (found && found !== known) setKnown(found);
  const editing = found ?? known;

  const draftKey = editId ? `e:${editId}` : `n:${target.mode === "new" ? target.list : "buy"}`;
  const initial = (): ItemDraft => {
    const saved = drafts.get(draftKey);
    if (saved) return saved;
    if (editing) {
      return {
        title: editing.title,
        list: editing.list,
        section: editing.section,
        category: editing.category,
        price: editing.price,
        url: editing.url,
        note: editing.note,
      };
    }
    return {
      title: "",
      list: target.mode === "new" ? target.list : "buy",
      section: target.mode === "new" ? (target.section ?? "") : "",
      category: target.mode === "new" ? (target.category ?? null) : null,
      price: "",
      url: "",
      note: "",
    };
  };

  const [form, setForm] = useState<ItemDraft>(initial);
  const [dirty, setDirty] = useState(() => drafts.has(draftKey));
  const finished = useRef(false);
  const [madeId] = useState(newId);

  useEffect(() => {
    if (finished.current || !dirty) drafts.delete(draftKey);
    else drafts.set(draftKey, form);
  }, [draftKey, form, dirty]);

  const patch = (part: Partial<ItemDraft>) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...part }));
  };

  const finish = () => {
    finished.current = true;
    drafts.delete(draftKey);
    onClose();
  };

  const sheetSave = useSheetSave();
  const sections = knownBuySections(rows);
  const titleTrim = form.title.trim();
  const parsedUrl = linkParse(form.url);
  const urlInvalid = form.url.trim().length > 0 && !parsedUrl;

  const buildPayload = (listOverride?: ShoppingList) => {
    const list = listOverride ?? form.list;
    const isSwitchingToBuy = editing ? editing.list !== "buy" && list === "buy" : list === "buy";
    return {
      id: editing ? editing.id : madeId,
      list,
      title: titleTrim,
      section: normalizeSection(form.section),
      category: form.category,
      checked: isSwitchingToBuy ? false : (editing?.checked ?? false),
      checkedAt: isSwitchingToBuy ? null : (editing?.checkedAt ?? null),
      price: form.price.trim().slice(0, 40),
      url: parsedUrl ? parsedUrl.href : "",
      note: form.note.trim(),
      order: isSwitchingToBuy ? nextBuyOrder(rows) : (editing?.order ?? null),
    };
  };

  const onSave = async () => {
    if (!titleTrim || urlInvalid) return;
    const payload = buildPayload();
    if (!(await sheetSave.run(() => records.saveAsync(payload, { silent: true })))) return;
    toast(
      editing
        ? "Item updated"
        : payload.list === "wishlist"
          ? "Saved to Wishlist"
          : "Saved to Buy now",
    );
    finish();
  };

  const onPromote = async () => {
    if (!editing || !titleTrim || urlInvalid) return;
    const prevList = editing.list;
    const payload = buildPayload("buy");
    if (!(await sheetSave.run(() => records.saveAsync(payload, { silent: true })))) return;
    finish();
    toast("Moved to Buy now", {
      action: {
        label: "Undo",
        run: () => {
          records.save({ id: editing.id, list: prevList });
          toast("Restored");
        },
      },
    });
  };

  const onDelete = () => {
    if (!editing) return;
    const { deletedAt: _d, createdAt: _c, updatedAt: _u, ...was } = editing;
    finish();
    records.remove(editing.id);
    toast("Item deleted", {
      action: {
        label: "Undo",
        run: () => {
          records.save({ ...was, id: newId() });
          toast("Restored");
        },
      },
    });
  };

  const heading = editing ? "Edit item" : form.list === "wishlist" ? "New wish" : "New item";

  return (
    <div data-slot="shop-ed" className="flex min-h-0 flex-1 flex-col">
      <FormHead
        title={heading}
        onCancel={finish}
        onSave={() => void onSave()}
        disabled={!titleTrim || urlInvalid || sheetSave.busy}
      />
      <SheetBody>
        {sheetSave.failed ? <SaveErrorStrip /> : null}
        <Field label="Name">
          <Input
            maxLength={200}
            placeholder={form.list === "wishlist" ? "What would you like?" : "What to buy?"}
            value={form.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </Field>
        <div data-slot="shop-form-seg">
          <Segmented
            label="List"
            options={[
              { value: "buy", label: "Buy now" },
              { value: "wishlist", label: "Wishlist" },
            ]}
            value={form.list}
            onChange={(list) => patch({ list })}
          />
        </div>
        {form.list === "buy" ? (
          <Field label="Section">
            <Input
              maxLength={80}
              placeholder="Optional — e.g. Produce, Pharmacy"
              value={form.section}
              onChange={(e) => patch({ section: e.target.value })}
            />
            {sections.length > 0 ? (
              <div data-slot="shop-sec-chips">
                {sections.map((s) => (
                  <Chip
                    key={s}
                    on={normalizeSection(form.section).toLowerCase() === s.toLowerCase()}
                    onClick={() =>
                      patch({
                        section:
                          normalizeSection(form.section).toLowerCase() === s.toLowerCase() ? "" : s,
                      })
                    }
                  >
                    {s}
                  </Chip>
                ))}
              </div>
            ) : null}
          </Field>
        ) : (
          <div data-slot="shop-cat-field">
            <span data-slot="shop-field-label">Category</span>
            <div data-slot="shop-sec-chips" role="group" aria-label="Category">
              {WISHLIST_CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  on={form.category === cat}
                  onClick={() => patch({ category: form.category === cat ? null : cat })}
                >
                  {WISHLIST_CATEGORY_LABELS[cat]}
                </Chip>
              ))}
            </div>
          </div>
        )}
        <Field label="Price (optional)">
          <Input
            maxLength={40}
            placeholder="e.g. €35"
            value={form.price}
            onChange={(e) => patch({ price: e.target.value })}
          />
        </Field>
        <Field
          label="Link (optional)"
          error={urlInvalid ? "Enter an http:// or https:// address." : undefined}
        >
          <Input
            type="url"
            inputMode="url"
            maxLength={2048}
            placeholder="https://…"
            aria-invalid={urlInvalid || undefined}
            value={form.url}
            onChange={(e) => patch({ url: e.target.value })}
          />
          {parsedUrl ? (
            <a
              data-slot="shop-open-link"
              href={parsedUrl.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open {linkSite(parsedUrl.href)} ↗
            </a>
          ) : null}
        </Field>
        <Field label="Note (optional)">
          <Textarea
            rows={2}
            maxLength={2000}
            placeholder="Brand, size, quantity…"
            value={form.note}
            onChange={(e) => patch({ note: e.target.value })}
          />
        </Field>
        {editing && editing.list === "wishlist" ? (
          <div data-slot="shop-ed-promote">
            <Button
              variant="ghost"
              disabled={!titleTrim || urlInvalid || sheetSave.busy}
              onClick={() => void onPromote()}
            >
              → Buy now
            </Button>
          </div>
        ) : null}
        {editing ? (
          <button type="button" data-slot="note-delete" onClick={onDelete}>
            Delete item
          </button>
        ) : null}
      </SheetBody>
    </div>
  );
}
