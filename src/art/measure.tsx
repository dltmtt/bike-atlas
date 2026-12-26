import type { ReactNode } from 'react';
import type { Locale } from '../i18n/locales';
import { Band, Fat, Hanger, Ring } from './shapes';

const fmt = (s: string, lang: Locale) => (lang === 'en' ? s : s.replace(/(\d)\.(\d)/g, '$1,$2'));

/** Drawings of what to measure or read, on the tools' 400 x 260 canvas. Accent lines mark the measurement. */
const VIEW_BOX = '0 0 400 260';

/** A dimension line with end ticks, labeled with the usual value. */
function Dim({
  x1,
  y1,
  x2,
  y2,
  label,
  lx,
  ly,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  lx: number;
  ly: number;
}) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const tx = Math.cos(a) * 8;
  const ty = Math.sin(a) * 8;
  return (
    <>
      <path
        className="arrow"
        d={`M${x1} ${y1}L${x2} ${y2}M${x1 - tx} ${y1 - ty}L${x1 + tx} ${y1 + ty}M${x2 - tx} ${y2 - ty}L${x2 + tx} ${y2 + ty}`}
      />
      <text className="tool-text measure-text" x={lx} y={ly} textAnchor="middle">
        {label}
      </text>
    </>
  );
}

const Stamp = ({ x, y, children, rotate = 0 }: { x: number; y: number; children: string; rotate?: number }) => (
  <text
    className="tool-text measure-text"
    x={x}
    y={y}
    textAnchor="middle"
    transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
  >
    {children}
  </text>
);

