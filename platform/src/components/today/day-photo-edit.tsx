// Changes of the photo of the day (#467): choosing a picture on the phone and removing the one there is.
// Shared by the small place of the photo and by the photo in the middle of the screen.
import { useState } from "react";
import { Icon } from "~/components/icons/icon";
import { Button } from "~/components/ui/button";
import { toast } from "~/components/ui/toast";
import { useSaveDayPhoto } from "~/data/use-day-photos";
import { shrinkCover } from "~/lib/cover";
import type { Day } from "~/lib/dates";
import { MAX_DAY_PHOTO_DATA } from "~/lib/day-photos";

export function useDayPhotoEdit(day: Day) {
  const { savePhoto } = useSaveDayPhoto();
  const [saving, setSaving] = useState(false);
  // The picture on its way to the server: the small place shows it before it is saved
  const [chosen, setChosen] = useState<string | null>(null);

  /** true once the picture is saved */
  const choose = async (file: File): Promise<boolean> => {
    if (saving) return false;
    setSaving(true);
    try {
      const data = await shrinkCover(file);
      if (data.length > MAX_DAY_PHOTO_DATA) throw new Error("large-photo");
      setChosen(data);
      const ok = await savePhoto(day, data);
      if (ok) toast("Photo saved");
      return ok;
    } catch (error) {
      console.error("day-photo:", error instanceof Error ? error.message : "read");
      toast("Could not compress photo");
      return false;
    } finally {
      setChosen(null);
      setSaving(false);
    }
  };

  /** "Undo" saves the same picture again */
  const remove = async (photoSrc: string) => {
    if (saving) return;
    setSaving(true);
    if (await savePhoto(day, null)) {
      toast("Photo removed", {
        action: { label: "Undo", run: () => void savePhoto(day, photoSrc) },
      });
    }
    setSaving(false);
  };

  return { saving, chosen, choose, remove };
}

export function DayPhotoPicker({
  label,
  saving,
  onFile,
}: {
  label: string;
  saving: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <Button asChild variant="ghost">
      <label data-upload="" aria-disabled={saving || undefined}>
        <Icon name="camera" size={18} />
        <span>{saving ? "Saving…" : label}</span>
        <DayPhotoInput label="Upload photo of the day" saving={saving} onFile={onFile} />
      </label>
    </Button>
  );
}

/** Opens the photo picker of the phone; lies invisible over the button or the place it belongs to. */
export function DayPhotoInput({
  label,
  saving,
  onFile,
}: {
  label: string;
  saving: boolean;
  onFile: (file: File) => void;
}) {
  return (
    <input
      type="file"
      accept="image/*"
      disabled={saving}
      aria-label={label}
      onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) onFile(file);
      }}
    />
  );
}
