// Frosted Light Compact Stars summary. Direct 1:1 port of the approved study's SVG layers,
// glass medallion, circular hit-targets, and single-clock interruptible motion engine.
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Icon, PickIcon, pickIconInner } from "~/components/icons/icon";
import { sphereIcon } from "~/components/icons/sphere-icon";
import { SheetFrame, SheetBody, FormHead, SheetHead } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { weekday, type Day } from "~/lib/dates";
import { FEELING_STOPS } from "~/lib/sphere-feeling";
import {
  pearlHit,
  pearlLabelPosition,
  pearlMapEase,
  pearlPoints,
  pearlSpring,
  pearlWindow,
  pearlZoomPath,
  type PeriodKind,
  type WheelRow,
} from "~/lib/sphere-wheel";

type Props = {
  rows: WheelRow[];
  picked: WheelRow | null;
  feelings: Map<string, number>;
  kind: PeriodKind;
  days: Day[];
  rating: number | null;
  total: number;
  note: string;
  onPick: (id: string | null) => void;
  onRate: (n: number) => Promise<boolean>;
  onNote: (s: string) => Promise<boolean>;
};

const RAY_SHAPE =
  "M0 -7.25 C.44 -1.54 1.1 -.48 5.2 0 C1.1 .48 .44 1.54 0 7.25 C-.44 1.54 -1.1 .48 -5.2 0 C-1.1 -.48 -.44 -1.54 0 -7.25Z";
const DIAMOND_SHAPE = "M0 -3.4Q.5 -.54 2.67 0Q.5 .54 0 3.4Q-.5 .54 -2.67 0Q-.5 -.54 0 -3.4Z";
const CREST_PATH = "M-24 -53.6 A58.73 58.73 0 0 1 11 -57.7 Q-7.5 -60.36 -24 -53.6Z";
const GLARE_PATH = "M-7.9 -5.36Q-5 -9.6 0 -9.6T7.9 -5.36Q0 -11.9 -7.9 -5.36";
const INITIAL_ZOOM_PATH = pearlZoomPath(0);

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => 1 - (1 - clamp(t)) ** 3;
const reduced = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

type AnimItem = {
  start: number;
  ms: number;
  draw: (t: number) => void;
  end?: () => void;
};

type SimState = {
  running: Map<string, AnimItem>;
  raf: number;
  now: number;
  last: number;
  wide: boolean;
  phase: number;
  activeIdx: number;
  rowIdsKey: string;
  periodKey: string;
  feelingsKey: string;
  countsKey: string;
  values: number[];
  fraction: number[];
  focus: number[];
  reveal: number[];
  warmth: number[];
  empty: number[];
  shine: number;
  shimmer: number;
  flash: number;
  incoming: number;
  waveSource: number;
  waveActive: boolean;
  ghost: HTMLElement | null;
};

function makeInitialSim(props: Props): SimState {
  const { rows, picked, feelings, total, days } = props;
  const activeIdx = picked ? rows.indexOf(picked) : -1;
  const values = rows.map((r) => r.active.length);
  const fraction = rows.map((r) => r.active.length / Math.max(1, total));
  const focus = rows.map((_, i) => +(i === activeIdx));
  const reveal = rows.map((_, i) => +(i === activeIdx));
  const warmth = rows.map((r) => (feelings.get(r.id) || 0) / 10);
  const empty = rows.map((r) => +(feelings.get(r.id) === 0));
  return {
    running: new Map(),
    raf: 0,
    now: 0,
    last: 0,
    wide: true,
    phase: 1,
    activeIdx,
    rowIdsKey: rows.map((r) => r.id).join(","),
    periodKey: days.join(","),
    feelingsKey: rows.map((r) => `${r.id}:${feelings.get(r.id) ?? ""}`).join(","),
    countsKey: values.join(",") + "/" + total,
    values,
    fraction,
    focus,
    reveal,
    warmth,
    empty,
    shine: 0,
    shimmer: 0,
    flash: 0,
    incoming: 1,
    waveSource: -2,
    waveActive: false,
    ghost: null,
  };
}

function shortTitle(title: string) {
  return title.split(/,| и | & /)[0] ?? title;
}

