// Time in the day summary: the total with a bar of light (Frosted Light) or in the engraved dial
// (Celestial Atlas), then one list of rows. The rows are spheres; a tap on the total replaces them with
// the tasks and timed habits of the day, another tap returns them. A stage reached that day has its own last row.
// In the header of a large screen the rows, spheres and tasks together, open in a small window from the total
// (DayTimesMenu, #859). CSS shows one of the two instruments. Arcs and folding: lib/day-summary.ts; styles: day-summary.css.
import { Popover } from "radix-ui";
import { type CSSProperties, type ReactNode, useId, useState } from "react";
import { Icon } from "~/components/icons/icon";
import { type DialPart, dialArcs, dialLegend } from "~/lib/day-summary";
import type { DayDuration } from "~/lib/today-board";
import { fmtHours } from "~/lib/format";

const C = 90; // Centre of the 180 × 180 view box
const R = 65; // Radius of the time arcs

export type StageRow = { id: string; title: string; project: string };

const tint = (color: string) => ({ "--c": color }) as CSSProperties;

/** SVG arc along the dial ring from `from` to `to` degrees, clockwise from the top. */
function arcPath(from: number, to: number): string {
  const pt = (deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
  };
  return `M${pt(from)}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${pt(to)}`;
}

/** The total answers a tap only when there are durations to show. */
function Total({
  slot,
  open,
  onTap,
  label,
  children,
}: {
  slot: string;
  open: boolean;
  onTap: (() => void) | null;
  label?: string;
  children: ReactNode;
}) {
  if (!onTap) return <div data-slot={slot}>{children}</div>;
  return (
    <button type="button" data-slot={slot} aria-label={label} aria-expanded={open} onClick={onTap}>
      {children}
    </button>
  );
}

type DayTimesProps = {
  parts: DialPart[];
  totalMinutes: number;
  durations: DayDuration[];
  /** How long two or more tasks were timed together (#618) */
  parallelMinutes: number;
  stages: StageRow[];
};

export function DayTimes({
  parts,
  totalMinutes,
  durations,
  parallelMinutes,
  stages,
}: DayTimesProps) {
  const [byItem, setByItem] = useState(false);
  const arcs = dialArcs(parts);
  const total = fmtHours(totalMinutes);
  const tap = durations.length ? () => setByItem((v) => !v) : null;

  return (
    <>
      <Total slot="sum-dial" open={byItem} onTap={tap} label={`${total} tracked`}>
        <Dial arcs={arcs} total={total} />
      </Total>
      <div data-slot="sum-main">
        <Total slot="sum-total" open={byItem} onTap={tap}>
          <b data-empty={totalMinutes ? undefined : ""}>{total}</b> tracked
        </Total>
        <Light arcs={arcs} />
        {durations.length || arcs.length || stages.length ? (
          <ul data-slot="sum-rows">
            {byItem ? (
              <Durations durations={durations} parallelMinutes={parallelMinutes} />
            ) : (
              <Spheres parts={parts} />
            )}
            <Stages stages={stages} />
          </ul>
        ) : null}
      </div>
    </>
  );
}

/** The header of a large screen has one line for the time: its rows open from the total. */
export function DayTimesMenu({
  parts,
  totalMinutes,
  durations,
  parallelMinutes,
  stages,
}: DayTimesProps) {
  const face = (
    <>
      <b data-empty={totalMinutes ? undefined : ""}>{fmtHours(totalMinutes)}</b> tracked
    </>
  );
  return (
    <div data-slot="sum-main">
      {parts.length || durations.length || stages.length ? (
        <Popover.Root>
          <Popover.Trigger data-slot="sum-total">
            {face}
            <Icon name="chevronDown" size={16} stroke={1.6} />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              aria-label="Time of the day"
              align="end"
              sideOffset={12}
              collisionPadding={24}
              data-slot="menu"
              className="z-10 animate-menu-in rounded-menu px-sp-7 pb-sp-5 outline-none"
            >
              <div data-slot="sum-pop">
                {parts.length ? (
                  <>
                    <h3>Time by sphere</h3>
                    <ul data-slot="sum-rows">
                      <Spheres parts={parts} />
                    </ul>
                  </>
                ) : null}
                {durations.length ? (
                  <>
                    <h3>
                      {durations.some((d) => d.kind === "habit") ? "Tasks and habits" : "Tasks"}
                    </h3>
                    <ul data-slot="sum-rows">
                      <Durations durations={durations} parallelMinutes={parallelMinutes} />
                    </ul>
                  </>
                ) : null}
                {stages.length ? (
                  <ul data-slot="sum-rows">
                    <Stages stages={stages} />
                  </ul>
                ) : null}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      ) : (
        <div data-slot="sum-total">{face}</div>
      )}
      <Light arcs={dialArcs(parts)} />
    </div>
  );
}

