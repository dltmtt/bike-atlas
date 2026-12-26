import type { ReactNode } from 'react';

/** SVG classes, styled in plate.css: f = filled body, f2 = darker body, l = line, t = thin line, dash = hidden line. */

const n = (v: number) => +v.toFixed(1);

/** A rounded bar between two points, drawn as an outline plus a fill. */
export function Tube({ a, b, w, dark }: { a: [number, number]; b: [number, number]; w: number; dark?: boolean }) {
  return <Fat d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} w={w} dark={dark} />;
}

/** A thick stroke with an outline: good for bars and tubes that follow a path. */
export function Fat({ d, w, dark, cap = 'round' }: { d: string; w: number; dark?: boolean; cap?: 'round' | 'butt' }) {
  return (
    <>
      <path className="o" d={d} strokeWidth={w + 3} strokeLinecap={cap} strokeLinejoin="round" />
      <path className={dark ? 'c2' : 'c'} d={d} strokeWidth={w} strokeLinecap={cap} strokeLinejoin="round" />
    </>
  );
}

/** sx squashes a circle horizontally, which makes a wheel look turned in exploded views. */
export function Ring({
  cx,
  cy,
  r,
  sx = 1,
  cls = 'l',
  dash,
}: {
  cx: number;
  cy: number;
  r: number;
  sx?: number;
  cls?: string;
  dash?: string;
}) {
  return <ellipse className={cls} cx={cx} cy={cy} rx={n(r * sx)} ry={r} strokeDasharray={dash} />;
}

/** A filled band between two radii. */
export function Band({
  cx,
  cy,
  r1,
  r2,
  sx = 1,
  dark,
}: {
  cx: number;
  cy: number;
  r1: number;
  r2: number;
  sx?: number;
  dark?: boolean;
}) {
  const e = (r: number, sweep: 0 | 1) => {
    const rx = n(r * sx);
    return `M${n(cx - rx)} ${cy}A${rx} ${r} 0 1 ${sweep} ${n(cx + rx)} ${cy}A${rx} ${r} 0 1 ${sweep} ${n(cx - rx)} ${cy}Z`;
  };
  return <path className={dark ? 'f2' : 'f'} d={e(r2, 1) + e(r1, 0)} fillRule="evenodd" />;
}

