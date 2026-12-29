// Sheet for creating or editing a Shopping item (#72): works for both Buy now and Wishlist,
// with optional small photo, link, and note.
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { PhotoViewer } from "~/components/projects/note-photo";
import { ShopPhoto } from "~/components/shopping/shop-photo";
import { Button } from "~/components/ui/button";
import { Chip } from "~/components/ui/chip";
import { Field, Input, Textarea } from "~/components/ui/field";
import { Segmented } from "~/components/ui/segmented";
import { FormHead, SheetBody, SheetFrame } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { toast } from "~/components/ui/toast";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { retireShoppingPhotoFn, saveShoppingPhotoFn } from "~/data/shopping-photo-fns";
import { useCollection, useRecords } from "~/data/use-data";
import { shrinkCover } from "~/lib/cover";
import { draftStore } from "~/lib/drafts";
import { newId } from "~/lib/id";
import { linkParse, linkSite } from "~/lib/links";
import {
  MAX_SHOPPING_PHOTO_DATA,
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
  photoId: string | null;
  photoData?: string;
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
  const qc = useQueryClient();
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
        photoId: editing.photoId ?? null,
        url: editing.url,
        note: editing.note,
      };
    }
    return {
      title: "",
      list: target.mode === "new" ? target.list : "buy",
      section: target.mode === "new" ? (target.section ?? "") : "",
      category: target.mode === "new" ? (target.category ?? null) : null,
      photoId: null,
      url: "",
      note: "",
    };
  };

  const [form, setForm] = useState<ItemDraft>(initial);
  const [dirty, setDirty] = useState(() => drafts.has(draftKey));
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);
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

  const onPhotoFile = async (file: File | undefined) => {
    if (!file || pickingPhoto) return;
    setPickingPhoto(true);
    try {
      const data = await shrinkCover(file);
      if (data.length > MAX_SHOPPING_PHOTO_DATA) throw new Error("large-photo");
      patch({ photoId: newId(), photoData: data });
    } catch (error) {
      console.error("shopping-photo:", error instanceof Error ? error.message : "read");
      toast("Could not compress photo");
    } finally {
      setPickingPhoto(false);
    }
  };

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
      photoId: form.photoId,
      url: parsedUrl ? parsedUrl.href : "",
      note: form.note.trim(),
      order: isSwitchingToBuy ? nextBuyOrder(rows) : (editing?.order ?? null),
    };
  };

  const persistItem = async (listOverride?: ShoppingList) => {
    const payload = buildPayload(listOverride);
    const oldPhotoId = editing?.photoId ?? null;
    const uploadedId = form.photoId;
    const uploadedData = form.photoData;

    const ok = await sheetSave.run(async () => {
      if (uploadedId && uploadedData) {
        try {
          await saveShoppingPhotoFn({ data: { id: uploadedId, data: uploadedData } });
          qc.setQueryData(["shopping-photo", uploadedId], uploadedData);
        } catch {
          return false;
        }
      }
      return records.saveAsync(payload, { silent: true });
    });
    if (!ok) return null;

    if (oldPhotoId && oldPhotoId !== payload.photoId) {
      void retireShoppingPhotoFn({ data: { id: oldPhotoId } }).catch(() => {});
    }
    return payload;
  };

  const onSave = async () => {
    if (!titleTrim || urlInvalid || pickingPhoto) return;
    const payload = await persistItem();
    if (!payload) return;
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
    if (!editing || !titleTrim || urlInvalid || pickingPhoto) return;
    const prevList = editing.list;
    const payload = await persistItem("buy");
    if (!payload) return;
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

  const photoPicker = (label: string) => (
    <Button asChild variant="ghost">
      <label data-upload="" aria-disabled={pickingPhoto || sheetSave.busy || undefined}>
        <Icon name="camera" size={18} />
        <span>{pickingPhoto ? "Preparing…" : label}</span>
        <input
          type="file"
          accept="image/*"
          disabled={pickingPhoto || sheetSave.busy}
          aria-label="Upload item photo"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void onPhotoFile(file);
          }}
        />
      </label>
    </Button>
  );

  return (
    <div data-slot="shop-ed" className="flex min-h-0 flex-1 flex-col">
      <FormHead
        title={heading}
        onCancel={finish}
        onSave={() => void onSave()}
        disabled={!titleTrim || urlInvalid || pickingPhoto || sheetSave.busy}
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
        <div data-slot="shop-photo-field">
          <span data-slot="shop-field-label">Photo (optional)</span>
          {form.photoId ? (
            <div data-slot="shop-photo-row">
              <ShopPhoto
                photoId={form.photoId}
                data={form.photoData}
                size="sheet"
                onView={setViewer}
              />
              <div data-slot="shop-photo-acts">
                {photoPicker("Replace")}
                <Button
                  variant="ghost"
                  data-danger=""
                  disabled={pickingPhoto || sheetSave.busy}
                  onClick={() => patch({ photoId: null, photoData: undefined })}
                >
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            photoPicker("Choose photo")
          )}
        </div>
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
              disabled={!titleTrim || urlInvalid || pickingPhoto || sheetSave.busy}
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
      <PhotoViewer source={viewer} onClose={() => setViewer(null)} />
    </div>
  );
}