/** Frosted Light: the spheres of the day as one bar. */
function Light({ arcs }: { arcs: ReturnType<typeof dialArcs> }) {
  return (
    <div data-slot="sum-light" aria-hidden="true">
      {arcs.length ? (
        arcs.map((p) => <i key={p.id} style={{ ...tint(p.color), flexGrow: p.minutes }} />)
      ) : (
        <i data-empty="" />
      )}
    </div>
  );
}

function Durations({
  durations,
  parallelMinutes,
}: Pick<DayTimesProps, "durations" | "parallelMinutes">) {
  return (
    <>
      {durations.map((t) => (
        <li key={t.kind + ":" + t.id} data-slot="sum-task">
          <span>{t.title}</span>
          <b>{fmtHours(t.minutes)}</b>
        </li>
      ))}
      {parallelMinutes > 0 ? (
        <li data-slot="sum-parallel">{fmtHours(parallelMinutes)} in parallel</li>
      ) : null}
    </>
  );
}

function Stages({ stages }: { stages: StageRow[] }) {
  return stages.map((s) => (
    <li key={s.id} data-slot="sum-stage">
      <span>{s.title} finished</span>
      {s.project ? <b>{s.project}</b> : null}
    </li>
  ));
}

/** Spheres of the day: up to three rows, or the two largest and "N more spheres" that unfolds. */
function Spheres({ parts }: { parts: DialPart[] }) {
  const [more, setMore] = useState(false);
  const { rows, rest } = dialLegend(parts);
  const shown = rest && more ? [...rows, ...rest.parts] : rows;

  return (
    <>
      {shown.map((p) => (
        <li key={p.id} data-slot="sphere-time" style={tint(p.color)}>
          <i aria-hidden="true" />
          <span>{p.label}</span>
          <b>{fmtHours(p.minutes)}</b>
        </li>
      ))}
      {rest ? (
        <li data-slot="sum-more">
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)}>
            {more ? null : (
              <em aria-hidden="true">
                {rest.parts.map((p) => (
                  <i key={p.id} style={tint(p.color)} />
                ))}
              </em>
            )}
            <span>
              {more ? "Show fewer" : `${rest.count} more spheres`}
              <Icon name={more ? "chevronUp" : "chevronDown"} size={13} stroke={1.8} />
            </span>
            {more ? null : <b>{fmtHours(rest.minutes)}</b>}
          </button>
        </li>
      ) : null}
    </>
  );
}

/** Celestial Atlas: engraved ring with an arc per sphere and the total in the centre. */
function Dial({ arcs, total }: { arcs: ReturnType<typeof dialArcs>; total: string }) {
  const id = useId();
  const empty = arcs.length ? undefined : "";
  return (
    <svg
      data-slot="dial"
      data-empty={empty}
      viewBox="0 0 180 180"
      role="img"
      aria-label={`${total} tracked`}
    >
      <defs>
        <linearGradient id={`${id}metal`} x2="0" y2="1">
          <stop data-dial-stop="metal-1" offset="0" />
          <stop data-dial-stop="metal-2" offset="0.48" />
          <stop data-dial-stop="metal-3" offset="1" />
        </linearGradient>
        <linearGradient id={`${id}depth`} x2="0" y2="1">
          <stop data-dial-stop="depth-1" offset="0" />
          <stop data-dial-stop="depth-2" offset="1" />
        </linearGradient>
      </defs>
      <g data-ring="case">
        <circle data-ring="lip" cx={C} cy={C + 1} r="86" />
        <circle data-ring="face" cx={C} cy={C} r="85" fill={`url(#${id}depth)`} />
        <circle data-ring="rim" cx={C} cy={C} r="82" stroke={`url(#${id}metal)`} />
      </g>
      <circle data-ring="ticks" cx={C} cy={C} r="75" />
      <circle data-ring="inner" cx={C} cy={C} r="56" />
      {arcs.length ? null : <circle data-ring="track" cx={C} cy={C} r={R} />}
      {arcs.map((a) => (
        <path key={a.id} data-ring="arc" d={arcPath(a.from, a.to)} stroke={a.color} />
      ))}
      {arcs.length ? <circle data-ring="start" cx={C + 3} cy={C - R} r="2.4" /> : null}
      <text data-ring="total" x={C} y="89" fontSize={total.length >= 10 ? 18 : 21}>
        {total}
      </text>
      <text data-ring="word" x={C} y="110" fontSize="14">
        tracked
      </text>
    </svg>
  );
}
