// Shopping (#72): Buy now (fast store-grouped checklist + Markdown paste) and Wishlist (slow wants).
// Opened from Menu on the shared secondary glass panel (styles/shopping.css over secondary.css).
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ListGate } from "~/components/cloud-notice";
import { Icon } from "~/components/icons/icon";
import { PhotoViewer } from "~/components/projects/note-photo";
import { SecondaryScroll, SecondarySky } from "~/components/shell/secondary-sky";
import { ShoppingBuyTab } from "~/components/shopping/shopping-buy-tab";
import {
  ShoppingItemSheet,
  type ShoppingSheetTarget,
} from "~/components/shopping/shopping-item-sheet";
import { ShoppingPasteSheet } from "~/components/shopping/shopping-paste-sheet";
import { ShoppingWishlistTab } from "~/components/shopping/shopping-wishlist-tab";
import { Round } from "~/components/ui/button";
import { Segmented } from "~/components/ui/segmented";
import { useCollection } from "~/data/use-data";
import type { ShoppingList } from "~/lib/shopping";

export function ShoppingScreen() {
  const { data } = useCollection("shoppingItems");
  const rows = data ?? [];
  const [tab, setTab] = useState<ShoppingList>("buy");
  const [sheet, setSheet] = useState<ShoppingSheetTarget>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [viewer, setViewer] = useState<string | null>(null);

  return (
    <section aria-label="Shopping" data-sec-page="shopping">
      <SecondarySky />
      <div data-slot="sec-head">
        <Round asChild aria-label="Back">
          <Link to="/menu">
            <Icon name="back" size={20} stroke={1.9} />
          </Link>
        </Round>
        <h1>Shopping</h1>
        <Round asChild aria-label="Search">
          <Link to="/search">
            <Icon name="search" size={21} />
          </Link>
        </Round>
      </div>
      <div data-slot="sec-panel">
        <SecondaryScroll>
          <ListGate colls={["shoppingItems"]} what="shopping">
            <div data-slot="shop-tabs">
              <Segmented
                label="Shopping view"
                options={[
                  { value: "buy", label: "Buy now" },
                  { value: "wishlist", label: "Wishlist" },
                ]}
                value={tab}
                onChange={setTab}
              />
            </div>
            {tab === "buy" ? (
              <ShoppingBuyTab
                rows={rows}
                onEdit={(id) => setSheet({ mode: "edit", id })}
                onNew={(section) => setSheet({ mode: "new", list: "buy", section })}
                onPaste={() => setPasteOpen(true)}
                onViewPhoto={setViewer}
              />
            ) : (
              <ShoppingWishlistTab
                rows={rows}
                onEdit={(id) => setSheet({ mode: "edit", id })}
                onNew={(category) => setSheet({ mode: "new", list: "wishlist", category })}
                onViewPhoto={setViewer}
              />
            )}
          </ListGate>
        </SecondaryScroll>
      </div>
      <ShoppingItemSheet target={sheet} onOpenChange={(o) => !o && setSheet(null)} />
      <ShoppingPasteSheet open={pasteOpen} onOpenChange={setPasteOpen} />
      <PhotoViewer source={viewer} onClose={() => setViewer(null)} />
    </section>
  );
}