export function CompactStars(props: Props) {
  const { rows, picked, feelings, kind, days, rating, total, note } = props;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const refId = (name: string) => `${uid}-${name}`;
  const refUrl = (name: string) => `url(#${uid}-${name})`;

  const [wide, setWide] = useState(true);
  const [sheet, setSheet] = useState({ section: "Note", open: false, id: 0 });
  const opener = useRef<HTMLElement | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<SVGGElement>(null);
  const hazeRef = useRef<SVGPathElement>(null);
  const bevelRef = useRef<SVGPathElement>(null);
  const sheenRef = useRef<SVGPathElement>(null);
  const insideEdgeRef = useRef<SVGPathElement>(null);
  const silkRef = useRef<SVGPathElement>(null);
  const glintRef = useRef<SVGPathElement>(null);
  const waveRef = useRef<SVGGElement>(null);
  const troughRef = useRef<SVGCircleElement>(null);
  const refractionRef = useRef<SVGCircleElement>(null);
  const frontRef = useRef<SVGCircleElement>(null);
  const wakeRef = useRef<SVGCircleElement>(null);
  const zoomPathRef = useRef<SVGPathElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const metricValRef = useRef<HTMLElement>(null);

  const nodeRefs = useRef<(SVGGElement | null)[]>([]);
  const hitRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const propsRef = useRef(props);
  const sheetOpenRef = useRef(sheet.open);
  const simRef = useRef<SimState | null>(null);

  useLayoutEffect(() => {
    propsRef.current = props;
    sheetOpenRef.current = sheet.open;
    if (!simRef.current) simRef.current = makeInitialSim(props);
  });

  const placeEl = (el: HTMLElement, x: number, y: number, s = 1, opacity = 1) => {
    el.style.opacity = String(opacity);
    el.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`;
  };

  const pinWave = useCallback(() => {
    const sim = simRef.current!;
    const waveEl = waveRef.current;
    if (!waveEl || !sim.waveActive) return;
    if (sim.waveSource < 0) {
      waveEl.setAttribute("transform", "translate(0 0)");
      return;
    }
    const pts = pearlPoints(sim.fraction);
    const p = pts[sim.waveSource];
    if (p) waveEl.setAttribute("transform", `translate(${p.x} ${p.y})`);
  }, []);

  const paintDetail = useCallback(() => {
    const sim = simRef.current!;
    const detail = detailRef.current;
    if (!detail) return;
    const p = sim.phase;
    const parts = detail.querySelectorAll<HTMLElement>(
      "h2, .pearl-metric, .pearl-days, .pearl-actions button",
    );
    parts.forEach((el, i) => {
      const k = 1 - pearlWindow(0.026 * (4 - i), 0.315 + 0.026 * (4 - i), p);
      const enter = soft((sim.incoming - 0.28 - i * 0.038) / 0.59);
      placeEl(el, (1 - k) * (19 + i * 2), 9 * (1 - enter), 0.987 + 0.013 * k, k * enter);
    });
    const dots = detail.querySelectorAll<HTMLElement>(".pearl-week span i");
    dots.forEach((el, i) => {
      const a =
        pearlWindow(0.35 + i * 0.038, 0.73 + i * 0.038, sim.incoming) *
        (1 - pearlWindow(0.045 + i * 0.02, 0.38 + i * 0.02, p));
      const s = a + 0.44 * Math.sin(Math.PI * a);
      placeEl(el, 0, 2 * (1 - a), s, a);
    });
    const actions = detail.querySelector<HTMLElement>(".pearl-actions");
    if (actions) {
      const lineAlpha = 0.27 * pearlWindow(0.2, 0.8, sim.incoming) * (1 - pearlWindow(0, 0.38, p));
      actions.style.setProperty("--line-alpha", String(lineAlpha));
    }
    if (metricValRef.current) {
      const n = sim.values[sim.activeIdx];
      if (n !== undefined) metricValRef.current.textContent = String(Math.round(n));
    }
  }, []);

  const paint = useCallback(() => {
    const sim = simRef.current!;
    const currentRows = propsRef.current.rows;
    const n = currentRows.length;
    const p = sim.phase;
    const cx = mix(122, 195, p);
    const cy = 110 - 3 * Math.sin(Math.PI * p);
    const z = mix(1.59, 1.27, p);
    const flare = 4 * p * (1 - p);

    if (skyRef.current) {
      skyRef.current.setAttribute("transform", `translate(${cx} ${cy}) scale(${z})`);
    }
    if (mistRef.current) {
      const s = mix(1.2, 1.28, p) + 0.09 * flare;
      mistRef.current.style.left = `${cx / 3.9}%`;
      mistRef.current.style.top = `${cy / 2.18}%`;
      mistRef.current.style.opacity = String(0.67 + 0.33 * flare);
      mistRef.current.style.transform = `translate3d(-50%,-50%,0) scale(${s})`;
    }
    if (zoomPathRef.current) {
      zoomPathRef.current.setAttribute("d", pearlZoomPath(p));
    }

    const pts = pearlPoints(sim.fraction);
    const sumValues = sim.values.reduce((acc, v) => acc + v, 0);
    const quiet = sumValues < 0.01;
    const settled =
      !sim.running.has("map") &&
      !sim.running.has("period") &&
      !sim.running.has("detail") &&
      !sim.running.has("emblem");
    if (rootRef.current) {
      rootRef.current.toggleAttribute("data-still", quiet);
      rootRef.current.toggleAttribute("data-settled", settled);
    }

    const d =
      pts.length > 1
        ? "M" + pts.map((pt) => `${pt.x},${pt.y}`).join("L") + (pts.length > 2 ? "Z" : "")
        : "";
    for (const pathEl of [
      hazeRef.current,
      bevelRef.current,
      sheenRef.current,
      insideEdgeRef.current,
      silkRef.current,
      glintRef.current,
    ]) {
      if (pathEl) pathEl.setAttribute("d", d);
    }
    if (glintRef.current) {
      glintRef.current.setAttribute("opacity", String(sim.shimmer * 0.52));
      glintRef.current.setAttribute("stroke-dashoffset", String(-sim.shine * 114 + 14));
    }

    const screenSize = 1.59 / z;
    for (let i = 0; i < n; i++) {
      const pt = pts[i]!;
      const f = sim.focus[i] ?? 0;
      const r = sim.reveal[i] ?? 0;
      const tint = sim.warmth[i] ?? 0;
      const zeroOp = sim.empty[i] ?? 0;
      const starFlash = Math.max(0, 1 - Math.abs(sim.shine - i / Math.max(1, n)) * 6) * sim.shimmer;

      const node = nodeRefs.current[i];
      if (node) {
        node.setAttribute("transform", `translate(${pt.x} ${pt.y}) scale(${screenSize})`);
        node.toggleAttribute("data-current", i === sim.activeIdx);
        const warm = node.querySelector<SVGCircleElement>(".pearl-warm");
        const zero = node.querySelector<SVGCircleElement>(".pearl-zero");
        const bloom = node.querySelector<SVGCircleElement>(".pearl-bloom");
        const ring = node.querySelector<SVGCircleElement>(".pearl-ring");
        const spark = node.querySelector<SVGGElement>(".pearl-spark");
        const medallion = node.querySelector<SVGGElement>(".pearl-medallion");
        if (warm) {
          warm.setAttribute("r", String(13 + 12 * tint));
          warm.setAttribute("opacity", String(tint > 0 ? 0.28 + tint * 0.46 : 0));
        }
        if (zero) {
          zero.setAttribute("r", String(8.8 + 3.4 * r));
          zero.setAttribute("opacity", String(zeroOp));
        }
        if (bloom) {
          bloom.setAttribute("r", String(7.6 + 1.4 * f + 2 * starFlash + sim.flash * f));
          bloom.setAttribute("opacity", String((0.39 + 0.08 * f + 0.18 * starFlash) * (1 - r)));
        }
        if (ring) {
          ring.setAttribute("r", String(7.8 + 0.6 * sim.flash));
          ring.setAttribute("opacity", String(f * (1 - r)));
        }
        if (spark) {
          const sparkScale =
            (0.89 + 0.11 * f + 0.14 * starFlash + 0.04 * flare + 0.09 * sim.flash * f) *
            (1 - 0.69 * r);
          spark.setAttribute("opacity", String(1 - pearlWindow(0, 0.63, r)));
          spark.setAttribute("transform", `scale(${sparkScale})`);
        }
        if (medallion) {
          const medScale = 0.39 + 0.61 * r + 0.1 * Math.sin(Math.PI * r);
          medallion.setAttribute("opacity", String(pearlWindow(0.1, 0.66, r)));
          medallion.setAttribute("transform", `scale(${medScale})`);
        }
      }

      const dx = cx + pt.x * z;
      const dy = cy + pt.y * z;
      const hitBtn = hitRefs.current[i];
      if (hitBtn) {
        hitBtn.style.left = `${dx / 3.9}%`;
        hitBtn.style.top = `${dy / 2.18}%`;
      }

      const labelBtn = labelRefs.current[i];
      if (labelBtn) {
        const target = pearlLabelPosition(i, n, sim.fraction[i] ?? 0);
        const v = pearlWindow(0.43, 0.97, p);
        const tx = mix(dx, target.x, p);
        const ty = mix(dy, target.y, p);
        labelBtn.style.left = `${tx / 3.9}%`;
        labelBtn.style.top = `${ty / 2.18}%`;
        labelBtn.style.opacity = String(v);
        labelBtn.style.transform = `translate(-50%,-50%) scale(${0.82 + 0.18 * v})`;
        // Keep invisible emerging labels from stealing taps over stars while expanding.
        labelBtn.style.pointerEvents = sim.wide && v >= 0.5 ? "" : "none";
        const countEl = labelBtn.lastElementChild;
        const txt = String(Math.round(sim.values[i] ?? 0));
        if (countEl && countEl.textContent !== txt) countEl.textContent = txt;
      }
    }

    pinWave();
    paintDetail();
  }, [paintDetail, pinWave]);

  const kick = useCallback(() => {
    const sim = simRef.current!;
    if (sim.raf) return;
    sim.last = performance.now();
    const step = (ts: number) => {
      sim.now += Math.max(0, ts - sim.last);
      sim.last = ts;
      for (const [id, item] of [...sim.running]) {
        if (item !== sim.running.get(id)) continue;
        const t = reduced() ? 1 : clamp((sim.now - item.start) / item.ms);
        item.draw(t);
        if (t >= 1) {
          sim.running.delete(id);
          item.end?.();
        }
      }
      paint();
      if (sim.running.size > 0) sim.raf = requestAnimationFrame(step);
      else sim.raf = 0;
    };
    sim.raf = requestAnimationFrame(step);
  }, [paint]);

  const animate = useCallback(
    (id: string, ms: number, draw: (t: number) => void, end?: () => void) => {
      const sim = simRef.current!;
      sim.running.delete(id);
      if (reduced() || ms <= 0) {
        draw(1);
        end?.();
        paint();
        return;
      }
      sim.running.set(id, { start: sim.now, ms, draw, end });
      draw(0);
      paint();
      kick();
    },
    [kick, paint],
  );

  const releaseWater = useCallback(() => {
    const sim = simRef.current!;
    sim.running.delete("contact");
    sim.waveActive = false;
    sim.waveSource = -2;
    const waveEl = waveRef.current;
    if (waveEl) {
      waveEl.setAttribute("opacity", "0");
      waveEl.removeAttribute("data-slot");
    }
  }, []);

  const clearGhost = useCallback(() => {
    const sim = simRef.current!;
    if (sim.ghost) {
      sim.ghost.remove();
      sim.ghost = null;
    }
  }, []);

  const startRipple = useCallback(
    (starIdx: number) => {
      if (reduced()) return;
      const sim = simRef.current!;
      const local = starIdx >= 0;
      sim.waveSource = starIdx;
      sim.waveActive = true;
      const waveEl = waveRef.current;
      if (waveEl) waveEl.setAttribute("data-slot", "water-wave");
      if (refractionRef.current) {
        const starColor = local ? propsRef.current.rows[starIdx]?.color : undefined;
        refractionRef.current.setAttribute("stroke", starColor ?? `url(#${uid}-wave-light)`);
      }
      pinWave();
      animate(
        "contact",
        local ? 1160 : 1650,
        (t) => {
          const r = mix(local ? 8 : 0, local ? 24 : 66, 1 - (1 - t) ** 1.92);
          const w = pearlWindow(0, 0.27, t);
          const op = pearlWindow(0, local ? 0.135 : 0.18, t) * (1 - pearlWindow(0.27, 0.97, t));
          if (waveRef.current) waveRef.current.setAttribute("opacity", String(op));
          if (frontRef.current) {
            frontRef.current.setAttribute("r", String(r));
            frontRef.current.setAttribute("opacity", String(local ? 0.52 : 0.43));
          }
          if (refractionRef.current) {
            refractionRef.current.setAttribute("r", String(r + 0.62 * w));
          }
          if (troughRef.current) {
            troughRef.current.setAttribute("r", String(Math.max(0, r - 1.08 * w)));
          }
          if (wakeRef.current) {
            wakeRef.current.setAttribute("r", String(Math.max(0, r - 4.8 * w)));
            wakeRef.current.setAttribute("opacity", String(w * (local ? 0.29 : 0.18)));
          }
        },
        () => {
          sim.waveActive = false;
          sim.waveSource = -2;
          if (waveRef.current) {
            waveRef.current.setAttribute("opacity", "0");
            waveRef.current.removeAttribute("data-slot");
          }
        },
      );
    },
    [animate, pinWave, uid],
  );

  const gleam = useCallback(() => {
    const sim = simRef.current!;
    animate(
      "light",
      620,
      (t) => {
        sim.shine = t;
        sim.shimmer = Math.sin(Math.PI * t);
      },
      () => {
        sim.shine = 0;
        sim.shimmer = 0;
      },
    );
  }, [animate]);

  const startDetailCrossfade = useCallback(
    (withGhost: boolean) => {
      const sim = simRef.current!;
      clearGhost();
      let ghost: HTMLElement | null = null;
      if (withGhost && !sim.wide && sim.phase < 0.1 && !reduced() && detailRef.current) {
        ghost = detailRef.current.cloneNode(true) as HTMLElement;
        ghost.classList.remove("pearl-detail");
        ghost.classList.add("pearl-ghost");
        ghost
          .querySelector(".pearl-actions")
          ?.classList.replace("pearl-actions", "pearl-ghost-actions");
        ghost.querySelector(".pearl-week")?.classList.replace("pearl-week", "pearl-ghost-week");
        ghost.setAttribute("inert", "");
        ghost.setAttribute("aria-hidden", "true");
        detailRef.current.after(ghost);
        sim.ghost = ghost;
      }
      animate(
        "detail",
        410,
        (t) => {
          sim.incoming = t;
          if (ghost) {
            const f = pearlWindow(0, 0.29, t);
            ghost.style.transform = `translate3d(0,calc(-50% - ${f * 8}px),0)`;
            ghost.style.opacity = String(1 - f);
            if (f >= 1) {
              ghost.remove();
              if (sim.ghost === ghost) sim.ghost = null;
              ghost = null;
            }
          }
        },
        () => {
          sim.incoming = 1;
          clearGhost();
        },
      );
    },
    [animate, clearGhost],
  );

  const mapView = useCallback(
    (next: boolean, keyboard = false, focusIdx = simRef.current!.activeIdx) => {
      const sim = simRef.current!;
      sim.wide = next;
      setWide(next);
      const from = sim.phase;
      const to = +next;
      const ms = Math.abs(from - to) ** 0.5 * (next ? 495 : 445);
      animate("map", ms, (t) => {
        sim.phase = mix(from, to, pearlMapEase(t));
      });
      if (next) gleam();
      if (keyboard) {
        queueMicrotask(() => {
          const target = next ? labelRefs.current[focusIdx] : hitRefs.current[focusIdx];
          target?.focus({ preventScroll: true });
        });
      }
    },
    [animate, gleam],
  );

  const selectSphere = useCallback(
    (index: number, keyboard = false, stay = false, direct = true) => {
      const sim = simRef.current!;
      const row = propsRef.current.rows[index];
      if (!row) return;
      const changed = index !== sim.activeIdx;
      const startReveal = sim.reveal.slice();
      animate("emblem", 310, (t) => {
        sim.reveal = startReveal.map((v, j) =>
          j === index ? mix(v, 1, pearlSpring(t, 6.65)) : v * (1 - pearlWindow(0, 0.64, t)),
        );
      });
      if (direct) startRipple(index);
      else releaseWater();

      if (changed) startDetailCrossfade(true);
      sim.activeIdx = index;
      propsRef.current.onPick(row.id);

      const startFocus = sim.focus.slice();
      animate("selection", 335, (t) => {
        sim.focus = startFocus.map((f, j) => mix(f, +(index === j), pearlSpring(t)));
      });
      animate("flash", 530, (t) => {
        sim.flash = pearlWindow(0, 0.2, t) * (1 - pearlWindow(0.2, 1, t));
      });
      if (sim.wide && !stay) mapView(false, keyboard);
    },
    [animate, mapView, releaseWater, startDetailCrossfade, startRipple],
  );

  /** Leaves no sphere selected; says which one was, for the focus of a keyboard */
  const clearPick = useCallback(() => {
    const sim = simRef.current!;
    const was = sim.activeIdx;
    // The details fade out as they were, not as an empty name and a zero
    if (was >= 0) startDetailCrossfade(true);
    const startReveal = sim.reveal.slice();
    const startFocus = sim.focus.slice();
    animate("emblem", 310, (t) => {
      sim.reveal = startReveal.map((v) => v * (1 - pearlWindow(0, 0.64, t)));
    });
    animate("selection", 335, (t) => {
      sim.focus = startFocus.map((f) => mix(f, 0, pearlSpring(t)));
    });
    sim.activeIdx = -1;
    propsRef.current.onPick(null);
    return was;
  }, [animate, startDetailCrossfade]);

  function show(section: string | null) {
    if (section) {
      releaseWater();
      opener.current = document.activeElement as HTMLElement;
      setSheet((old) => ({ section, open: true, id: old.id + 1 }));
    } else {
      setSheet((old) => ({ ...old, open: false }));
      opener.current?.focus({ preventScroll: true });
    }
  }

  // Sync props (rows, period, counts, feelings, external picked change) into the animation loop.
  useLayoutEffect(() => {
    const sim = simRef.current!;
    const rowIdsKey = rows.map((r) => r.id).join(",");
    const periodKey = days.join(",");
    const feelingsKey = rows.map((r) => `${r.id}:${feelings.get(r.id) ?? ""}`).join(",");
    const nextValues = rows.map((r) => r.active.length);
    const nextFraction = rows.map((r) => r.active.length / Math.max(1, total));
    const countsKey = nextValues.join(",") + "/" + total;
    const nextWarmth = rows.map((r) => (feelings.get(r.id) || 0) / 10);
    const nextEmpty = rows.map((r) => +(feelings.get(r.id) === 0));
    const pickedIdx = picked ? rows.indexOf(picked) : -1;
    // On a large screen the stars stand beside the list, outside a summary, and are always in view
    const box = rootRef.current?.closest('[data-slot="summary-box"]');
    const isOpen = !box || box.hasAttribute("data-open");

    if (rowIdsKey !== sim.rowIdsKey) {
      sim.running.clear();
      releaseWater();
      clearGhost();
      sim.rowIdsKey = rowIdsKey;
      sim.periodKey = periodKey;
      sim.feelingsKey = feelingsKey;
      sim.countsKey = countsKey;
      sim.activeIdx = pickedIdx;
      sim.values = nextValues;
      sim.fraction = nextFraction;
      sim.focus = rows.map((_, i) => +(i === pickedIdx));
      sim.reveal = rows.map((_, i) => +(i === pickedIdx));
      sim.warmth = nextWarmth;
      sim.empty = nextEmpty;
      sim.incoming = 1;
      paint();
      return;
    }

    if (periodKey !== sim.periodKey || countsKey !== sim.countsKey) {
      const periodChanged = periodKey !== sim.periodKey;
      sim.periodKey = periodKey;
      sim.countsKey = countsKey;
      sim.feelingsKey = feelingsKey;
      sim.activeIdx = pickedIdx;
      releaseWater();
      if (!isOpen) {
        sim.values = nextValues;
        sim.fraction = nextFraction;
        sim.warmth = nextWarmth;
        sim.empty = nextEmpty;
        sim.focus = rows.map((_, i) => +(i === pickedIdx));
        sim.reveal = rows.map((_, i) => +(i === pickedIdx));
        paint();
        return;
      }
      const beforeVal = sim.values.slice();
      const beforeFrac = sim.fraction.slice();
      const beforeWarm = sim.warmth.slice();
      const beforeEmpty = sim.empty.slice();
      animate("period", 425, (t) => {
        const a = pearlSpring(t, 6.65);
        sim.values = nextValues.map((v, i) => mix(beforeVal[i] ?? v, v, a));
        sim.fraction = nextFraction.map((v, i) => mix(beforeFrac[i] ?? v, v, a));
        sim.warmth = nextWarmth.map((v, i) => mix(beforeWarm[i] ?? v, v, a));
        sim.empty = nextEmpty.map((v, i) => mix(beforeEmpty[i] ?? v, v, a));
      });
      if (periodChanged) {
        gleam();
        if (!sim.wide) startDetailCrossfade(false);
      }
      paint();
      return;
    }

    if (feelingsKey !== sim.feelingsKey) {
      sim.feelingsKey = feelingsKey;
      releaseWater();
      if (!isOpen) {
        sim.warmth = nextWarmth;
        sim.empty = nextEmpty;
        paint();
        return;
      }
      const beforeWarm = sim.warmth.slice();
      const beforeEmpty = sim.empty.slice();
      animate("glow", 480, (t) => {
        const u = soft(t);
        sim.warmth = nextWarmth.map((v, i) => mix(beforeWarm[i] ?? v, v, u));
        sim.empty = nextEmpty.map((v, i) => mix(beforeEmpty[i] ?? v, v, u));
      });
      paint();
      return;
    }

    if (pickedIdx !== sim.activeIdx) {
      sim.activeIdx = pickedIdx;
      sim.focus = rows.map((_, i) => +(i === pickedIdx));
      sim.reveal = rows.map((_, i) => +(i === pickedIdx));
    }
  }, [
    animate,
    clearGhost,
    days,
    feelings,
    gleam,
    paint,
    picked,
    releaseWater,
    rows,
    startDetailCrossfade,
    total,
  ]);

  // Repaint the current animation frame synchronously after every React commit (including wide/picked/sheet)
  // so React never flashes intermediate state before rAF draws.
  useLayoutEffect(() => {
    paint();
  });

  // Observe summary open/close and clean up rAF on unmount.
  useEffect(() => {
    const box = rootRef.current?.closest('[data-slot="summary-box"]');
    const observer = new MutationObserver(() => {
      const sim = simRef.current!;
      if (box && !box.hasAttribute("data-open")) {
        releaseWater();
        clearGhost();
        sim.running.delete("map");
        sim.running.delete("period");
        sim.running.delete("detail");
        sim.running.delete("emblem");
        sim.wide = true;
        sim.phase = 1;
        sim.activeIdx = -1;
        sim.reveal = sim.reveal.map(() => 0);
        sim.focus = sim.focus.map(() => 0);
        setWide(true);
        propsRef.current.onPick(null);
        paint();
      }
    });
    if (box) observer.observe(box, { attributes: true, attributeFilter: ["data-open"] });
    return () => {
      observer.disconnect();
      const sim = simRef.current;
      if (sim?.raf) cancelAnimationFrame(sim.raf);
      clearGhost();
    };
  }, [clearGhost, paint, releaseWater]);

  // Escape collapses expanded constellation when no sheet is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || sheetOpenRef.current) return;
      if (document.querySelector('[data-slot="sheet"]')) return;
      if (simRef.current && !simRef.current.wide) {
        e.stopPropagation();
        releaseWater();
        mapView(true, true, clearPick());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [clearPick, mapView, releaseWater]);

  function resolvePointer(event: MouseEvent<HTMLElement>) {
    const rect = fieldRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const sim = simRef.current!;
    const p = sim.phase;
    const cx = mix(122, 195, p);
    const cy = 110 - 3 * Math.sin(Math.PI * p);
    const z = mix(1.59, 1.27, p);
    const factor = 390 / rect.width;
    const fx = (event.clientX - rect.left) * factor;
    const fy = ((event.clientY - rect.top) * 218) / rect.height;
    const pts = pearlPoints(sim.fraction);
    const active = propsRef.current.rows.some((r) => r.active.length > 0);
    return {
      fx,
      target: pearlHit(pts, { x: (fx - cx) / z, y: (fy - cy) / z }, (22 * factor) / z, active),
    };
  }

  function handleFieldTarget(target: number | "center" | null, fx: number) {
    const sim = simRef.current!;
    if (typeof target === "number") {
      selectSphere(target, false, false, true);
      return;
    }
    if (!sim.wide && fx > 244) return;
    if (target === "center") startRipple(-1);
    else releaseWater();
    clearPick();
    mapView(true, false);
  }

  function onFieldClick(event: MouseEvent<HTMLDivElement>) {
    if (event.detail === 0) return;
    const res = resolvePointer(event);
    if (!res) return;
    handleFieldTarget(res.target, res.fx);
  }

  function onStarClick(event: MouseEvent<HTMLButtonElement>, index: number) {
    if (event.detail === 0) {
      event.stopPropagation();
      selectSphere(index, true, false, true);
    }
    // Pointer clicks bubble to .pearl-field so circular pearlHit handles overlapping stars,
    // iOS Safari touch fuzzing (#758), and split mousedown/mouseup during motion in one place.
  }

  return (
    <section
      ref={rootRef}
      data-slot="compact-stars"
      aria-label="Sphere balance"
      data-wide={wide || undefined}
      style={{ "--c": picked?.color ?? "transparent" } as CSSProperties}
    >
      <div ref={fieldRef} className="pearl-field" onClick={onFieldClick}>
        <div ref={mistRef} className="pearl-mist" aria-hidden="true" />
        <button type="button" className="pearl-field-btn" tabIndex={-1} aria-hidden="true" />
        <svg viewBox="0 0 390 218" aria-hidden="true">
          <defs>
            <linearGradient id={refId("pearl")} x1=".18" y1="0" x2=".75" y2="1">
              <stop offset="0" stopColor="var(--water-pearl-1)" stopOpacity=".33" />
              <stop offset=".24" stopColor="var(--water-pearl-2)" stopOpacity=".28" />
              <stop offset=".49" stopColor="var(--water-pearl-3)" stopOpacity=".14" />
              <stop offset=".69" stopColor="var(--water-pearl-4)" stopOpacity=".26" />
              <stop offset="1" stopColor="var(--water-pearl-5)" stopOpacity=".18" />
            </linearGradient>
            <radialGradient id={refId("sheen")} cx=".53" cy=".38" r=".64">
              <stop offset="0" stopColor="var(--water-sheen-1)" stopOpacity=".12" />
              <stop offset=".42" stopColor="var(--water-sheen-2)" stopOpacity=".085" />
              <stop offset=".85" stopColor="var(--water-sheen-3)" stopOpacity=".01" />
              <stop offset="1" stopColor="var(--water-sheen-4)" stopOpacity=".1" />
            </radialGradient>
            <linearGradient id={refId("edge")} x1=".16" y1="0" x2=".72" y2="1">
              <stop offset="0" stopColor="var(--water-edge-1)" stopOpacity="1" />
              <stop offset=".27" stopColor="var(--water-edge-2)" stopOpacity="1" />
              <stop offset=".46" stopColor="var(--water-edge-3)" stopOpacity="1" />
              <stop offset=".68" stopColor="var(--water-edge-4)" stopOpacity="1" />
              <stop offset="1" stopColor="var(--water-edge-5)" stopOpacity="1" />
            </linearGradient>
            <radialGradient id={refId("halo")}>
              <stop offset="0" stopColor="var(--pearl-warm-1)" stopOpacity=".68" />
              <stop offset=".38" stopColor="var(--pearl-warm-2)" stopOpacity=".48" />
              <stop offset="1" stopColor="var(--pearl-warm-3)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={refId("glow")}>
              <stop offset="0" stopColor="var(--pearl-bloom-1)" stopOpacity=".59" />
              <stop offset=".28" stopColor="var(--pearl-bloom-2)" stopOpacity=".32" />
              <stop offset="1" stopColor="var(--pearl-bloom-3)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={refId("ripple")} x1=".7" y1="0" x2=".3" y2="1">
              <stop offset="0" stopColor="var(--water-ripple-1)" stopOpacity=".6" />
              <stop offset=".21" stopColor="var(--water-ripple-2)" stopOpacity=".3" />
              <stop offset=".44" stopColor="var(--water-ripple-3)" stopOpacity=".18" />
              <stop offset=".73" stopColor="var(--water-ripple-4)" stopOpacity=".36" />
              <stop offset=".9" stopColor="var(--water-ripple-5)" stopOpacity=".54" />
              <stop offset="1" stopColor="var(--water-ripple-6)" stopOpacity=".31" />
            </linearGradient>
            <linearGradient id={refId("drift")} x1=".15" y1=".13" x2=".85" y2=".87">
              <stop offset="0" stopColor="var(--water-drift-1)" stopOpacity="0" />
              <stop offset=".27" stopColor="var(--water-drift-2)" stopOpacity=".29" />
              <stop offset=".48" stopColor="var(--water-drift-3)" stopOpacity=".075" />
              <stop offset=".58" stopColor="var(--water-drift-4)" stopOpacity="0" />
              <stop offset=".81" stopColor="var(--water-drift-5)" stopOpacity=".29" />
              <stop offset="1" stopColor="var(--water-drift-6)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={refId("wave-light")} x1=".78" y1="0" x2=".22" y2="1">
              <stop offset="0" stopColor="var(--water-light-1)" stopOpacity=".94" />
              <stop offset=".17" stopColor="var(--water-light-2)" stopOpacity=".64" />
              <stop offset=".47" stopColor="var(--water-light-3)" stopOpacity=".29" />
              <stop offset=".71" stopColor="var(--water-light-4)" stopOpacity=".52" />
              <stop offset=".94" stopColor="var(--water-light-5)" stopOpacity=".88" />
              <stop offset="1" stopColor="var(--water-light-6)" stopOpacity=".57" />
            </linearGradient>
            <filter
              id={refId("haze")}
              filterUnits="userSpaceOnUse"
              x="-80"
              y="-80"
              width="160"
              height="160"
            >
              <feGaussianBlur stdDeviation="2" />
            </filter>
            <filter
              id={refId("soft")}
              filterUnits="userSpaceOnUse"
              x="-90"
              y="-90"
              width="180"
              height="180"
            >
              <feGaussianBlur stdDeviation=".49" />
            </filter>
            {rows.map((row, i) => (
              <Fragment key={row.id}>
                <radialGradient id={refId(`cup-${i}`)} cx=".65" cy="-.1" r="1.12">
                  <stop offset="0" stopColor="var(--orb-cup-1)" stopOpacity=".46" />
                  <stop offset=".26" stopColor="var(--orb-cup-2)" stopOpacity=".32" />
                  <stop offset=".71" stopColor="var(--orb-cup-3)" stopOpacity=".41" />
                  <stop offset=".94" stopColor={row.color} stopOpacity=".16" />
                  <stop offset="1" stopColor="var(--orb-cup-4)" stopOpacity=".34" />
                </radialGradient>
                <radialGradient id={refId(`mist-${i}`)} cx=".51" cy=".65" r=".55">
                  <stop offset="0" stopColor={row.color} stopOpacity=".18" />
                  <stop offset=".72" stopColor={row.color} stopOpacity=".09" />
                  <stop offset="1" stopColor={row.color} stopOpacity="0" />
                </radialGradient>
                <linearGradient id={refId(`rim-${i}`)} x1=".28" y1="0" x2=".65" y2="1">
                  <stop offset="0" stopColor="var(--orb-rim-1)" stopOpacity=".96" />
                  <stop offset=".18" stopColor="var(--orb-rim-2)" stopOpacity=".46" />
                  <stop offset=".51" stopColor="var(--orb-rim-3)" stopOpacity=".08" />
                  <stop offset=".74" stopColor={row.color} stopOpacity=".25" />
                  <stop offset="1" stopColor="var(--orb-rim-4)" stopOpacity=".8" />
                </linearGradient>
              </Fragment>
            ))}
          </defs>
          <g
            ref={skyRef}
            className="pearl-sky"
            transform="translate(122 110) scale(1.59)"
            fill="none"
            strokeLinejoin="round"
          >
            <g className="pearl-water" fill="none">
              <circle className="pearl-limit" r="54" stroke={refUrl("ripple")} strokeWidth=".61" />
              <circle r="57.6" stroke={refUrl("drift")} strokeWidth=".57" />
              <g className="pearl-crests" fill="var(--water-crest)" opacity=".18">
                <path d={CREST_PATH} transform="rotate(12)" />
                <path d={CREST_PATH} transform="rotate(192)" />
              </g>
            </g>
            <path
              ref={hazeRef}
              className="pearl-bevel"
              filter={refUrl("haze")}
              fill="none"
              stroke="var(--water-haze-ink)"
              strokeWidth="3.2"
              strokeOpacity=".14"
              strokeLinejoin="round"
            />
            <path ref={bevelRef} className="pearl-bevel" fill={refUrl("pearl")} />
            <g className="pearl-facets">
              <path ref={sheenRef} fill={refUrl("sheen")} />
            </g>
            <g
              ref={waveRef}
              className="pearl-wave"
              fill="none"
              opacity="0"
              filter={refUrl("soft")}
              pointerEvents="none"
            >
              <circle
                ref={troughRef}
                r="0"
                stroke="var(--water-trough)"
                strokeWidth="1.7"
                opacity=".032"
              />
              <circle
                ref={refractionRef}
                r="0"
                stroke={refUrl("wave-light")}
                strokeWidth="2.45"
                opacity=".084"
              />
              <circle
                ref={frontRef}
                r="0"
                stroke={refUrl("wave-light")}
                strokeWidth=".73"
                opacity=".45"
              />
              <circle
                ref={wakeRef}
                r="0"
                stroke={refUrl("wave-light")}
                strokeWidth=".58"
                opacity=".19"
              />
            </g>
            <g className="pearl-facets">
              <path
                ref={insideEdgeRef}
                transform="scale(.958)"
                fill="none"
                stroke={refUrl("edge")}
                strokeWidth=".42"
                strokeOpacity=".19"
                strokeLinejoin="round"
              />
            </g>
            <path
              ref={silkRef}
              className="pearl-silk"
              fill="none"
              stroke={refUrl("edge")}
              strokeWidth=".88"
              strokeOpacity=".79"
              strokeLinejoin="round"
            />
            <path
              ref={glintRef}
              className="pearl-glint"
              fill="none"
              stroke="white"
              strokeWidth="1.08"
              pathLength={100}
              strokeDasharray="9 91"
              strokeLinecap="round"
              opacity="0"
            />
            {rows.map((row, i) => (
              <g
                key={row.id}
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className="pearl-node"
                data-slot="pearl-node"
                style={{ "--c": row.color } as CSSProperties}
              >
                <circle className="pearl-warm" fill={refUrl("halo")} r="13" opacity="0" />
                <circle
                  className="pearl-zero"
                  r="8.8"
                  fill="none"
                  stroke="var(--pearl-zero)"
                  strokeWidth="1.1"
                  opacity="0"
                />
                <circle className="pearl-bloom" fill={refUrl("glow")} r="7.6" opacity="0" />
                <circle
                  className="pearl-ring"
                  r="7.8"
                  stroke="var(--c-lit)"
                  strokeWidth=".88"
                  fill="var(--pearl-ring-fill)"
                  fillOpacity=".32"
                  opacity="0"
                />
                <g className="pearl-spark" opacity="0">
                  <path
                    d={RAY_SHAPE}
                    fill="var(--pearl-spark-ink)"
                    stroke="var(--pearl-spark-ink)"
                    strokeWidth=".13"
                    strokeLinejoin="round"
                  />
                  <path d={DIAMOND_SHAPE} fill="var(--c-lit)" />
                  <circle r=".65" fill="white" opacity=".88" />
                </g>
                <g className="pearl-medallion" data-slot="pearl-medallion" opacity="0">
                  <circle className="pearl-orb-base" r="10" />
                  <circle
                    r="10"
                    fill={refUrl(`cup-${i}`)}
                    stroke={refUrl(`rim-${i}`)}
                    strokeWidth=".58"
                  />
                  <circle r="10" fill={refUrl(`mist-${i}`)} />
                  <path d={GLARE_PATH} fill="var(--orb-glare)" opacity=".32" />
                  <g
                    className="pearl-sign"
                    transform="scale(.57) translate(-12 -12)"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                    fill="none"
                    // oxlint-disable-next-line react/no-danger -- static constants from paths.ts only
                    dangerouslySetInnerHTML={{ __html: pickIconInner(sphereIcon(row.icon)) }}
                  />
                </g>
              </g>
            ))}
          </g>
        </svg>
        {rows.map((row, i) => {
          const selected = row.id === picked?.id;
          return (
            <button
              key={row.id}
              ref={(el) => {
                hitRefs.current[i] = el;
              }}
              type="button"
              className="pearl-point"
              aria-pressed={selected}
              aria-label={row.title + ", " + row.active.length + " / " + total + " active days"}
              onClick={(e) => onStarClick(e, i)}
            />
          );
        })}
        {rows.map((row, i) => {
          const selected = row.id === picked?.id;
          return (
            <button
              key={row.id}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              type="button"
              className="pearl-label"
              aria-label={row.title + ", " + row.active.length}
              aria-pressed={selected}
              inert={!wide}
              aria-hidden={!wide}
              style={{ "--c": row.color } as CSSProperties}
              onClick={(e) => {
                e.stopPropagation();
                selectSphere(i, e.detail === 0, false, false);
              }}
            >
              <span>{shortTitle(row.title)}</span>
              <b>{row.active.length}</b>
            </button>
          );
        })}
      </div>
      <button
        ref={toggleRef}
        type="button"
        className="pearl-toggle"
        aria-expanded={wide}
        aria-label={
          wide
            ? picked
              ? "Show selected sphere"
              : "Expanded constellation"
            : "Expand constellation"
        }
        onClick={(e) => {
          releaseWater();
          if (wide) return;
          mapView(true, e.detail === 0, clearPick());
        }}
      >
        <svg
          width={15}
          height={15}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path ref={zoomPathRef} d={INITIAL_ZOOM_PATH} />
        </svg>
      </button>
      <div
        ref={detailRef}
        className="pearl-detail"
        inert={wide || !picked}
        onClick={() => releaseWater()}
      >
        <h2>{picked?.title}</h2>
        <div className="pearl-metric">
          <strong ref={metricValRef}>{picked?.active.length ?? 0}</strong>
          <span> / {total}</span>
          <small>active days</small>
        </div>
        <div className="pearl-days">
          {kind === "week" ? (
            <div className="pearl-week" aria-label="Active days">
              {days.map((day, i) => {
                const on = !!picked?.active.includes(day);
                return (
                  <span
                    key={day}
                    aria-label={day + (on ? ", active" : ", inactive")}
                    data-active={on || undefined}
                  >
                    {"MTWTFSS"[i]}
                    <i aria-hidden="true" />
                  </span>
                );
              })}
            </div>
          ) : (
            <button type="button" className="pearl-dates-btn" onClick={() => show("View dates")}>
              View dates <Icon name="chevronRight" size={14} stroke={1.75} />
            </button>
          )}
        </div>
        <div className="pearl-actions">
          <button type="button" onClick={() => show("Note")}>
            <Icon name="squarePen" size={15} stroke={1.75} />
            <span>{note ? "Notes" : "Note"}</span>
          </button>
          <button
            type="button"
            aria-label={rating == null ? "How did it feel?" : `How did it feel? ${rating} of 10`}
            onClick={() => show("Feeling")}
          >
            <PickIcon name="fourRays" size={14} stroke={1.75} />
            <span>{rating == null ? "Feeling" : rating + "/10"}</span>
          </button>
        </div>
      </div>
      <SheetFrame
        open={sheet.open}
        onOpenChange={(open) => {
          if (!open) show(null);
        }}
        split
      >
        {picked ? (
          <Reflection
            key={sheet.id}
            {...props}
            picked={picked}
            section={sheet.section}
            close={() => show(null)}
          />
        ) : null}
      </SheetFrame>
    </section>
  );
}

