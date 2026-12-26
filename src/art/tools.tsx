import type { ReactNode } from 'react';
import { Band, Fat, Ring } from './shapes';

/** Every tool is drawn on the same 400 x 260 canvas, in the same style as the bike. */
const VIEW_BOX = '0 0 400 260';

const polar = (cx: number, cy: number, r: number, a: number) =>
  `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;

function polygon(cx: number, cy: number, radii: number[]) {
  return (
    radii
      .map((r, i) => `${i ? 'L' : 'M'}${polar(cx, cy, r, (i * 2 * Math.PI) / radii.length - Math.PI / 2)}`)
      .join('') + 'Z'
  );
}

/** The bolt or tool-tip shape, enlarged inside a circle. */
function Callout({
  cx,
  cy,
  r,
  from,
  children,
}: {
  cx: number;
  cy: number;
  r: number;
  from: [number, number];
  children: ReactNode;
}) {
  const a = Math.atan2(from[1] - cy, from[0] - cx);
  return (
    <>
      <path className="t" d={`M${from[0]} ${from[1]}L${polar(cx, cy, r, a)}`} strokeDasharray="3 4" />
      <Ring cx={cx} cy={cy} r={r} cls="f" />
      {children}
    </>
  );
}

/** A wrench's open end, with its mouth facing left before rotation. */
function OpenEnd({ x, y, scale = 1, rotate = 0 }: { x: number; y: number; scale?: number; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path className="f" d="M-28 -12H4V12H-28A30.5 30.5 0 1 0 -28 -12Z" />
    </g>
  );
}

function ChainRow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const d = `M${x1} ${y}H${x2}`;
  return (
    <>
      <path className="o" d={d} strokeWidth={15} />
      <path className="links" d={d} strokeWidth={9} strokeDasharray="13 5" />
    </>
  );
}

function Pliers({ jaws }: { jaws: ReactNode }) {
  return (
    <>
      <Fat d="M150 124C205 112 285 84 372 86" w={16} dark />
      <Fat d="M150 136C205 148 285 176 372 174" w={16} dark />
      {jaws}
      <Ring cx={150} cy={130} r={13} cls="f" />
      <Ring cx={150} cy={130} r={4} cls="f2" />
      <path className="t" d="M205 118C225 128 225 132 205 142" />
    </>
  );
}

function Driver({ y, tip }: { y: number; tip: ReactNode }) {
  return (
    <>
      <Fat d={`M172 ${y}H292`} w={7} />
      <Fat d={`M40 ${y}H172`} w={30} dark />
      <path className="t" d={`M60 ${y - 7}H150M60 ${y}H150M60 ${y + 7}H150`} />
      {tip}
    </>
  );
}

const notches = (cx: number, cy: number, r: number, count: number, size: number) =>
  Array.from({ length: count }, (_, i) => (
    <rect
      key={i}
      className="cut"
      x={-size / 2}
      y={-size / 2}
      width={size}
      height={size}
      transform={`translate(${cx} ${cy}) rotate(${(i * 360) / count}) translate(${r} 0)`}
    />
  ));

export const toolArt: Record<string, ReactNode> = {
  'hex-keys': (
    <>
      {[
        [50, 12, 78],
        [105, 10, 66],
        [152, 8, 56],
        [192, 6, 46],
        [226, 5, 38],
      ].map(([x, w, foot]) => (
        <Fat
          key={x}
          d={`M${x} ${30 + x! * 0.2}V188Q${x} 214 ${x! + 24} 214H${x! + foot!}`}
          w={w!}
          dark={x! % 2 === 0 && x !== 50}
        />
      ))}
      <Callout cx={325} cy={85} r={48} from={[226, 76]}>
        <path className="f2" d={polygon(325, 85, [28, 28, 28, 28, 28, 28])} />
      </Callout>
    </>
  ),
  'torx-keys': (
    <>
      <Fat d="M135 62V222" w={9} />
      <Fat d="M50 52H220" w={28} dark />
      <Callout cx={305} cy={135} r={56} from={[137, 222]}>
        <path
          className="f2"
          strokeLinejoin="round"
          d={polygon(305, 135, [36, 22, 36, 22, 36, 22, 36, 22, 36, 22, 36, 22])}
        />
      </Callout>
    </>
  ),
  'torque-wrench': (
    <g transform="rotate(-11 200 130)">
      <Fat d="M80 130H255" w={24} />
      <Fat d="M255 130H372" w={32} dark />
      <path className="t" d="M270 116V144M285 116V144M300 116V144M315 116V144M330 116V144M345 116V144M360 116V144" />
      <rect className="f2" x={130} y={122} width={100} height={16} rx={2} />
      <path className="l" d="M145 122V130M160 122V134M175 122V130M190 122V134M205 122V130M220 122V134" />
      <Ring cx={62} cy={130} r={32} cls="f" />
      <rect className="f2" x={50} y={118} width={24} height={24} />
    </g>
  ),
  'tire-levers': (
    <>
      {[
        [105, -16, 'f2'],
        [200, 0, 'f'],
        [295, 16, 'f2'],
      ].map(([x, r, cls]) => (
        <g key={x} transform={`translate(${x} 132) rotate(${r})`}>
          <path
            className={cls as string}
            d="M-12 90Q-12 102 0 102Q12 102 12 90L14 -70C14 -88 30 -96 35 -108L18 -113C10 -100 -12 -98 -14 -72Z"
          />
          <circle className="l" cx={0} cy={82} r={5} />
        </g>
      ))}
    </>
  ),
  'floor-pump': (
    <>
      <path className="l heavy" d="M168 222C260 252 312 190 292 100" />
      <rect className="f2" x={276} y={64} width={32} height={38} rx={5} />
      <Fat d="M92 238H212" w={10} dark />
      <Fat d="M150 30V75" w={7} />
      <rect className="f" x={134} y={72} width={32} height={162} rx={4} />
      <Fat d="M95 26H205" w={14} dark />
      <Ring cx={150} cy={190} r={30} cls="f" />
      <path
        className="t"
        d={[0, 1, 2, 3, 4, 5, 6]
          .map((i) => `M${polar(150, 190, 23, 2.4 + i * 0.75)}L${polar(150, 190, 28, 2.4 + i * 0.75)}`)
          .join('')}
      />
      <path className="l" d="M150 190L166 176" />
    </>
  ),
  'chain-tool': (
    <>
      <Fat d="M34 72V188" w={15} dark />
      <Fat d="M34 130H190" w={9} />
      <path className="t" d="M70 122V138M85 122V138M100 122V138M115 122V138" />
      <path
        className="f"
        d="M130 84H300Q310 84 310 94V112H222V148H310V166Q310 176 300 176H130Q120 176 120 166V94Q120 84 130 84Z"
      />
      <ChainRow x1={222} x2={384} y={130} />
    </>
  ),
  'quick-link-pliers': (
    <>
      <Pliers
        jaws={
          <>
            <path className="f" d="M150 116L66 108L42 124L52 130L78 124L150 136Z" />
            <path className="f" d="M150 144L66 152L42 136L52 130L78 136L150 124Z" />
          </>
        }
      />
      <rect className="f2" x={46} y={196} width={72} height={28} rx={14} />
      <path className="l" d="M62 210H62.1M102 210H102.1" strokeWidth={6} />
      <circle className="f" cx={64} cy={210} r={6} />
      <circle className="f" cx={100} cy={210} r={6} />
    </>
  ),
  'chain-checker': (
    <>
      <ChainRow x1={36} x2={364} y={192} />
      <path
        className="f"
        d="M62 84H338Q346 84 346 92V118H312V182H296V118H104V182H78C66 182 60 172 64 160L68 118H54V92Q54 84 62 84Z"
      />
      <path className="t" d="M150 90V112M180 90V106M210 90V112M240 90V106M270 90V112" />
      <text className="tool-text" x={180} y={78} textAnchor="middle">
        0.5
      </text>
      <text className="tool-text" x={270} y={78} textAnchor="middle">
        0.75
      </text>
    </>
  ),
  'chain-whip': (
    <>
      <Ring cx={118} cy={122} r={80} cls="dash" />
      <Fat d="M196 118L378 206" w={20} dark />
      <circle className="l" cx={360} cy={197} r={4} />
      <path className="o" d="M36 122A82 82 0 0 1 200 122" strokeWidth={15} />
      <path className="links" d="M36 122A82 82 0 0 1 200 122" strokeWidth={9} strokeDasharray="13 5" />
      <rect className="f" x={186} y={106} width={28} height={28} rx={5} />
    </>
  ),
  'lockring-tool': (
    <>
      <path className="t" d="M205 130H250" strokeDasharray="3 4" />
      <rect className="f2" x={30} y={100} width={38} height={60} rx={3} />
      <rect className="f" x={66} y={76} width={100} height={108} rx={5} />
      <path className="t" d="M148 76V184M156 76V184" />
      <rect className="f2" x={166} y={120} width={38} height={20} rx={3} />
      <Ring cx={312} cy={130} r={62} cls="f" />
      {notches(312, 130, 52, 12, 11)}
      <Ring cx={312} cy={130} r={14} cls="f2" />
    </>
  ),
  'adjustable-wrench': (
    <>
      <Fat d="M172 156L378 212" w={28} dark />
      <path className="f" d="M176 196C112 206 58 172 54 110L50 48L100 44L106 112H188L200 160Z" />
      <path className="f2" d="M146 50L198 44C208 70 204 98 190 120H142Z" />
      <Ring cx={154} cy={150} r={15} cls="f2" dash="3 2" />
    </>
  ),
  'pedal-wrench': (
    <>
      <Fat d="M110 130L380 162" w={24} dark />
      <OpenEnd x={92} y={128} scale={1.45} rotate={7} />
    </>
  ),
  'cable-cutters': (
    <Pliers
      jaws={
        <>
          <path className="f" d="M150 118C110 92 68 88 32 118L100 122C114 122 128 128 150 136Z" />
          <path className="f" d="M150 142C110 168 68 172 32 142L100 138C114 138 128 132 150 124Z" />
          <circle className="cut" cx={88} cy={130} r={9} />
        </>
      }
    />
  ),
  'pad-spreader': (
    <>
      <path className="f" d="M48 122L318 90Q362 86 362 130Q362 174 318 170L48 138Q38 130 48 122Z" />
      <circle className="l" cx={322} cy={130} r={13} />
      <rect className="f2" x={40} y={66} width={70} height={28} rx={3} />
      <rect className="f2" x={40} y={166} width={70} height={28} rx={3} />
      <path className="l" d="M75 60V32M66 42L75 32L84 42M75 200V228M66 218L75 228L84 218" />
    </>
  ),
  'spoke-wrench': (
    <>
      <Ring cx={125} cy={130} r={92} cls="f" />
      {notches(125, 130, 86, 8, 18)}
      <Ring cx={125} cy={130} r={24} cls="f2" />
      <Callout cx={312} cy={130} r={66} from={[217, 130]}>
        <path className="l" d="M312 70V128" />
        <rect className="f2" x={298} y={126} width={28} height={50} rx={3} />
        <path className="t" d="M312 126V176" />
      </Callout>
    </>
  ),
  'bottom-bracket-tool': (
    <>
      <path className="t" d="M228 130H268" strokeDasharray="3 4" />
      <Ring cx={125} cy={130} r={98} cls="f" />
      {notches(125, 130, 92, 16, 13)}
      <rect className="f2" x={100} y={105} width={50} height={50} />
      <rect className="f2" x={268} y={104} width={60} height={52} rx={3} />
      <rect className="f" x={326} y={56} width={44} height={148} rx={4} />
      <path className="t" d="M352 56V204M362 56V204" />
    </>
  ),
  'crank-puller': (
    <>
      <Fat d="M32 130H112" w={15} />
      <Fat d="M100 130H210" w={44} cap="butt" />
      <path className="t" d="M116 108V152M128 108V152M140 108V152M152 108V152M164 108V152M176 108V152" />
      <Fat d="M236 130H330" w={12} />
      <rect className="f2" x={206} y={96} width={44} height={68} rx={3} />
      <Fat d="M330 62V198" w={15} dark />
    </>
  ),
  'bleed-kit': (
    <>
      <path className="l heavy" d="M270 70C370 70 372 190 268 190" />
      <rect className="f2" x={238} y={172} width={32} height={36} rx={5} />
      <Fat d="M16 70H72" w={8} />
      <Fat d="M16 46V94" w={8} dark />
      <rect className="f" x={70} y={42} width={170} height={56} rx={5} />
      <path className="t" d="M95 42V60M120 42V54M145 42V60M170 42V54M195 42V60M220 42V54" />
      <path className="f2" d="M240 58L270 65V75L240 82Z" />
      <path
        className="f2"
        d="M62 160C62 150 82 150 84 138V122H118V138C120 150 140 150 140 160V228Q140 236 132 236H70Q62 236 62 228Z"
      />
    </>
  ),
  'hanger-gauge': (
    <>
      <Band cx={505} cy={130} r1={190} r2={205} />
      <rect className="f2" x={24} y={46} width={54} height={22} rx={4} />
      <Fat d="M78 57H318" w={11} />
      <path className="t" d="M24 51H40M24 57H40M24 63H40" />
      <rect className="f" x={292} y={38} width={50} height={38} rx={4} />
      <Fat d="M318 76V214" w={8} dark />
      <rect className="f2" x={304} y={210} width={28} height={20} rx={4} />
    </>
  ),
  screwdrivers: (
    <>
      <Driver y={76} tip={<path className="f2" d="M290 68H312L330 72V80L312 84H290Z" />} />
      <Driver y={184} tip={<path className="f2" d="M290 178H308L330 184L308 190H290Z" />} />
      <Ring cx={362} cy={76} r={24} cls="f" />
      <path className="l" d="M352 76H372" strokeWidth={5} />
      <Ring cx={362} cy={184} r={24} cls="f" />
      <path className="l" d="M352 184H372M362 174V194" />
    </>
  ),
  'headset-press': (
    <>
      <rect className="dash" x={160} y={98} width={80} height={68} />
      <Fat d="M200 18V244" w={13} />
      <path className="t" d="M192 180H208M192 190H208M192 200H208M192 210H208M192 220H208" />
      <Fat d="M125 22H275" w={13} dark />
      <path className="f" d="M146 62H254V80H234V98H166V80H146Z" />
      <path className="f" d="M166 166H234V184H254V202H146V184H166Z" />
      <rect className="f2" x={178} y={218} width={44} height={26} rx={3} />
    </>
  ),
  scissors: (
    <>
      <Fat d="M190 130C235 136 258 158 282 178" w={13} dark />
      <Fat d="M190 130C235 124 258 102 282 82" w={13} dark />
      <Band cx={316} cy={196} r1={22} r2={37} dark />
      <Band cx={316} cy={64} r1={22} r2={37} dark />
      <path className="f" d="M200 136L34 100L188 118Z" />
      <path className="f" d="M200 124L34 160L188 142Z" />
      <Ring cx={190} cy={130} r={11} cls="f" />
      <Ring cx={190} cy={130} r={3} cls="f2" />
    </>
  ),
  'truing-stand': (
    <>
      <Band cx={170} cy={122} r1={88} r2={106} />
      <path
        className="t"
        d={Array.from(
          { length: 12 },
          (_, i) => `M${polar(170, 122, 14, (i * Math.PI) / 6)}L${polar(170, 122, 88, (i * Math.PI) / 6 + 0.5)}`,
        ).join('')}
      />
      <Fat d="M170 122V238" w={17} dark />
      <Ring cx={170} cy={122} r={15} cls="f" />
      <Fat d="M50 242H350" w={13} dark />
      <Fat d="M330 238V88" w={13} />
      <Fat d="M330 100H286" w={7} dark />
      <path className="f" d="M286 92L268 100L286 108Z" />
    </>
  ),
  'patch-kit': (
    <>
      <rect className="f" x={34} y={56} width={136} height={148} rx={9} />
      <path className="l" d="M34 92H170" />
      <circle className="l" cx={102} cy={74} r={7} />
      <path className="t" d="M58 120H146M58 140H146M58 160H120" />
      <circle className="f2" cx={226} cy={78} r={30} />
      <circle className="t" cx={226} cy={78} r={21} />
      <rect className="f2" x={276} y={50} width={86} height={56} rx={16} />
      <rect className="t" x={285} y={59} width={68} height={38} rx={10} />
      <path className="f" d="M196 192L282 148L300 168L222 224Z" />
      <path className="f2" d="M282 148L316 136L328 150L300 168Z" />
      <rect className="f2" x={300} y={176} width={62} height={58} />
      <path className="t" strokeDasharray="2 6" d="M306 188H358M306 200H358M306 212H358M306 224H358" />
    </>
  ),
  'multi-tool': (
    <>
      {[
        [-100, 150],
        [-72, 166],
        [-44, 180],
        [-18, 190],
      ].map(([r, l]) => (
        <g key={r} transform={`translate(98 176) rotate(${r})`}>
          <rect className={r! % 4 === 0 ? 'f2' : 'f'} x={0} y={-8} width={l} height={16} rx={3} />
          <rect className="f2" x={l! - 4} y={-4} width={16} height={8} />
        </g>
      ))}
      <rect className="f" x={58} y={152} width={292} height={50} rx={16} />
      <Ring cx={98} cy={177} r={12} cls="f2" />
      <Ring cx={312} cy={177} r={12} cls="f2" />
    </>
  ),
  'cone-wrench': (
    <>
      <Fat d="M70 84H330" w={10} dark />
      <OpenEnd x={58} y={84} scale={1.15} />
      <OpenEnd x={342} y={84} scale={1} rotate={180} />
      <Fat d="M70 180H330" w={10} />
      <OpenEnd x={58} y={180} scale={1} />
      <OpenEnd x={342} y={180} scale={0.88} rotate={180} />
    </>
  ),
  'bike-stand': (
    <>
      <Fat d="M180 200L92 246" w={10} dark />
      <Fat d="M180 200L268 246" w={10} dark />
      <Fat d="M180 200V246" w={10} dark />
      <Fat d="M180 58V206" w={15} />
      <rect className="f2" x={168} y={120} width={24} height={30} rx={3} />
      <Fat d="M180 58L272 52" w={13} />
      <path className="dash" d="M292 8V108M316 8V108" />
      <rect className="f" x={268} y={28} width={72} height={48} rx={5} />
      <Fat d="M340 52H378" w={8} dark />
    </>
  ),
};

Object.assign(toolArt, {
  'shock-pump': (
    <>
      <Fat d="M190 48V86" w={7} />
      <Fat d="M130 40H250" w={16} dark />
      <rect className="f" x={170} y={84} width={40} height={120} rx={5} />
      <Ring cx={190} cy={232} r={24} cls="f" />
      <path className="l" d="M190 232L202 218" />
      <path className="l heavy" d="M210 180C300 180 340 140 340 90" />
      <rect className="f2" x={326} y={58} width={28} height={34} rx={4} />
    </>
  ),
  'isopropyl-alcohol': (
    <>
      <path
        className="f"
        d="M150 96C150 84 172 82 174 66V46H226V66C228 82 250 84 250 96V226Q250 236 240 236H160Q150 236 150 226Z"
      />
      <rect className="f2" x={168} y={24} width={64} height={24} rx={3} />
      <rect className="f2" x={166} y={130} width={68} height={60} rx={3} />
      <path className="t" d="M178 150H222M178 166H222" />
    </>
  ),
  'clean-rags': (
    <>
      <path
        className="f"
        d="M70 96C120 70 180 112 230 84C270 64 320 92 336 96L322 210C270 190 230 226 170 204C130 190 100 214 60 210Z"
      />
      <path
        className="t"
        d="M90 130C140 116 190 148 240 126S300 120 320 132M82 170C130 158 180 188 232 168S296 164 316 172"
      />
    </>
  ),
  'disposable-gloves': (
    <path
      className="f"
      d="M150 236V168L96 112C86 100 102 88 112 98L150 136V54C150 40 170 40 170 54V116H178V36C178 22 198 22 198 36V116H206V46C206 32 226 32 226 46V120H234V70C234 56 254 56 254 70V168C254 190 246 210 240 236Z"
    />
  ),
  grease: (
    <>
      <path className="f" d="M60 70H280L316 110V150L280 190H60Z" />
      <path className="f2" d="M60 70V190L40 186V74Z" />
      <rect className="f2" x={316} y={118} width={40} height={24} rx={3} />
      <path className="t" d="M90 100H240M90 130H240M90 160H200" />
    </>
  ),
  'chain-lube': (
    <>
      <path className="f" d="M140 110Q140 96 156 96H244Q260 96 260 110V226Q260 236 250 236H150Q140 236 140 226Z" />
      <path className="f2" d="M172 96L190 40H210L228 96Z" />
      <rect className="f2" x={194} y={18} width={12} height={24} />
      <path className="l heavy" d="M272 30C290 58 290 70 272 70C254 70 254 58 272 30Z" />
      <path className="t" d="M158 140H242M158 160H242" />
    </>
  ),
  degreaser: (
    <>
      <rect className="f" x={136} y={82} width={112} height={156} rx={8} />
      <path className="f2" d="M156 82V62Q156 48 172 48H212Q228 48 228 62V82Z" />
      <rect className="f2" x={170} y={22} width={44} height={26} rx={3} />
      <path className="t" d="M214 30H262M262 20V40M152 130H232M152 150H232" />
      <path className="arrow" d="M276 26L320 12M278 34L328 34M276 42L320 56" />
    </>
  ),
  'electrical-tape': (
    <>
      <Band cx={170} cy={130} r1={52} r2={104} dark />
      <Ring cx={170} cy={130} r={70} cls="t" />
      <path className="f2" d="M270 158L362 196L352 224L258 186Z" />
    </>
  ),
  'zip-ties': (
    <>
      <path className="l heavy" d="M70 60C150 40 280 40 340 70L350 92" />
      <rect className="f2" x={334} y={84} width={30} height={28} rx={4} />
      <Ring cx={170} cy={170} r={58} cls="l heavy" />
      <rect className="f2" x={154} y={96} width={32} height={26} rx={4} />
      <path className="l heavy" d="M186 108C240 90 300 130 340 180" />
    </>
  ),
  'carbon-paste': (
    <>
      <path className="f" d="M40 96H240L300 118V142L240 164H40Z" />
      <path className="f2" d="M40 96V164L24 160V100Z" />
      <rect className="f2" x={300} y={116} width={52} height={28} rx={3} />
      <path className="t" strokeDasharray="2 5" d="M70 116H220M70 130H220M70 144H220" />
    </>
  ),
  'brake-fluid': (
    <>
      <path
        className="f2"
        d="M130 110C130 92 168 92 170 70V46H230V70C232 92 270 92 270 110V226Q270 238 258 238H142Q130 238 130 226Z"
      />
      <rect className="f" x={164} y={20} width={72} height={28} rx={3} />
      <rect className="f" x={148} y={136} width={104} height={66} rx={3} />
      <path className="l heavy" d="M200 148C220 176 220 190 200 190C180 190 180 176 200 148Z" />
    </>
  ),
  'cable-end-caps': (
    <>
      <path className="l heavy" d="M30 72H200" />
      <rect className="f2" x={200} y={60} width={70} height={24} rx={3} />
      <rect className="f" x={60} y={160} width={110} height={36} />
      <rect className="f2" x={170} y={154} width={60} height={48} rx={3} />
      <rect className="cut" x={270} y={150} width={60} height={56} rx={3} />
      <path className="t" d="M288 150V206M312 150V206" />
    </>
  ),
  'cleaning-brush': (
    <>
      <Fat d="M150 130L376 178" w={22} dark />
      <rect className="f" x={38} y={82} width={118} height={62} rx={8} transform="rotate(12 97 113)" />
      <path
        className="l"
        d="M40 148L30 190M60 152L50 194M80 156L70 198M100 160L90 202M120 164L110 206M140 168L130 210"
      />
    </>
  ),
});

Object.assign(toolArt, {
  'valve-core-tool': (
    <>
      <rect className="f2" x={60} y={104} width={220} height={52} rx={14} />
      <rect className="cut" x={120} y={118} width={90} height={24} />
      <Fat d="M280 130H360" w={8} />
      <circle className="f" cx={90} cy={130} r={10} />
    </>
  ),
  'tire-plug-kit': (
    <>
      <Fat d="M70 60H210" w={26} dark />
      <Fat d="M140 60V218" w={9} />
      <path className="cut" d="M134 196H146V212H134Z" />
      <path className="f2" d="M250 76C290 60 320 82 360 70L364 96C320 110 292 88 254 104Z" />
      <path className="f2" d="M250 130C290 114 320 136 360 124L364 150C320 164 292 142 254 158Z" />
      <path className="f2" d="M250 184C290 168 320 190 360 178L364 204C320 218 292 196 254 212Z" />
    </>
  ),
  'tubeless-inflator': (
    <>
      <rect className="f" x={130} y={40} width={110} height={180} rx={26} />
      <Fat d="M185 40V22" w={8} dark />
      <Fat d="M140 16H230" w={13} dark />
      <rect className="f2" x={150} y={216} width={70} height={24} rx={4} />
      <Ring cx={185} cy={110} r={32} cls="cut" />
      <path className="l" d="M185 110L204 92" />
      <path className="l heavy" d="M240 180C310 180 340 140 340 90" />
      <rect className="f2" x={326} y={58} width={28} height={34} rx={4} />
    </>
  ),
  'tubeless-sealant': (
    <>
      <path
        className="f"
        d="M130 96C130 80 170 78 172 60V44H228V60C230 78 270 80 270 96V228Q270 238 260 238H140Q130 238 130 228Z"
      />
      <rect className="f2" x={166} y={20} width={68} height={26} rx={3} />
      <path className="arrow-fill" d="M131 190C170 176 230 204 269 190V228Q269 237 260 237H140Q131 237 131 228Z" />
      <rect className="f2" x={150} y={110} width={100} height={56} rx={3} />
    </>
  ),
});

export function ToolDrawing({ id, label }: { id: string; label?: string }) {
  return (
    <svg
      className="tool-svg"
      viewBox={VIEW_BOX}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      {toolArt[id]}
    </svg>
  );
}
