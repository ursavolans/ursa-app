// Cover image tone (light/dark) and cropped-corner brightness/contrast tracking (#874) —
// resolved asynchronously without setState on effect start.
import { useEffect, useState } from "react";
import { type CornerTone, type CoverPatchKind, cornerTone, coverTone } from "~/lib/cover";

export function useCoverTone(src: string | null | undefined): {
  light: boolean;
  failed: boolean;
} {
  const [state, setState] = useState<{ src: string; light: boolean; failed: boolean } | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const img = new Image();
    img.onerror = () => {
      if (!cancelled) setState({ src, light: false, failed: true });
    };
    img.src = src;
    coverTone(src, (light) => {
      if (!cancelled) setState({ src, light, failed: false });
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src) return { light: false, failed: false };
  if (!state || state.src !== src) return { light: false, failed: false };
  return { light: state.light, failed: state.failed };
}

export function useCornerTone(
  src: string | null | undefined,
  kind: CoverPatchKind,
): CornerTone & { failed: boolean } {
  const [state, setState] = useState<{
    src: string;
    kind: CoverPatchKind;
    light: boolean;
    busy: boolean;
    failed: boolean;
  } | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const img = new Image();
    img.onerror = () => {
      if (!cancelled) setState({ src, kind, light: false, busy: false, failed: true });
    };
    img.src = src;
    cornerTone(src, kind, (tone) => {
      if (!cancelled) setState({ src, kind, ...tone, failed: false });
    });
    return () => {
      cancelled = true;
    };
  }, [src, kind]);

  if (!src || !state || state.src !== src || state.kind !== kind)
    return { light: false, busy: false, failed: false };
  return { light: state.light, busy: state.busy, failed: state.failed };
}
