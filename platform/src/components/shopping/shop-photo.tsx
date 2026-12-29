// Small lazy-loaded thumbnail for an optional Shopping item photo (#72).
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { getShoppingPhotoFn } from "~/data/shopping-photo-fns";

export function ShopPhoto({
  photoId,
  data,
  size = "row",
  onView,
}: {
  photoId: string;
  data?: string;
  size?: "row" | "sheet";
  onView: (src: string) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (data || seen || !element) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [data, seen]);

  const query = useQuery({
    queryKey: ["shopping-photo", photoId] as const,
    queryFn: ({ signal }) =>
      getShoppingPhotoFn({
        data: { id: photoId },
        signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
      }),
    staleTime: Infinity,
    retry: false,
    enabled: !data && seen,
  });

  const src = data ?? query.data ?? null;

  return (
    <button
      ref={ref}
      type="button"
      data-slot="shop-thumb"
      data-size={size}
      data-photo-id={photoId}
      aria-label="Open photo"
      onClick={(event) => {
        event.stopPropagation();
        if (src) onView(src);
      }}
    >
      {src ? <img src={src} alt="" /> : null}
    </button>
  );
}
