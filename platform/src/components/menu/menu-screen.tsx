// Menu (#661): the parts without a tab of their own, lying directly on the sky (no panel).
// What works is a tile; what is planned is one quiet list below. Settings open from the gear.
// Target: docs/design-reference.md, "Menu"; styles in styles/menu.css.
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Icon } from "~/components/icons/icon";
import type { UiIconName } from "~/components/icons/paths";
import { SettingsSheet } from "~/components/settings/settings-sheet";
import { useHiddenMenu } from "~/components/settings/use-menu-visibility";
import { InboxSheet } from "~/components/today/inbox-sheet";
import { TaskSheet } from "~/components/today/entry-sheet";
import type { TaskSheetTarget } from "~/components/today/task-sheet";
import { Button, Round } from "~/components/ui/button";
import { type Day, today } from "~/lib/dates";
import { MENU_GROUPS, MENU_ITEM_CATALOG } from "~/lib/menu-visibility";
import type { BoardTask } from "~/lib/today-board";

const TILE_ICONS: Record<string, UiIconName> = {
  habits: "menuHabits",
  inbox: "menuInbox",
  notes: "menuNotes",
  ideas: "menuIdeas",
  shopping: "menuShopping",
  subscriptions: "menuSubscriptions",
};

/** Tiles that open a screen; Inbox opens its sheet over Menu. */
const TILE_PAGES: Record<string, "/habits" | "/notes" | "/ideas" | "/shopping" | "/subscriptions"> =
  {
    habits: "/habits",
    notes: "/notes",
    ideas: "/ideas",
    shopping: "/shopping",
    subscriptions: "/subscriptions",
  };

/** Fades at the edges of the list: only where there is something to scroll to. */
function fades(list: HTMLElement) {
  const style = getComputedStyle(list);
  const pad = parseFloat(style.paddingBottom) || 0;
  const top = list.scrollTop;
  const below = list.scrollHeight - list.clientHeight - top - pad;
  // Masking a glass ancestor isolates its backdrop. Fade only the tiles crossing
  // the top edge, then switch to the list mask once the entire grid is gone.
  const grid = list.querySelector<HTMLElement>('[data-slot="menu-grid"]');
  const visible = grid && top < grid.offsetTop + grid.offsetHeight;
  const fade = parseFloat(style.getPropertyValue("--mn-fade-top"));
  const offsets = Array.from(grid?.children ?? [], (el) => {
    const tile = el as HTMLElement;
    return { tile, start: top - tile.offsetTop };
  });
  for (const { tile, start } of offsets) {
    const fading = visible && top > 0 && start > -fade;
    tile.toggleAttribute("data-fading", !!fading);
    if (fading) tile.style.setProperty("--fade-start", `${start}px`);
  }
  list.toggleAttribute("data-scrolled", top > 0);
  list.toggleAttribute("data-grid-visible", !!visible);
  list.parentElement?.toggleAttribute("data-more", below > 2);
}

export function MenuScreen({
  initialSettingsOpen = false,
  onSettingsClosed,
}: {
  initialSettingsOpen?: boolean;
  onSettingsClosed?: () => void;
} = {}) {
  const [settingsOpen, setSettingsOpen] = useState(initialSettingsOpen);
  const [prevInitialSettings, setPrevInitialSettings] = useState(initialSettingsOpen);
  if (prevInitialSettings !== initialSettingsOpen) {
    setPrevInitialSettings(initialSettingsOpen);
    if (initialSettingsOpen) setSettingsOpen(true);
  }
  const [inboxOpen, setInboxOpen] = useState(false);
  const [sheet, setSheet] = useState<TaskSheetTarget>(null);
  const { hidden } = useHiddenMenu();
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver(() => fades(list));
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  // Items hidden in the settings change the length of the list
  useEffect(() => {
    if (listRef.current) fades(listRef.current);
  }, [hidden]);
  const now = today();

  const shown = MENU_ITEM_CATALOG.filter((item) => !hidden.has(item.id));
  const tiles = shown.filter((item) => !item.soon);
  const planned = shown.filter((item) => item.soon);

  // Over Inbox, which stays under the task sheet
  const openInboxEdit = (task: BoardTask) =>
    setSheet({ mode: "edit", taskId: task.id, day: (task.date as Day | null) || now });

  return (
    <section aria-label="Menu" data-main="menu">
      <div data-slot="sky">
        <h1>Menu</h1>
        <Round asChild aria-label="Search">
          <Link to="/search">
            <Icon name="search" size={21} />
          </Link>
        </Round>
        <Round aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          <Icon name="settings" size={21} />
        </Round>
      </div>

      <div ref={listRef} data-slot="menu-sections" onScroll={(e) => fades(e.currentTarget)}>
        {shown.length === 0 ? (
          <div data-slot="menu-none">
            <p>All items are hidden</p>
            <small>Open Settings to show them again.</small>
            <Button variant="ghost" onClick={() => setSettingsOpen(true)}>
              Open Settings
            </Button>
          </div>
        ) : null}

        {tiles.length ? (
          <div data-slot="menu-grid">
            {tiles.map((tile) => {
              const body = (
                <>
                  <Icon name={TILE_ICONS[tile.id]!} size={26} stroke={1.6} />
                  <span>{tile.label}</span>
                </>
              );
              const page = TILE_PAGES[tile.id];
              return page ? (
                <Link key={tile.id} to={page} data-menu-tile={tile.id}>
                  {body}
                </Link>
              ) : (
                <button
                  key={tile.id}
                  type="button"
                  data-menu-tile={tile.id}
                  onClick={() => setInboxOpen(true)}
                >
                  {body}
                </button>
              );
            })}
          </div>
        ) : null}

        {planned.length ? <p data-slot="menu-soon">Coming soon · {planned.length}</p> : null}
        {MENU_GROUPS.map((group) => {
          const items = planned.filter((item) => item.group === group);
          if (!items.length) return null;
          return (
            <div key={group} data-menu-group={group}>
              <h2 data-slot="menu-group-label">{group}</h2>
              <div data-slot="menu-planned">
                {items.map((item) => (
                  <span key={item.id} data-menu-tile={item.id} data-soon="">
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <SettingsSheet
        open={settingsOpen}
        onOpenChange={(open) => {
          setSettingsOpen(open);
          if (!open) onSettingsClosed?.();
        }}
      />
      <InboxSheet open={inboxOpen} onOpenChange={setInboxOpen} onOpenTask={openInboxEdit} />
      <TaskSheet target={sheet} onOpenChange={(o) => !o && setSheet(null)} onTop={inboxOpen} />
    </section>
  );
}
