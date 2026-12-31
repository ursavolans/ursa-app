// The five groupings of Today (#840): the name of the current one with a chevron at the right edge of
// the first heading of the list, in Timeline at the end of the "Now" line. It opens a menu with the
// icon and the name of each. What the list shows is chosen above it (day-tabs.tsx).
import { useRef } from "react";
import { Icon } from "~/components/icons/icon";
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "~/components/ui/menu";
import { GROUP_MODES, type GroupMode, isGroupMode, modeOf } from "~/lib/group-mode";

export function GroupMenu({
  value,
  onChange,
}: {
  value: GroupMode;
  onChange: (m: GroupMode) => void;
}) {
  const mode = modeOf(value);
  const chosen = useRef(false);
  const choose = (k: string) => {
    if (!isGroupMode(k)) return;
    chosen.current = true;
    onChange(k);
  };
  return (
    <Menu>
      <MenuTrigger asChild>
        <button type="button" data-slot="group-menu" aria-label={`Grouping: ${mode.name}`}>
          {mode.short}
          <Icon name="chevronDown" size={12} stroke={1.6} />
        </button>
      </MenuTrigger>
      <MenuContent
        label="Groupings"
        className="-mr-sp-4"
        // Another grouping draws the button anew: the focus goes to the one that stands now
        onCloseAutoFocus={() => {
          if (chosen.current)
            document.querySelector<HTMLElement>('[data-slot="group-menu"]')?.focus();
          chosen.current = false;
        }}
      >
        <MenuRadioGroup value={value} onValueChange={choose}>
          {GROUP_MODES.map((m) => (
            <MenuRadioItem key={m.k} value={m.k}>
              <Icon name={m.icon} size={20} stroke={1.55} />
              <span>{m.name}</span>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
