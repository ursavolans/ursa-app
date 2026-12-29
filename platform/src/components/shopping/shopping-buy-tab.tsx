// Buy now tab (#72): quick add bar, Markdown paste, free-form store sections, and dimmed Bought list.
import { useState } from "react";
import { Icon } from "~/components/icons/icon";
import { ShopPhoto } from "~/components/shopping/shop-photo";
import { Button, Round } from "~/components/ui/button";
import { Input } from "~/components/ui/field";
import { toast } from "~/components/ui/toast";
import type { Row } from "~/data/collections";
import { useOffline, useRecords } from "~/data/use-data";
import { newId } from "~/lib/id";
import { linkSite } from "~/lib/links";
import { nextBuyOrder, splitBuyNow } from "~/lib/shopping";

type Item = Row<"shoppingItems">;

export function ShoppingBuyTab({
  rows,
  onEdit,
  onNew,
  onPaste,
  onViewPhoto,
}: {
  rows: readonly Item[];
  onEdit: (id: string) => void;
  onNew: (section?: string) => void;
  onPaste: () => void;
  onViewPhoto: (src: string) => void;
}) {
  const records = useRecords("shoppingItems");
  const offline = useOffline();
  const [draft, setDraft] = useState("");
  const { groups, bought } = splitBuyNow(rows);

  const quickCreate = () => {
    const title = draft.trim();
    if (!title || offline) return;
    setDraft("");
    records.save({
      id: newId(),
      list: "buy",
      title,
      section: "",
      checked: false,
      checkedAt: null,
      order: nextBuyOrder(rows),
    });
  };

  const toggle = (item: Item) => {
    if (offline) return;
    const next = !item.checked;
    records.save({
      id: item.id,
      checked: next,
      checkedAt: next ? new Date() : null,
    });
  };

  const clearBought = () => {
    if (!bought.length || offline) return;
    const snapshot = bought.map(({ deletedAt: _d, createdAt: _c, updatedAt: _u, ...rest }) => rest);
    for (const item of bought) records.remove(item.id);
    const n = snapshot.length;
    toast(n === 1 ? "Cleared 1 bought item" : `Cleared ${n} bought items`, {
      action: {
        label: "Undo",
        run: () => {
          for (const was of snapshot) records.save({ ...was, id: newId() });
          toast("Restored");
        },
      },
    });
  };

  const showGeneralHeading = groups.length > 1;

  return (
    <div data-slot="shop-buy">
      <form
        data-slot="shop-quick"
        onSubmit={(e) => {
          e.preventDefault();
          quickCreate();
        }}
      >
        <Input
          aria-label="New shopping item"
          placeholder="Add to Buy now…"
          maxLength={200}
          disabled={offline}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Round type="submit" aria-label="Create shopping item" disabled={!draft.trim() || offline}>
          <Icon name="plus" size={19} />
        </Round>
      </form>

      <div data-slot="shop-bar">
        <button type="button" data-slot="shop-bar-act" disabled={offline} onClick={onPaste}>
          <Icon name="clipboard" size={16} />
          <span>Paste list</span>
        </button>
        <button type="button" data-slot="shop-bar-act" disabled={offline} onClick={() => onNew()}>
          + Item with details
        </button>
      </div>

      {!groups.length && !bought.length ? (
        <div data-slot="notes-empty">
          <p>Nothing to buy right now</p>
          <small>Type an item above or paste a list from a chat.</small>
          <div data-slot="shop-empty-act">
            <Button variant="ghost" disabled={offline} onClick={onPaste}>
              Paste list
            </Button>
          </div>
        </div>
      ) : null}

      {groups.map(({ section, items }) => {
        const heading = section || (showGeneralHeading ? "General" : "");
        return (
          <section key={section || "__general"} data-slot="shop-group">
            {heading ? (
              <div data-slot="shop-sec-head">
                <h2>{heading}</h2>
                <button
                  type="button"
                  data-slot="shop-sec-new"
                  aria-label={`New item in ${heading}`}
                  disabled={offline}
                  onClick={() => onNew(section)}
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
            ) : null}
            {items.map((item) => (
              <BuyRow
                key={item.id}
                item={item}
                onToggle={toggle}
                onEdit={onEdit}
                onViewPhoto={onViewPhoto}
                offline={offline}
              />
            ))}
          </section>
        );
      })}

      {bought.length > 0 ? (
        <section data-slot="shop-bought" aria-label="Bought">
          <div data-slot="shop-bought-head">
            <h2>Bought · {bought.length}</h2>
            <button type="button" data-slot="shop-clear" disabled={offline} onClick={clearBought}>
              Clear bought
            </button>
          </div>
          {bought.map((item) => (
            <BuyRow
              key={item.id}
              item={item}
              onToggle={toggle}
              onEdit={onEdit}
              onViewPhoto={onViewPhoto}
              offline={offline}
              showSection
            />
          ))}
        </section>
      ) : null}
    </div>
  );
}

function BuyRow({
  item,
  onToggle,
  onEdit,
  onViewPhoto,
  offline,
  showSection = false,
}: {
  item: Item;
  onToggle: (item: Item) => void;
  onEdit: (id: string) => void;
  onViewPhoto: (src: string) => void;
  offline: boolean;
  showSection?: boolean;
}) {
  const metaParts = [
    showSection && item.section ? item.section : null,
    item.url ? linkSite(item.url) : null,
    item.note ? item.note.replace(/\s+/g, " ") : null,
  ].filter(Boolean);

  return (
    <div
      data-slot="shop-row"
      data-done={item.checked ? "" : undefined}
      className={item.checked ? "done" : undefined}
    >
      <button
        type="button"
        data-slot="ring"
        disabled={offline}
        aria-pressed={item.checked}
        aria-label={
          item.checked ? `Return “${item.title}” to list` : `Mark “${item.title}” as bought`
        }
        onClick={() => onToggle(item)}
      >
        <i aria-hidden="true" />
      </button>
      {item.photoId ? <ShopPhoto photoId={item.photoId} onView={onViewPhoto} /> : null}
      <button type="button" data-slot="shop-row-body" onClick={() => onEdit(item.id)}>
        <b>{item.title}</b>
        {metaParts.length > 0 ? <small>{metaParts.join(" · ")}</small> : null}
      </button>
    </div>
  );
}
