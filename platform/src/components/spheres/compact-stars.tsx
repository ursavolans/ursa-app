// Frosted Light summary. The SVG and all hit targets share one animated coordinate system.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { PickIcon } from "~/components/icons/icon";
import { sphereIcon } from "~/components/icons/sphere-icon";
import { SheetFrame, SheetBody, FormHead, SheetHead } from "~/components/ui/sheet";
import { SaveErrorStrip } from "~/components/ui/state";
import { useSheetSave } from "~/components/ui/use-sheet-save";
import { weekday, type Day } from "~/lib/dates";
import { FEELING_STOPS } from "~/lib/sphere-feeling";
import { pearlPoints, pearlHit, type WheelRow, type PeriodKind } from "~/lib/sphere-wheel";

type Props = {
  rows: WheelRow[];
  picked: WheelRow;
  feelings: Map<string, number>;
  kind: PeriodKind;
  days: Day[];
  rating: number | null;
  total: number;
  note: string;
  onPick: (id: string) => void;
  onRate: (n: number) => Promise<boolean>;
  onNote: (s: string) => Promise<boolean>;
};
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function useTween(numbers: number[], ms: number) {
  const [frame, setFrame] = useState(numbers);
  const current = useRef(numbers);
  const key = numbers.join(",");
  useLayoutEffect(() => {
    const target = key.split(",").map(Number),
      start = current.current;
    const begin = performance.now();
    let raf = 0;
    function tick(now: number) {
      const t = reduced() ? 1 : Math.min(1, Math.max(0, (now - begin) / ms));
      current.current = target.map((n, i) => n + ((start[i] ?? n) - n) * (1 - t) ** 3);
      setFrame(current.current);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    tick(begin);
    return () => cancelAnimationFrame(raf);
  }, [key, ms]);
  return frame.length === numbers.length ? frame : numbers;
}

function Ripple({ local, color }: { local: boolean; color?: string }) {
  const [t, set] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    function tick(now: number) {
      const v = reduced() ? 1 : Math.min(1, Math.max(0, (now - start) / (local ? 1160 : 1650)));
      set(v);
      if (v < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [local]);
  if (t >= 1) return null;
  const smooth = (x: number) => {
    const a = Math.min(1, Math.max(0, x));
    return a * a * (3 - 2 * a);
  };
  const w = smooth(t / 0.27),
    r = (local ? 8 : 0) + (local ? 16 : 66) * (1 - (1 - t) ** 1.92);
  return (
    <g
      data-slot="water-wave"
      filter="url(#water-soft)"
      fill="none"
      stroke="url(#water-light)"
      opacity={smooth(t / (local ? 0.135 : 0.18)) * (1 - smooth((t - 0.27) / 0.7))}
    >
      <circle
        r={Math.max(0, r - 1.08 * w)}
        stroke="var(--water-trough)"
        strokeWidth="1.7"
        opacity=".032"
      />
      <circle r={r + 0.62 * w} stroke={color} strokeWidth="2.45" opacity=".084" />
      <circle r={r} strokeWidth=".73" opacity={local ? 0.52 : 0.43} />
      <circle r={Math.max(0, r - 4.8 * w)} strokeWidth=".58" opacity={w * (local ? 0.29 : 0.18)} />
    </g>
  );
}

export function CompactStars(props: Props) {
  const { rows, picked, feelings, kind, days, rating, total, note, onPick } = props;
  const [wide, expand] = useState(false);
  const [sheet, setSheet] = useState({ section: "Note", open: false, id: 0 });
  const opener = useRef<HTMLElement | null>(null);
  function show(section: string | null) {
    if (section) {
      setWave(null);
      opener.current = document.activeElement as HTMLElement;
      setSheet((old) => ({ section, open: true, id: old.id + 1 }));
    } else {
      setSheet((old) => ({ ...old, open: false }));
      opener.current?.focus({ preventScroll: true });
    }
  }
  const [wave, setWave] = useState<{ id: string | null; serial: number; period: string } | null>(
    null,
  );
  const serial = useRef(0);
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const period = days.join();
  useEffect(() => {
    const box = root.current?.closest('[data-slot="summary-box"]');
    if (!box) return;
    const observer = new MutationObserver(() => {
      if (box.hasAttribute("data-open")) onPick(picked.id);
      else {
        expand(false);
        setWave(null);
      }
    });
    observer.observe(box, { attributes: true, attributeFilter: ["data-open"] });
    return () => observer.disconnect();
  }, [onPick, picked.id]);

  const view = useTween([Number(wide)], wide ? 495 : 445)[0]!;
  const counts = useTween(
    rows.map((row) => row.active.length),
    425,
  );
  const points = pearlPoints(
    useTween(
      rows.map((row) => row.active.length / total),
      425,
    ),
  );
  const cx = 122 + 73 * view,
    scale = 1.59 - 0.32 * view;
  const active = counts.some((n) => n > 0);
  const shape =
    active && points.length > 1
      ? "M" + points.map((p) => p.x + "," + p.y).join("L") + (points.length > 2 ? "Z" : "")
      : "";
  const local = rows.findIndex((row) => row.id === wave?.id);
  const source = points[local];
  function ripple(id: string | null) {
    setWave(reduced() ? null : { period, id, serial: ++serial.current });
  }
  function pick(id: string) {
    onPick(id);
    ripple(id);
  }
  function hit(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const factor = 390 / rect.width;
    const x = (event.clientX - rect.left) * factor,
      y = ((event.clientY - rect.top) * 218) / rect.height;
    const target = pearlHit(
      points,
      { x: (x - cx) / scale, y: (y - 110) / scale },
      (22 * factor) / scale,
      active,
    );
    if (typeof target === "number") {
      pick(rows[target]!.id);
      return;
    }
    if (!wide && x > 244) return;
    if (target === "center") ripple(null);
    else setWave(null);
    expand(!wide);
  }
  const detail = rows.indexOf(picked);
  return (
    <section
      ref={root}
      data-slot="compact-stars"
      aria-label="Sphere balance"
      data-wide={wide || undefined}
      style={{ "--c": picked.color } as CSSProperties}
    >
      <div className="pearl-field" onClick={hit}>
        <svg viewBox="0 0 390 218" aria-hidden="true">
          <defs>
            <linearGradient id="water-pearl" x1=".18" y1="0" x2=".75" y2="1">
              <stop offset="0" stopColor="var(--water-pearl-1)" stopOpacity=".33" />
              <stop offset=".24" stopColor="var(--water-pearl-2)" stopOpacity=".28" />
              <stop offset=".49" stopColor="var(--water-pearl-3)" stopOpacity=".14" />
              <stop offset=".69" stopColor="var(--water-pearl-4)" stopOpacity=".26" />
              <stop offset="1" stopColor="var(--water-pearl-5)" stopOpacity=".18" />
            </linearGradient>
            <linearGradient id="water-edge" x1=".16" y1="0" x2=".72" y2="1">
              <stop offset="0" stopColor="var(--water-edge-1)" stopOpacity="1" />
              <stop offset=".27" stopColor="var(--water-edge-2)" stopOpacity="1" />
              <stop offset=".46" stopColor="var(--water-edge-3)" stopOpacity="1" />
              <stop offset=".68" stopColor="var(--water-edge-4)" stopOpacity="1" />
              <stop offset="1" stopColor="var(--water-edge-5)" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="water-ripple" x1=".7" y1="0" x2=".3" y2="1">
              <stop offset="0" stopColor="var(--water-ripple-1)" stopOpacity=".6" />
              <stop offset=".21" stopColor="var(--water-ripple-2)" stopOpacity=".3" />
              <stop offset=".44" stopColor="var(--water-ripple-3)" stopOpacity=".18" />
              <stop offset=".73" stopColor="var(--water-ripple-4)" stopOpacity=".36" />
              <stop offset=".9" stopColor="var(--water-ripple-5)" stopOpacity=".54" />
              <stop offset="1" stopColor="var(--water-ripple-6)" stopOpacity=".31" />
            </linearGradient>
            <linearGradient id="water-drift" x1=".15" y1=".13" x2=".85" y2=".87">
              <stop offset="0" stopColor="var(--water-drift-1)" stopOpacity="0" />
              <stop offset=".27" stopColor="var(--water-drift-2)" stopOpacity=".29" />
              <stop offset=".48" stopColor="var(--water-drift-3)" stopOpacity=".075" />
              <stop offset=".58" stopColor="var(--water-drift-4)" stopOpacity="0" />
              <stop offset=".81" stopColor="var(--water-drift-5)" stopOpacity=".29" />
              <stop offset="1" stopColor="var(--water-drift-6)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="water-light" x1=".78" y1="0" x2=".22" y2="1">
              <stop offset="0" stopColor="var(--water-light-1)" stopOpacity=".94" />
              <stop offset=".17" stopColor="var(--water-light-2)" stopOpacity=".64" />
              <stop offset=".47" stopColor="var(--water-light-3)" stopOpacity=".29" />
              <stop offset=".71" stopColor="var(--water-light-4)" stopOpacity=".52" />
              <stop offset=".94" stopColor="var(--water-light-5)" stopOpacity=".88" />
              <stop offset="1" stopColor="var(--water-light-6)" stopOpacity=".57" />
            </linearGradient>
            <filter id="water-soft">
              <feGaussianBlur stdDeviation=".49" />
            </filter>
            <filter id="water-haze">
              <feGaussianBlur stdDeviation="2" />
            </filter>
          </defs>
          <g transform={`translate(${cx} 110) scale(${scale})`} fill="none" strokeLinejoin="round">
            <circle r="54" stroke="url(#water-ripple)" strokeWidth=".61" />
            <circle r="57.6" stroke="url(#water-drift)" strokeWidth=".57" />
            {shape && (
              <>
                <path
                  d={shape}
                  stroke="var(--water-haze-ink)"
                  strokeWidth="3.2"
                  opacity=".14"
                  filter="url(#water-haze)"
                />
                <path d={shape} fill="url(#water-pearl)" />
              </>
            )}
            {wave?.period === period && (!wave.id || source) && (
              <g transform={`translate(${source?.x ?? 0} ${source?.y ?? 0})`}>
                <Ripple key={wave.serial} local={!!source} color={rows[local]?.color} />
              </g>
            )}
            {shape && (
              <>
                <path
                  d={shape}
                  transform="scale(.958)"
                  stroke="url(#water-edge)"
                  strokeWidth=".42"
                  opacity=".19"
                />
                <path d={shape} stroke="url(#water-edge)" strokeWidth=".88" opacity=".79" />
                <path
                  key={period + wide}
                  className="pearl-glint"
                  d={shape}
                  stroke="white"
                  pathLength="100"
                  strokeDasharray="9 91"
                />
              </>
            )}
          </g>
        </svg>
        {rows.map((row, i) => {
          const p = points[i]!,
            selected = row.id === picked.id,
            v = feelings.get(row.id);
          return (
            <button
              key={row.id}
              type="button"
              className="pearl-point"
              aria-pressed={selected}
              aria-label={row.title + ", " + row.active.length + " / " + total + " active days"}
              style={
                {
                  left: (cx + p.x * scale) / 3.9 + "%",
                  top: (110 + p.y * scale) / 2.18 + "%",
                  "--c": row.color,
                  "--heat": v ? 0.28 + (0.46 * v) / 10 : 0,
                  "--reach": (13 + (12 * (v ?? 0)) / 10) * 1.59 * 2 + "px",
                } as CSSProperties
              }
              onClick={(e) => {
                if (!e.detail) {
                  e.stopPropagation();
                  pick(row.id);
                }
              }}
            >
              <span data-zero={v === 0 || undefined} data-quiet={!active || undefined}>
                {selected ? (
                  <PickIcon name={sphereIcon(row.icon)} size={21} stroke={1.75} />
                ) : (
                  <svg viewBox="-8 -8 16 16" aria-hidden="true">
                    <path
                      fill="white"
                      d="M0 -7.25 C.44 -1.54 1.1 -.48 5.2 0 C1.1 .48 .44 1.54 0 7.25 C-.44 1.54 -1.1 .48 -5.2 0 C-1.1 -.48 -.44 -1.54 0 -7.25Z"
                    />
                    <path
                      fill={row.color}
                      d="M0 -3.4Q.5 -.54 2.67 0Q.5 .54 0 3.4Q-.5 .54 -2.67 0Q-.5 -.54 0 -3.4Z"
                    />
                    <circle fill="white" r=".65" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {wide &&
        rows.map((row, i) => {
          const a = (2 * Math.PI * i) / rows.length,
            x = Math.sin(a),
            y = -Math.cos(a);
          const width = Math.min(106, Math.max(42, 848 / rows.length));
          return (
            <button
              key={row.id}
              type="button"
              className="pearl-label"
              aria-label={row.title + ", " + row.active.length}
              aria-pressed={picked === row}
              style={
                {
                  "--c": row.color,
                  left: (195 + x * (132 + 25 * Math.abs(y))) / 3.9 + "%",
                  top:
                    (110 + y * (90 - 4 * Math.abs(x) + (row.active.length >= total ? 5 : 0))) /
                      2.18 +
                    "%",
                  width: width / 3.9 + "%",
                } as CSSProperties
              }
              onClick={() => {
                setWave(null);
                onPick(row.id);
                expand(false);
                toggle.current?.focus();
              }}
            >
              <span>{row.title.split(/,| и | & /)[0]}</span>
              {Math.round(counts[i]!)}
            </button>
          );
        })}
      <button
        ref={toggle}
        type="button"
        className="pearl-toggle"
        aria-expanded={wide}
        aria-label={wide ? "Show selected sphere" : "Expand constellation"}
        onClick={() => {
          setWave(null);
          expand(!wide);
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d={
              wide
                ? "M4 20l6-6m-6 0h6v6M20 4l-6 6m6 0h-6V4"
                : "M10 14l-6 6m0-6v6h6M14 10l6-6m-6 0h6v6"
            }
          />
        </svg>
      </button>
      <div key={picked.id} className="pearl-detail" inert={wide} onClick={() => setWave(null)}>
        <h2>{picked.title}</h2>
        <div>
          <strong>{Math.round(counts[detail]!)}</strong> / {total}
          <small>active days</small>
        </div>
        {kind === "week" ? (
          <div className="pearl-week">
            {days.map((day, i) => (
              <span
                key={day}
                aria-label={day + (picked.active.includes(day) ? ", active" : ", inactive")}
                data-active={picked.active.includes(day) || undefined}
              >
                {"MTWTFSS"[i]}
              </span>
            ))}
          </div>
        ) : (
          <button type="button" onClick={() => show("View dates")}>
            View dates
          </button>
        )}
        <div className="pearl-actions">
          <button type="button" onClick={() => show("Note")}>
            <PickIcon name="pen" size={15} stroke={1.7} /> {note ? "Notes" : "Note"}
          </button>
          <button type="button" onClick={() => show("Feeling")}>
            <PickIcon name="fourRays" size={14} stroke={1.7} />{" "}
            {rating == null ? "Feeling" : rating + "/10"}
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
        <Reflection key={sheet.id} {...props} section={sheet.section} close={() => show(null)} />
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
}: Props & { section: string; close: () => void }) {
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