export const measureArt: Record<string, ReactNode> = {
  'tire-sidewall': (
    <>
      <Band cx={200} cy={560} r1={440} r2={520} dark />
      <Band cx={200} cy={560} r1={410} r2={440} />
      <text className="tool-text tire-text" x={200} y={90} textAnchor="middle">
        700 x 28c
      </text>
      <text className="tool-text tire-text" x={200} y={116} textAnchor="middle">
        28-622
      </text>
      <path className="arrow" d="M200 16V48" />
      <path className="arrow-head" d="M0 0L-13 -7L-13 7Z" transform="translate(200 58) rotate(90)" />
    </>
  ),
  'valve-length': (
    <>
      <Band cx={200} cy={-80} r1={290} r2={330} />
      <Fat d="M200 240V128" w={20} />
      <rect className="f2" x={188} y={118} width={24} height={20} rx={3} />
      <rect className="f2" x={176} y={190} width={48} height={18} rx={3} />
      <Dim x1={268} y1={118} x2={268} y2={244} label="60 mm" lx={334} ly={186} />
    </>
  ),
  'rotor-diameter': (
    <>
      <Ring cx={170} cy={130} r={104} cls="f2" />
      <Ring cx={170} cy={130} r={84} cls="cut" />
      <Ring cx={170} cy={130} r={40} cls="f" />
      <Ring cx={170} cy={130} r={12} cls="f2" />
      <Dim x1={66} y1={246} x2={274} y2={246} label="160 mm" lx={336} ly={252} />
    </>
  ),
  'chain-speeds': (
    <>
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          key={i}
          className="f2"
          x={40 + i * 24}
          y={130 - (110 - i * 8)}
          width={10}
          height={(110 - i * 8) * 2}
          rx={2}
        />
      ))}
      <Stamp x={158} y={248}>
        1, 2, 3 ... 11
      </Stamp>
      <Stamp x={340} y={60}>
        11 x
      </Stamp>
    </>
  ),
  'cassette-teeth': (
    <>
      <Ring cx={130} cy={130} r={104} cls="f2" dash="10 4" />
      <Ring cx={130} cy={130} r={36} cls="cut" dash="10 4" />
      <Ring cx={130} cy={130} r={14} cls="f" />
      <path className="arrow" d="M166 130H262" />
      <path className="arrow" d="M208 66L278 38" />
      <Stamp x={312} y={136}>
        11T
      </Stamp>
      <Stamp x={318} y={36}>
        32T
      </Stamp>
      <Stamp x={312} y={220}>
        11-32
      </Stamp>
    </>
  ),
  'crank-length': (
    <>
      <Fat d="M70 130L330 130" w={44} />
      <Ring cx={70} cy={130} r={40} cls="f" />
      <Ring cx={330} cy={130} r={14} cls="f2" />
      <Ring cx={70} cy={130} r={14} cls="f2" />
      <Stamp x={200} y={136}>
        172.5
      </Stamp>
      <Dim x1={70} y1={206} x2={330} y2={206} label="172.5 mm" lx={200} ly={240} />
    </>
  ),
  'chainring-bcd': (
    <>
      <Ring cx={150} cy={130} r={112} cls="f2" dash="9 4" />
      <Ring cx={150} cy={130} r={40} cls="cut" />
      {[45, 135, 225, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return <circle key={a} className="f" cx={150 + Math.cos(r) * 62} cy={130 + Math.sin(r) * 62} r={9} />;
      })}
      <Ring cx={150} cy={130} r={62} cls="t" />
      <Dim x1={106} y1={86} x2={194} y2={174} label="BCD" lx={150} ly={122} />
      <Stamp x={334} y={60}>
        110 BCD
      </Stamp>
      <Stamp x={334} y={90}>
        4 x
      </Stamp>
      <Stamp x={334} y={200}>
        50T
      </Stamp>
    </>
  ),
  'seatpost-diameter': (
    <>
      <rect className="f" x={150} y={20} width={90} height={220} />
      <path className="arrow" d="M150 196H240" strokeDasharray="6 5" />
      <Stamp x={195} y={80}>
        27.2
      </Stamp>
      <Stamp x={310} y={200}>
        min
      </Stamp>
      <Dim x1={150} y1={246} x2={240} y2={246} label="27.2 mm" lx={320} ly={252} />
    </>
  ),
  'saddle-rails': (
    <>
      <Ring cx={120} cy={120} r={44} cls="f" />
      <Dim x1={76} y1={194} x2={164} y2={194} label="7 mm" lx={120} ly={226} />
      <ellipse className="f2" cx={280} cy={120} rx={40} ry={52} />
      <Dim x1={240} y1={194} x2={320} y2={194} label="7 x 9 mm" lx={280} ly={226} />
    </>
  ),
  'stem-length': (
    <>
      <Fat d="M100 130H300" w={48} />
      <Ring cx={100} cy={130} r={44} cls="f" />
      <Ring cx={300} cy={130} r={44} cls="f" />
      <Ring cx={100} cy={130} r={24} cls="cut" />
      <Ring cx={300} cy={130} r={26} cls="cut" />
      <Dim x1={100} y1={210} x2={300} y2={210} label="100 mm" lx={200} ly={242} />
      <Stamp x={100} y={62}>
        28.6
      </Stamp>
      <Stamp x={300} y={62}>
        31.8
      </Stamp>
    </>
  ),
  'bar-width': (
    <>
      <Fat
        d="M60 190C40 170 40 130 70 116C80 110 90 108 110 108H290C310 108 320 110 330 116C360 130 360 170 340 190"
        w={18}
      />
      <rect className="f2" x={170} y={88} width={60} height={40} rx={4} />
      <Dim x1={50} y1={48} x2={350} y2={48} label="40-44 cm" lx={200} ly={36} />
      <Stamp x={200} y={170}>
        31.8
      </Stamp>
    </>
  ),
  'bb-shell': (
    <>
      <rect className="f" x={120} y={60} width={160} height={120} rx={4} />
      <rect className="f2" x={76} y={72} width={44} height={96} rx={3} />
      <rect className="f2" x={280} y={72} width={44} height={96} rx={3} />
      <Dim x1={120} y1={214} x2={280} y2={214} label="68 mm" lx={200} ly={246} />
      <Stamp x={200} y={125}>
        BSA
      </Stamp>
    </>
  ),
  'hub-spacing': (
    <>
      <rect className="f2" x={50} y={120} width={300} height={20} />
      <rect className="f" x={110} y={100} width={180} height={60} rx={8} />
      <Ring cx={110} cy={130} r={66} sx={0.22} cls="f" />
      <Ring cx={290} cy={130} r={66} sx={0.22} cls="f" />
      <Dim x1={50} y1={224} x2={350} y2={224} label="100 / 130 / 142 mm" lx={200} ly={254} />
      <path className="t" d="M50 140V220M350 140V220" strokeDasharray="3 4" />
    </>
  ),
  'hanger-compare': (
    <>
      <g transform="translate(1118 248) scale(2.6)">
        <Hanger />
      </g>
      <g transform="translate(1368 248) scale(2.6)">
        <path className="dash" d="M-422 -78L-392 -82L-396 -34C-400 -24 -414 -24 -418 -34Z" />
      </g>
      <Stamp x={200} y={136}>
        =
      </Stamp>
    </>
  ),
  'pad-shape': (
    <>
      <path className="f2" d="M60 70Q60 44 90 44H140Q170 44 170 70V150Q170 196 115 206Q60 196 60 150Z" />
      <circle className="cut" cx={115} cy={72} r={12} />
      <path className="dash" d="M230 70Q230 44 260 44H310Q340 44 340 70V150Q340 196 285 206Q230 196 230 150Z" />
      <circle className="t" cx={285} cy={72} r={12} />
      <Stamp x={200} y={130}>
        =
      </Stamp>
    </>
  ),
  'pedal-thread': (
    <>
      <rect className="f2" x={30} y={92} width={150} height={76} rx={8} />
      <Fat d="M180 130H260" w={30} />
      <Fat d="M260 130H360" w={26} dark cap="butt" />
      <path className="t" d="M272 117V143M286 117V143M300 117V143M314 117V143M328 117V143M342 117V143" />
      <Stamp x={310} y={88}>
        9/16"
      </Stamp>
      <Stamp x={310} y={200}>
        1/2"
      </Stamp>
    </>
  ),
  'shock-eye': (
    <>
      <Fat d="M70 130H190" w={20} />
      <Fat d="M170 130H330" w={60} dark />
      <Ring cx={70} cy={130} r={26} cls="f" />
      <Ring cx={330} cy={130} r={26} cls="f" />
      <Ring cx={70} cy={130} r={10} cls="cut" />
      <Ring cx={330} cy={130} r={10} cls="cut" />
      <Dim x1={96} y1={82} x2={168} y2={82} label="55 mm" lx={132} ly={56} />
      <Dim x1={70} y1={206} x2={330} y2={206} label="210 mm" lx={200} ly={240} />
    </>
  ),
  'steerer-size': (
    <>
      <Fat d="M200 18V150" w={46} />
      <path className="f" d="M116 150H284L270 186H130Z" />
      <Fat d="M146 186L120 252" w={26} />
      <Fat d="M254 186L280 252" w={26} />
      <Dim x1={177} y1={32} x2={223} y2={32} label="" lx={200} ly={20} />
      <Stamp x={300} y={48}>
        1 1/8"
      </Stamp>
      <Stamp x={300} y={76}>
        28.6 mm
      </Stamp>
      <Dim x1={70} y1={20} x2={70} y2={148} label="" lx={60} ly={84} />
      <Stamp x={70} y={180}>
        mm
      </Stamp>
    </>
  ),
  'spoke-length': (
    <>
      <path className="l heavy" d="M48 54L352 54" />
      <path className="l heavy" d="M48 54L36 78" />
      <rect className="f2" x={340} y={42} width={40} height={24} rx={3} />
      <Dim x1={40} y1={120} x2={352} y2={120} label="262 mm" lx={196} ly={160} />
      <path className="t" d="M40 78V120M352 66V120" strokeDasharray="3 4" />
    </>
  ),
  'grip-diameter': (
    <>
      <Fat d="M30 130H190" w={36} />
      <Fat d="M190 130H370" w={60} dark cap="butt" />
      <Dim x1={60} y1={112} x2={60} y2={148} label="22.2 mm" lx={112} ly={196} />
      <Stamp x={280} y={60}>
        130 mm
      </Stamp>
    </>
  ),
  'cable-ends': (
    <>
      <path className="l heavy" d="M30 80H260" />
      <rect className="f2" x={260} y={68} width={18} height={24} />
      <Stamp x={336} y={86}>
        4 mm
      </Stamp>
      <path className="l heavy" d="M30 180H260" strokeWidth={3} />
      <rect className="f2" x={260} y={164} width={32} height={32} rx={14} />
      <Stamp x={342} y={186}>
        5 mm
      </Stamp>
    </>
  ),
  'seatpost-clamp': (
    <>
      <Ring cx={160} cy={126} r={76} cls="f2" />
      <Ring cx={160} cy={126} r={54} cls="cut" />
      <rect className="f" x={228} y={108} width={44} height={36} rx={6} />
      <Dim x1={84} y1={226} x2={236} y2={226} label="31.8 / 34.9 mm" lx={306} ly={232} />
    </>
  ),
  'rim-pad-type': (
    <>
      <rect className="f2" x={34} y={96} width={126} height={36} rx={8} />
      <Fat d="M97 132V188" w={14} />
      <rect className="f" x={82} y={160} width={30} height={14} rx={2} />
      <rect className="f2" x={236} y={96} width={126} height={36} rx={8} />
      <path className="f" d="M244 132H354V150H244Z" />
      <circle className="f" cx={299} cy={166} r={10} />
    </>
  ),
  'pulley-teeth': (
    <>
      <Ring cx={150} cy={130} r={88} cls="f2" dash="16 8" />
      <Ring cx={150} cy={130} r={68} cls="f" />
      <Ring cx={150} cy={130} r={18} cls="cut" />
      <Stamp x={312} y={118}>
        11T
      </Stamp>
      <Stamp x={312} y={156}>
        12T
      </Stamp>
    </>
  ),
  'axle-length': (
    <>
      <rect className="f2" x={40} y={96} width={28} height={68} rx={4} />
      <Fat d="M68 130H350" w={26} dark cap="butt" />
      <path className="t" d="M300 117V143M312 117V143M324 117V143M336 117V143" />
      <Dim x1={40} y1={202} x2={350} y2={202} label="165 mm" lx={195} ly={234} />
      <Stamp x={320} y={84}>
        M12 x 1.5
      </Stamp>
    </>
  ),
};

function localizeSvg(node: ReactNode, lang: Locale): ReactNode {
  if (lang === 'en' || !node) return node;
  if (typeof node === 'string') return fmt(node, lang);
  if (Array.isArray(node)) return node.map((c) => localizeSvg(c, lang));
  if (typeof node === 'object' && 'props' in node) {
    const el = node as React.ReactElement<Record<string, unknown>>;
    const next: Record<string, unknown> = {};
    if (typeof el.props.label === 'string') next.label = fmt(el.props.label, lang);
    if (el.props.children !== undefined) next.children = localizeSvg(el.props.children as ReactNode, lang);
    if (Object.keys(next).length === 0) return el;
    return { ...el, props: { ...el.props, ...next } };
  }
  return node;
}

export function MeasureDrawing({ id, label, lang = 'en' }: { id: string; label: string; lang?: Locale }) {
  return (
    <svg className="tool-svg" viewBox={VIEW_BOX} role="img" aria-label={label}>
      {localizeSvg(measureArt[id], lang)}
    </svg>
  );
}