function Reflection({
  section,
  close,
  picked,
  days,
  note,
  rating,
  onRate,
  onNote,
}: Props & { picked: WheelRow; section: string; close: () => void }) {
  const save = useSheetSave();
  const [draft, setDraft] = useState(note);
  async function submit(write: () => Promise<boolean>) {
    if (await save.run(write)) close();
  }
  return (
    <>
      {section === "Note" ? (
        <FormHead
          title="Note"
          disabled={save.busy}
          onSave={() => void submit(() => onNote(draft))}
        />
      ) : (
        <SheetHead title={section} />
      )}
      <SheetBody>
        <div className="pearl-sheet">
          {save.failed && <SaveErrorStrip />}
          <p>{picked.title}</p>
          {section === "Note" ? (
            <textarea
              aria-label="Period note"
              rows={5}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          ) : section === "Feeling" ? (
            <>
              <div className="pearl-scores">
                {FEELING_STOPS.map((n) => (
                  <button
                    type="button"
                    key={n}
                    aria-pressed={n === rating}
                    disabled={save.busy}
                    onClick={() => void submit(() => onRate(n))}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p>
                {rating === null ? "Rough (0) – Great (10)" : "Tap " + rating + " again to clear"}
              </p>
            </>
          ) : (
            <div className="pearl-dates">
              {Array.from("MTWTFSS", (letter, i) => (
                <span key={i}>{letter}</span>
              ))}
              {days.map((day, i) => (
                <span
                  key={day}
                  style={{ gridColumnStart: i ? undefined : weekday(day) + 1 }}
                  data-active={picked.active.includes(day) || undefined}
                  aria-label={day + (picked.active.includes(day) ? ", active" : ", inactive")}
                >
                  {i + 1}
                </span>
              ))}
            </div>
          )}
        </div>
      </SheetBody>
    </>
  );
}
