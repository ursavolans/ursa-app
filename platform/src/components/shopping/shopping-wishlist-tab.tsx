// Wishlist tab (#72): categorized slow wants with optional small photo, link, note, and 1-tap "→ Buy now".
import { useState } from "react";
import { Icon } from "~/components/icons/icon";
import { ShopPhoto } from "~/components/shopping/shop-photo";
import { Chip } from "~/components/ui/chip";
import { toast } from "~/components/ui/toast";
import type { Row } from "~/data/collections";
import { useOffline, useRecords } from "~/data/use-data";
import { linkParse, linkSite } from "~/lib/links";
import {
  WISHLIST_CATEGORIES,
  WISHLIST_CATEGORY_LABELS,
  type WishlistCategory,
  groupWishlist,
  nextBuyOrder,
} from "~/lib/shopping";

type Item = Row<"shoppingItems">;

export function ShoppingWishlistTab({
  rows,
  onEdit,
  onNew,
  onViewPhoto,
}: {
  rows: readonly Item[];
  onEdit: (id: string) => void;
  onNew: (category?: WishlistCategory) => void;
  onViewPhoto: (src: string) => void;
}) {
  const records = useRecords("shoppingItems");
  const offline = useOffline();
  const [filter, setFilter] = useState<WishlistCategory | "all">("all");
  const { groups, total } = groupWishlist(rows, filter);

  const promote = (item: Item) => {
    if (offline) return;
    records.save({
      id: item.id,
      list: "buy",
      checked: false,
      checkedAt: null,
      order: nextBuyOrder(rows),
    });
    toast("Moved to Buy now", {
      action: {
        label: "Undo",
        run: () => {
          records.save({ id: item.id, list: "wishlist" });
          toast("Restored");
        },
      },
    });
  };

  return (
    <div data-slot="shop-wish">
      <div data-slot="shop-cats" role="group" aria-label="Wishlist category">
        <Chip on={filter === "all"} onClick={() => setFilter("all")}>
          All
        </Chip>
        {WISHLIST_CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            on={filter === cat}
            onClick={() => setFilter((cur) => (cur === cat ? "all" : cat))}
          >
            {WISHLIST_CATEGORY_LABELS[cat]}
          </Chip>
        ))}
      </div>

      {total === 0 ? (
        <div data-slot="notes-empty">
          <p>Wishlist is empty</p>
          <small>Save slow wants here and move them to Buy now when ready.</small>
          <button type="button" data-slot="shop-new" disabled={offline} onClick={() => onNew()}>
            + Wish
          </button>
        </div>
      ) : groups.length === 0 ? (
        <div data-slot="notes-empty">
          <p>Nothing in {filter === "all" ? "Wishlist" : WISHLIST_CATEGORY_LABELS[filter]} yet</p>
          <button
            type="button"
            data-slot="shop-new"
            disabled={offline}
            onClick={() => onNew(filter === "all" ? undefined : filter)}
          >
            + Wish
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            data-slot="shop-new"
            disabled={offline}
            onClick={() => onNew(filter === "all" ? undefined : filter)}
          >
            + Wish
          </button>
          {groups.map(({ category, label, items }) => (
            <section key={category} data-slot="shop-group">
              <div data-slot="shop-sec-head">
                <h2>{label}</h2>
              </div>
              {items.map((item) => {
                const parsed = linkParse(item.url);
                const metaParts = [
                  parsed ? linkSite(parsed.href) : null,
                  item.note ? item.note.replace(/\s+/g, " ") : null,
                ].filter(Boolean);
                return (
                  <div key={item.id} data-slot="shop-wish-row">
                    {item.photoId ? (
                      <ShopPhoto photoId={item.photoId} onView={onViewPhoto} />
                    ) : null}
                    <button type="button" data-slot="shop-row-body" onClick={() => onEdit(item.id)}>
                      <b>{item.title}</b>
                      {metaParts.length > 0 ? <small>{metaParts.join(" · ")}</small> : null}
                    </button>
                    <div data-slot="shop-wish-acts">
                      {parsed ? (
                        <a
                          data-slot="shop-link-btn"
                          href={parsed.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open link for ${item.title}`}
                        >
                          <Icon name="link" size={16} />
                        </a>
                      ) : null}
                      <button
                        type="button"
                        data-slot="shop-promote"
                        disabled={offline}
                        onClick={() => promote(item)}
                      >
                        → Buy now
                      </button>
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