export function Tire({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  return <Band cx={cx} cy={cy} r1={316} r2={340} sx={sx} dark />;
}

export function InnerTube({ cx, cy, sx = 1, hidden }: { cx: number; cy: number; sx?: number; hidden?: boolean }) {
  return hidden ? (
    <Ring cx={cx} cy={cy} r={325} sx={sx} cls="dash" />
  ) : (
    <Band cx={cx} cy={cy} r1={314} r2={332} sx={sx} />
  );
}

export function Rim({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  return <Band cx={cx} cy={cy} r1={290} r2={316} sx={sx} />;
}

export function Spokes({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  const d: string[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const b = a + (i % 2 ? 0.95 : -0.95);
    d.push(
      `M${n(cx + Math.cos(a) * 25 * sx)} ${n(cy + Math.sin(a) * 25)}L${n(cx + Math.cos(b) * 290 * sx)} ${n(cy + Math.sin(b) * 290)}`,
    );
  }
  return <path className="t" d={d.join('')} />;
}

export function Hub({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  return (
    <>
      <Ring cx={cx} cy={cy} r={30} sx={sx} cls="f" />
      <Ring cx={cx} cy={cy} r={11} sx={sx} cls="f2" />
    </>
  );
}

/** A hub seen from the front, which shows its barrel, flanges and axle. */
export function HubSide({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <rect className="f2" x={cx - 100} y={cy - 7} width={200} height={14} />
      <rect className="f" x={cx - 64} y={cy - 22} width={128} height={44} rx={6} />
      <Ring cx={cx - 64} cy={cy} r={50} sx={0.26} cls="f" />
      <Ring cx={cx + 64} cy={cy} r={50} sx={0.26} cls="f" />
    </>
  );
}

export function Rotor({ cx, cy, r, sx = 1 }: { cx: number; cy: number; r: number; sx?: number }) {
  const slots: string[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    slots.push(
      `M${n(cx + Math.cos(a) * r * 0.42 * sx)} ${n(cy + Math.sin(a) * r * 0.42)}L${n(cx + Math.cos(a + 0.55) * r * 0.82 * sx)} ${n(cy + Math.sin(a + 0.55) * r * 0.82)}`,
    );
  }
  return (
    <>
      <Band cx={cx} cy={cy} r1={r * 0.8} r2={r} sx={sx} dark />
      <path className="l" d={slots.join('')} />
      <Ring cx={cx} cy={cy} r={r * 0.42} sx={sx} cls="f" />
    </>
  );
}

export function Caliper({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect className="f" x={-34} y={-20} width={68} height={40} rx={8} />
      <path className="t" d="M-20 -20V20M20 -20V20" />
    </g>
  );
}

export function Pads({ x, y, rotate = 0, hidden }: { x: number; y: number; rotate?: number; hidden?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect className={hidden ? 'dash' : 'f2'} x={-24} y={-10} width={48} height={20} rx={4} />
    </g>
  );
}

export function Cassette({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <Ring cx={cx} cy={cy} r={60} cls="f2" dash="7 3" />
      {[50, 41, 33, 25].map((r) => (
        <Ring key={r} cx={cx} cy={cy} r={r} cls="l" dash="6 3" />
      ))}
      <Ring cx={cx} cy={cy} r={14} cls="f" />
    </>
  );
}

export function Chainrings({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Band cx={0} cy={0} r1={86} r2={101} dark />
      <Ring cx={0} cy={0} r={101} cls="teeth" dash="9 4" />
      <Band cx={0} cy={0} r1={56} r2={69} />
      <Ring cx={0} cy={0} r={69} cls="teeth" dash="7 4" />
    </g>
  );
}

export function CrankArm({
  x = 0,
  y = 0,
  angle = 30,
  length = 172,
}: {
  x?: number;
  y?: number;
  angle?: number;
  length?: number;
}) {
  const a = (angle * Math.PI) / 180;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className="f"
        d={[0, 1, 2, 3]
          .map((i) => {
            const s = a + Math.PI / 4 + (i * Math.PI) / 2;
            return `M0 0L${n(Math.cos(s) * 92)} ${n(Math.sin(s) * 92)}`;
          })
          .join('')}
      />
      <Fat
        d={[0, 1, 2, 3]
          .map((i) => {
            const s = a + Math.PI / 4 + (i * Math.PI) / 2;
            return `M0 0L${n(Math.cos(s) * 90)} ${n(Math.sin(s) * 90)}`;
          })
          .join('')}
        w={11}
        dark
      />
      <Tube a={[0, 0]} b={[n(Math.cos(a) * length), n(Math.sin(a) * length)]} w={26} />
      <Ring cx={0} cy={0} r={22} cls="f" />
      <Ring cx={0} cy={0} r={8} cls="f2" />
    </g>
  );
}

export function Pedal({ x, y }: { x: number; y: number }) {
  return <rect className="f2" x={x - 46} y={y - 9} width={92} height={18} rx={6} />;
}

export function BottomBracket({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Ring cx={0} cy={0} r={34} cls="f" />
      <Ring cx={0} cy={0} r={16} cls="f2" />
    </g>
  );
}

export const frameTubes: ReactNode = (
  <>
    <Tube a={[-404, -70]} b={[-145, -490]} w={13} />
    <Tube a={[-404, -70]} b={[-6, -2]} w={17} />
    <Tube a={[0, 0]} b={[-152, -516]} w={31} />
    <Tube a={[-150, -492]} b={[391, -541]} w={31} />
    <Tube a={[0, 0]} b={[420, -452]} w={43} />
    <Tube a={[385, -565]} b={[430, -422]} w={45} />
    <Ring cx={0} cy={0} r={28} cls="f" />
    <Ring cx={-404} cy={-70} r={20} cls="f" />
  </>
);

export const forkShape: ReactNode = (
  <>
    <path
      className="f"
      d="M410 -416 L456 -425 C470 -340 524 -205 595 -78 A17 17 0 0 1 566 -62 C500 -175 430 -310 410 -416Z"
    />
    <Ring cx={581} cy={-70} r={10} cls="f2" />
  </>
);

export const headsetShape = (upper = 0, lower = 0): ReactNode => (
  <>
    <g transform={`translate(${upper * -0.3} ${upper * -0.95})`}>
      <path className="f2" d="M361 -559 L407 -573 L412 -557 L366 -543Z" />
      <path className="f" d="M356 -585 L398 -598 L407 -573 L361 -559Z" />
    </g>
    <g transform={`translate(${lower * 0.3} ${lower * 0.95})`}>
      <path className="f2" d="M405 -417 L451 -431 L456 -415 L410 -401Z" />
    </g>
  </>
);

export function SeatpostShape({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Tube a={[-152, -516]} b={[-196, -668]} w={24} />
    </g>
  );
}

export function SaddleShape({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="l" d="M-305 -697 C-270 -672 -150 -670 -118 -689" />
      <path className="f2" d="M-210 -684 L-180 -684 L-182 -668 L-208 -668Z" />
      <path
        className="f"
        d="M-372 -716 C-345 -738 -260 -726 -180 -709 C-150 -702 -115 -700 -92 -696 C-82 -693 -82 -684 -94 -682 C-140 -676 -190 -684 -250 -689 C-300 -693 -352 -692 -370 -703 C-375 -707 -375 -712 -372 -716Z"
      />
    </g>
  );
}

export const stemShape: ReactNode = (
  <>
    <Tube a={[378, -606]} b={[470, -618]} w={30} />
    <Ring cx={378} cy={-606} r={22} cls="f" />
    <Ring cx={470} cy={-618} r={22} cls="f" />
  </>
);

const barPath = 'M470 -618 L535 -627 C598 -636 614 -585 596 -545 C584 -518 556 -504 505 -505';
const tapePath = 'M522 -625 L535 -627 C598 -636 614 -585 596 -545 C584 -518 556 -504 505 -505';

export const barShape: ReactNode = <Fat d={barPath} w={20} />;
export const tapeShape: ReactNode = (
  <>
    <Fat d={tapePath} w={25} dark cap="butt" />
    <path className="wrap" d={tapePath} strokeWidth={25} strokeDasharray="2.5 13" fill="none" />
  </>
);
export const leverShape: ReactNode = (
  <>
    <path
      className="f"
      d="M562 -624 C575 -650 610 -678 640 -676 C650 -675 648 -660 642 -650 C632 -628 625 -604 612 -592 L580 -602 Z"
    />
    <path
      className="f2"
      d="M628 -636 C640 -636 644 -628 640 -612 C632 -570 620 -525 606 -497 C603 -490 592 -491 594 -500 C603 -535 612 -580 616 -622 C617 -632 620 -636 628 -636Z"
    />
  </>
);

export const chainPath =
  'M0 -101L-404 -108.4A38.4 38.4 0 0 0 -404 -31.6L-381 -4A15 15 0 0 1 -376 8L-383 70A15 15 0 0 0 -366 88L0 101A101 101 0 0 0 0 -101Z';

export function ChainShape({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="o" d={chainPath} strokeWidth={10} strokeLinejoin="round" />
      <path className="links" d={chainPath} strokeWidth={6} strokeDasharray="9 4" />
    </g>
  );
}

export function FrontDerailleur({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="f2" d="M-56 -124 L-22 -134 L-16 -112 L-50 -102Z" />
      <path className="f" d="M-40 -122 L-18 -160 L50 -130 L66 -112 L-8 -118 Z" />
    </g>
  );
}

export function RearDerailleur({ x = 0, y = 0, pulleys = true }: { x?: number; y?: number; pulleys?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="f" d="M-418 -36 L-392 -40 L-372 -8 L-396 10 Z" />
      <path className="f2" d="M-402 -6 L-380 -14 L-350 76 L-372 90 Z" />
      {pulleys && (
        <>
          <Ring cx={-391} cy={5} r={15} cls="f" dash="4 2" />
          <Ring cx={-368} cy={74} r={15} cls="f" dash="4 2" />
          <Ring cx={-391} cy={5} r={5} cls="f2" />
          <Ring cx={-368} cy={74} r={5} cls="f2" />
        </>
      )}
    </g>
  );
}

export function Hanger({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="f2" d="M-422 -78 L-392 -82 L-396 -34 C-400 -24 -414 -24 -418 -34 Z" />
      <Ring cx={-407} cy={-36} r={5} cls="f" />
    </g>
  );
}

export const shiftCableVisible: ReactNode = (
  <>
    <path className="l heavy" d="M590 -604 C625 -535 500 -555 424 -470" />
    <path className="dash" d="M424 -470 L40 -45 L-380 -55" />
    <path className="l heavy" d="M-360 -52 C-330 -30 -340 -14 -372 -10" />
  </>
);

export const brakeLineVisible: ReactNode = (
  <>
    <path className="l heavy" d="M585 -596 C590 -500 490 -500 480 -370 C478 -290 505 -205 520 -135" />
    <path className="dash" d="M408 -458 L30 -30 L-330 -100" />
    <path className="l heavy" d="M580 -592 C570 -520 460 -530 408 -458" />
  </>
);

/** An arc of a circle between two angles in degrees, where 0 points right and -90 points up. */
export function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const point = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`;
  };
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M${point(from)}A${r} ${r} 0 ${large} ${to > from ? 1 : 0} ${point(to)}`;
}

export function KnobbyTire({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  return (
    <>
      <Band cx={cx} cy={cy} r1={316} r2={352} sx={sx} dark />
      <Ring cx={cx} cy={cy} r={352} sx={sx} cls="knobs" dash="10 9" />
    </>
  );
}

/** A flat handlebar seen from the side: mostly end-on, with a slight rise and sweep. */
export function FlatBar({ from, to }: { from: [number, number]; to: [number, number] }) {
  const mx = (from[0] + to[0]) / 2;
  return <Fat d={`M${from[0]} ${from[1]}C${mx + 10} ${from[1] - 10} ${mx} ${to[1]} ${to[0]} ${to[1]}`} w={18} />;
}

const VALVE_ANGLE = -0.35;

/** The air valve on its own, drawn over the rim at the same spot as the tube's. */
export function ValveStem({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  const at = (r: number) => `${n(cx + Math.sin(VALVE_ANGLE) * r * sx)} ${n(cy - Math.cos(VALVE_ANGLE) * r)}`;
  return <Fat d={`M${at(314)}L${at(266)}`} w={6} dark />;
}

export function RimTape({ cx, cy, sx = 1, hidden }: { cx: number; cy: number; sx?: number; hidden?: boolean }) {
  return hidden ? (
    <Ring cx={cx} cy={cy} r={303} sx={sx} cls="dash" />
  ) : (
    <Band cx={cx} cy={cy} r1={296} r2={310} sx={sx} />
  );
}

/** The small nuts at the rim end of each spoke, placed to match Spokes. */
export function Nipples({ cx, cy, sx = 1 }: { cx: number; cy: number; sx?: number }) {
  return (
    <>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        const b = a + (i % 2 ? 0.95 : -0.95);
        return (
          <circle key={i} className="f2" cx={n(cx + Math.cos(b) * 285 * sx)} cy={n(cy + Math.sin(b) * 285)} r={5} />
        );
      })}
    </>
  );
}

export function ThruAxle({ cx, cy }: { cx: number; cy: number }) {
  return (
    <>
      <Fat d={`M${cx} ${cy}L${cx + 24} ${cy + 26}`} w={7} dark />
      <Ring cx={cx} cy={cy} r={9} cls="f2" />
    </>
  );
}

export function JockeyWheels({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Ring cx={-391} cy={5} r={15} cls="f" dash="4 2" />
      <Ring cx={-368} cy={74} r={15} cls="f" dash="4 2" />
      <Ring cx={-391} cy={5} r={5} cls="f2" />
      <Ring cx={-368} cy={74} r={5} cls="f2" />
    </g>
  );
}

export function BarrelAdjuster({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Fat d="M-372 -42L-360 -20" w={11} dark />
    </g>
  );
}

export function BottleCage({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect className="f2" x={-76} y={-25} width={150} height={50} rx={14} />
      <rect className="f" x={74} y={-13} width={22} height={26} rx={4} />
      <path className="l" d="M-50 -29V29M44 -29V29M-50 29H44" />
    </g>
  );
}

/** A front light on a short bracket, with the lens on the right. */
export function FrontLight({ x, y, from }: { x: number; y: number; from: [number, number] }) {
  return (
    <>
      <path className="l heavy" d={`M${from[0]} ${from[1]}L${x} ${y}`} />
      <circle className="f" cx={x} cy={y} r={22} />
      <path className="l" d={`M${x + 10} ${y - 20}V${y + 20}`} />
    </>
  );
}

export function Bell({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect className="f2" x={x - 6} y={y + 10} width={12} height={12} />
      <Ring cx={x} cy={y} r={15} cls="f" />
    </>
  );
}
