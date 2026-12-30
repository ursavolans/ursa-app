// Grouping mode: localStorage + settings.groupMode (curMode / setMode in prototype).
import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { toastNotSaved, useCloud, useCollection, useRecords } from "~/data/use-data";
import { today } from "~/lib/dates";
import {
  curMode,
  type GroupMode,
  type GroupModeValue,
  makeGroupMode,
  parseGroupMode,
  readLocalGroupMode,
  writeLocalGroupMode,
} from "~/lib/group-mode";

export function useGroupMode() {
  const settingsQ = useCollection("settings");
  const { save } = useRecords("settings");
  const cloud = useCloud(["settings"]);
  // Read localStorage after hydration so SSR and initial browser render agree on settings.groupMode (#785).
  const [local, setLocal] = useState<GroupModeValue | null>(null);
  useEffect(() => {
    const saved = readLocalGroupMode();
    if (saved) startTransition(() => setLocal(saved));
  }, []);

  const settingsMode = useMemo(
    () => parseGroupMode(settingsQ.data?.find((s) => s.id === "main")?.groupMode ?? null),
    [settingsQ.data],
  );

  const mode = curMode(settingsMode, local, today());

  const setMode = useCallback(
    (m: GroupMode) => {
      const v = makeGroupMode(m, today());
      writeLocalGroupMode(v);
      setLocal(v);
      if (cloud.ok) {
        save({ id: "main", groupMode: v });
      } else {
        toastNotSaved("Groupings");
      }
    },
    [cloud, save],
  );

  return { mode, setMode, cloud };
}
