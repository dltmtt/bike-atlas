import type { ReactNode } from 'react';
import type { Locale } from '../i18n/locales';
import { Band, Fat, Hanger, RearDerailleur, Ring } from './shapes';

const fmt = (s: string, lang: Locale) => (lang === 'en' ? s : s.replace(/(\d)\.(\d)/g, '$1,$2'));

/** Step drawings share the tools' 400 x 260 canvas. The accent color marks the action to take. */
const VIEW_BOX = '0 0 400 260';

/** A curved or straight arrow: `d` is its line, and (x, y, angle) place its head. */
function Arrow({ d, x, y, angle }: { d: string; x: number; y: number; angle: number }) {
  return (
    <>
      <path className="arrow" d={d} />
      <path className="arrow-head" d="M0 0L-15 -8L-15 8Z" transform={`translate(${x} ${y}) rotate(${angle})`} />
    </>
  );
}

function Links({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const d = `M${x1} ${y}H${x2}`;
  return (
    <>
      <path className="o" d={d} strokeWidth={17} />
      <path className="links" d={d} strokeWidth={11} strokeDasharray="15 5" />
    </>
  );
}

const Label = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <text className="tool-text" x={x} y={y} textAnchor="middle">
    {children}
  </text>
);

const LEVER = 'M-12 90Q-12 102 0 102Q12 102 12 90L14 -70C14 -88 30 -96 35 -108L18 -113C10 -100 -12 -98 -14 -72Z';

export const guideArt: Record<string, ReactNode> = {
  valve: (
    <>
      <Band cx={200} cy={-70} r1={270} r2={310} />
      <Fat d="M200 214V60" w={18} />
      <rect className="f2" x={176} y={130} width={48} height={22} rx={3} />
      <path className="t" d="M186 130V152M200 130V152M214 130V152" />
      <Fat d="M200 60V26" w={7} />
      <rect className="f2" x={189} y={30} width={22} height={18} rx={3} />
      <Arrow d="M250 20V44" x={250} y={52} angle={90} />
      <Arrow d="M150 45C126 40 126 24 150 20" x={158} y={19} angle={-5} />
    </>
  ),
  'lever-tire': (
    <>
      <Band cx={200} cy={520} r1={400} r2={446} dark />
      <Band cx={200} cy={520} r1={366} r2={400} />
      <g transform="translate(262 148) rotate(28)">
        <path className="f2" d={LEVER} />
      </g>
      <Arrow d="M346 190C360 146 348 100 322 70" x={316} y={64} angle={-130} />
    </>
  ),
  'find-hole': (
    <>
      <Band cx={200} cy={-170} r1={300} r2={350} />
      <circle className="cut" cx={200} cy={155} r={5} />
      <path className="arrow" d="M200 172V212M178 168L158 204M222 168L242 204" />
    </>
  ),
  'tire-inside': (
    <>
      <Fat d="M80 50C80 250 320 250 320 50" w={30} dark />
      <path className="cut" d="M262 134L292 116L282 158Z" />
      <Arrow d="M112 92C120 156 170 194 226 176" x={236} y={172} angle={-22} />
    </>
  ),
  patch: (
    <>
      <rect className="f" x={18} y={138} width={364} height={86} rx={40} />
      <circle className="cut" cx={200} cy={181} r={5} />
      <rect className="t" x={160} y={154} width={80} height={54} rx={12} strokeDasharray="3 4" />
      <rect className="f2" x={155} y={26} width={90} height={58} rx={14} />
      <Arrow d="M200 92V124" x={200} y={134} angle={90} />
    </>
  ),
  'seat-bead': (
    <>
      <Band cx={200} cy={130} r1={94} r2={112} dark />
      <Band cx={200} cy={130} r1={76} r2={94} />
      <path className="l heavy" d="M200 206V170" />
      <Arrow d="M174 236C84 220 46 126 112 56" x={118} y={50} angle={-50} />
      <Arrow d="M226 236C316 220 354 126 288 56" x={282} y={50} angle={-130} />
    </>
  ),
  'pads-out': (
    <>
      <path
        className="f"
        d="M90 140Q90 124 106 124H154V204H246V124H294Q310 124 310 140V226Q310 240 296 240H104Q90 240 90 226Z"
      />
      <circle className="l" cx={122} cy={182} r={10} />
      <circle className="l" cx={278} cy={182} r={10} />
      <rect className="f2" x={163} y={28} width={24} height={84} rx={4} />
      <rect className="f2" x={213} y={28} width={24} height={84} rx={4} />
      <rect className="dash" x={163} y={122} width={24} height={78} rx={4} />
      <rect className="dash" x={213} y={122} width={24} height={78} rx={4} />
      <Arrow d="M200 118V62" x={200} y={50} angle={-90} />
    </>
  ),
  'pad-wear': (
    <>
      <rect className="f2" x={50} y={150} width={130} height={18} rx={2} />
      <rect className="f" x={50} y={86} width={130} height={64} />
      <rect className="f2" x={220} y={150} width={130} height={18} rx={2} />
      <rect className="f" x={220} y={140} width={130} height={10} />
      <path className="l" d="M90 54L106 70L140 32" />
      <path className="arrow" d="M268 92L302 126M302 92L268 126" />
      <Label x={115} y={200}>
        &gt; 1 mm
      </Label>
      <Label x={285} y={200}>
        ≈ 0.5 mm
      </Label>
    </>
  ),
  'push-pistons': (
    <>
      <path className="f" d="M40 46H360V214H40Z" />
      <rect className="cut" x={68} y={78} width={264} height={104} />
      <rect className="f2" x={68} y={92} width={44} height={76} rx={3} />
      <rect className="f2" x={288} y={92} width={44} height={76} rx={3} />
      <path className="f" d="M188 18H212V130L200 166L188 130Z" />
      <Arrow d="M170 130H124" x={116} y={130} angle={180} />
      <Arrow d="M230 130H276" x={284} y={130} angle={0} />
    </>
  ),
  'quick-link': (
    <>
      <Links x1={16} x2={384} y={130} />
      <rect className="f2" x={158} y={106} width={84} height={48} rx={22} />
      <circle className="f" cx={178} cy={130} r={9} />
      <circle className="f" cx={222} cy={130} r={9} />
      <Arrow d="M104 70H148" x={160} y={70} angle={0} />
      <Arrow d="M296 70H252" x={240} y={70} angle={180} />
    </>
  ),
  'quick-link-close': (
    <>
      <Links x1={16} x2={384} y={130} />
      <rect className="f2" x={158} y={106} width={84} height={48} rx={22} />
      <circle className="f" cx={178} cy={130} r={9} />
      <circle className="f" cx={222} cy={130} r={9} />
      <Arrow d="M170 70H126" x={114} y={70} angle={180} />
      <Arrow d="M230 70H274" x={286} y={70} angle={0} />
    </>
  ),
  'chain-compare': (
    <>
      <Links x1={30} x2={310} y={86} />
      <Links x1={30} x2={342} y={176} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <circle className="f" cx={44 + i * 44} cy={86} r={5} />
          <circle className="f" cx={44 + i * 49} cy={176} r={5} />
        </g>
      ))}
      <path className="t" d="M30 60V206" strokeDasharray="3 4" />
      <path className="arrow" d="M310 50V122" strokeDasharray="6 5" />
      <path className="t" d="M338 142V208" strokeDasharray="3 4" />
      <path className="arrow" d="M352 156L372 196M372 156L352 196" />
    </>
  ),
  'cassette-whip': (
    <>
      <Ring cx={200} cy={112} r={92} cls="f2" dash="8 3" />
      {[74, 58, 44].map((r) => (
        <Ring key={r} cx={200} cy={112} r={r} cls="l" dash="6 3" />
      ))}
      <Fat d="M291 124L366 208" w={16} dark />
      <path className="o" d="M120 66A92 92 0 0 1 291 124" strokeWidth={12} />
      <path className="links" d="M120 66A92 92 0 0 1 291 124" strokeWidth={7} strokeDasharray="10 4" />
      <Fat d="M200 112L26 62" w={14} />
      <Ring cx={200} cy={112} r={24} cls="f" />
      <Arrow d="M36 98C42 132 60 160 88 180" x={96} y={186} angle={38} />
      <Arrow d="M386 168C392 204 370 236 334 244" x={324} y={246} angle={170} />
    </>
  ),
  'limit-screws': (
    <>
      <g transform="translate(696 86) scale(1.55)">
        <RearDerailleur />
      </g>
      <path className="t" d="M70 46H36M82 72L36 96" />
      <Ring cx={78} cy={46} r={8} cls="f" />
      <Ring cx={90} cy={70} r={8} cls="f" />
      <Label x={24} y={51}>
        H
      </Label>
      <Label x={24} y={101}>
        L
      </Label>
      {[
        [240, 130],
        [265, 110],
        [290, 90],
        [315, 70],
        [340, 52],
      ].map(([x, h]) => (
        <rect key={x} className="f2" x={x! - 5} y={120 - h! / 2} width={10} height={h} rx={2} />
      ))}
      <Label x={240} y={42}>
        L
      </Label>
      <Label x={340} y={80}>
        H
      </Label>
      <path className="arrow" d="M250 214H330" />
      <path className="arrow-head" d="M0 0L-15 -8L-15 8Z" transform="translate(345 214)" />
      <path className="arrow-head" d="M0 0L-15 -8L-15 8Z" transform="translate(235 214) rotate(180)" />
    </>
  ),
  barrel: (
    <>
      <Fat d="M18 130H124" w={24} dark />
      <rect className="f" x={124} y={98} width={86} height={64} rx={5} />
      <path className="t" d="M140 98V162M155 98V162M170 98V162M185 98V162M200 98V162" />
      <rect className="f2" x={210} y={114} width={38} height={32} />
      <path className="l heavy" d="M248 130H382" />
      <Arrow d="M167 76C198 76 200 184 167 184" x={156} y={183} angle={180} />
    </>
  ),
  'hanger-swap': (
    <>
      <g transform="translate(1148 248) scale(2.6)">
        <Hanger />
      </g>
      <Ring cx={72} cy={58} r={10} cls="f" />
      <Ring cx={106} cy={58} r={10} cls="f" />
      <Arrow d="M166 88H226" x={238} y={88} angle={0} />
      <path className="dash" d="M256 30H370V150H256Z" />
      <Ring cx={292} cy={58} r={10} cls="dash" />
      <Ring cx={326} cy={58} r={10} cls="dash" />
    </>
  ),
  'tape-wrap': (
    <>
      <Fat d="M16 132H384" w={62} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          className="f2"
          d={`M${24 + i * 44} 101L${70 + i * 44} 101L${102 + i * 44} 163L${56 + i * 44} 163Z`}
        />
      ))}
      <Arrow d="M36 60H290" x={302} y={60} angle={0} />
      <path className="t" d="M300 80V184" strokeDasharray="3 4" />
    </>
  ),
  'pedal-direction': (
    <>
      <Fat d="M100 20V140" w={34} />
      <Ring cx={100} cy={140} r={32} cls="f" />
      <Ring cx={100} cy={140} r={15} cls="f2" />
      <Arrow d="M152 104C126 76 82 80 58 108" x={52} y={116} angle={130} />
      <Label x={100} y={212}>
        R
      </Label>
      <Fat d="M300 20V140" w={34} />
      <Ring cx={300} cy={140} r={32} cls="f" />
      <Ring cx={300} cy={140} r={15} cls="f2" />
      <Arrow d="M248 104C274 76 318 80 342 108" x={348} y={116} angle={50} />
      <Label x={300} y={212}>
        L
      </Label>
    </>
  ),
  'pedal-tighten': (
    <>
      <Fat d="M100 20V140" w={34} />
      <Ring cx={100} cy={140} r={32} cls="f" />
      <Ring cx={100} cy={140} r={15} cls="f2" />
      <Arrow d="M48 104C74 76 118 80 142 108" x={148} y={116} angle={50} />
      <Label x={100} y={212}>
        R
      </Label>
      <Fat d="M300 20V140" w={34} />
      <Ring cx={300} cy={140} r={32} cls="f" />
      <Ring cx={300} cy={140} r={15} cls="f2" />
      <Arrow d="M352 104C326 76 282 80 258 108" x={252} y={116} angle={130} />
      <Label x={300} y={212}>
        L
      </Label>
    </>
  ),
};

Object.assign(guideArt, {
  'lube-chain': (
    <>
      <Links x1={16} x2={384} y={170} />
      <path
        className="f"
        d="M170 76Q170 66 182 66H228Q240 66 240 76V116Q240 126 228 126H182Q170 126 170 116Z"
        transform="rotate(150 205 96)"
      />
      <path className="f2" d="M226 124L246 146L236 154L214 134Z" />
      <path className="arrow-head" d="M256 140C264 152 264 158 256 158C248 158 248 152 256 140Z" />
      <Arrow d="M340 210H250" x={238} y={210} angle={180} />
    </>
  ),
  'saddle-height': (
    <>
      <path
        className="f"
        d="M50 66C60 40 130 34 180 50C210 60 240 60 250 68C256 74 250 80 240 80C190 86 130 88 90 88C60 88 44 78 50 66Z"
      />
      <rect className="f" x={130} y={86} width={30} height={112} />
      <path className="arrow" d="M122 156H168" strokeDasharray="5 4" />
      <rect className="f2" x={118} y={196} width={54} height={50} rx={3} />
      <Label x={212} y={160}>
        min
      </Label>
      <Arrow d="M300 150V58" x={300} y={46} angle={-90} />
      <Arrow d="M330 70V158" x={330} y={170} angle={90} />
    </>
  ),
  'cable-thread': (
    <>
      <Fat d="M20 60C120 60 130 130 220 130" w={16} dark />
      <rect className="f" x={216} y={116} width={26} height={28} rx={3} />
      <path className="l heavy" d="M28 60C120 60 130 130 242 130H372" />
      <Arrow d="M290 96H352" x={364} y={96} angle={0} />
      <path className="t" d="M60 200H330" strokeDasharray="3 4" />
      <rect className="f2" x={30} y={188} width={30} height={24} rx={4} />
      <rect className="f2" x={330} y={188} width={30} height={24} rx={4} />
    </>
  ),
  'fd-height': (
    <>
      <Band cx={190} cy={410} r1={230} r2={290} dark />
      <Ring cx={190} cy={410} r={290} cls="teeth" dash="12 6" />
      <path className="f" d="M70 50H310L330 86L70 96Z" />
      <path className="t" d="M120 96V118M106 96H134" />
      <Arrow d="M370 44V78" x={370} y={90} angle={90} />
      <Arrow d="M370 158V126" x={370} y={114} angle={-90} />
      <Label x={300} y={34}>
        1-3 mm
      </Label>
    </>
  ),
  'bleed-syringe': (
    <>
      <path className="f" d="M24 160Q24 148 38 148H108Q120 148 120 160V212Q120 224 108 224H38Q24 224 24 212Z" />
      <path className="l heavy" d="M120 186C200 186 210 76 270 76" />
      <rect className="f" x={262} y={56} width={96} height={40} rx={4} />
      <Fat d="M358 76H390" w={7} />
      <path className="t" d="M282 56V72M304 56V66M326 56V72" />
      <Arrow d="M196 190C240 186 260 150 276 118" x={280} y={108} angle={-65} />
      <circle className="cut" cx={168} cy={150} r={6} />
      <circle className="cut" cx={184} cy={124} r={4} />
    </>
  ),
  'true-wheel': (
    <>
      <Band cx={210} cy={470} r1={400} r2={440} />
      <Fat d="M40 30V130" w={12} dark />
      <Fat d="M40 86H184" w={6} dark />
      <path className="f" d="M184 78L208 86L184 94Z" />
      <path className="l" d="M208 86L232 62L268 54L300 66" strokeDasharray="5 4" />
      <Arrow d="M296 24C268 12 232 18 210 42" x={204} y={50} angle={125} />
    </>
  ),
  'bb-cups': (
    <>
      <Ring cx={100} cy={120} r={54} cls="f2" />
      <Ring cx={100} cy={120} r={34} cls="f" />
      <Ring cx={100} cy={120} r={14} cls="cut" />
      <Arrow d="M152 84C126 56 82 60 58 88" x={52} y={96} angle={130} />
      <Label x={100} y={214}>
        L
      </Label>
      <Ring cx={300} cy={120} r={54} cls="f2" />
      <Ring cx={300} cy={120} r={34} cls="f" />
      <Ring cx={300} cy={120} r={14} cls="cut" />
      <Arrow d="M248 84C274 56 318 60 342 88" x={348} y={96} angle={50} />
      <Label x={300} y={214}>
        R
      </Label>
    </>
  ),
  'bb-cups-tighten': (
    <>
      <Ring cx={100} cy={120} r={54} cls="f2" />
      <Ring cx={100} cy={120} r={34} cls="f" />
      <Ring cx={100} cy={120} r={14} cls="cut" />
      <Arrow d="M48 84C74 56 118 60 142 88" x={148} y={96} angle={50} />
      <Label x={100} y={214}>
        L
      </Label>
      <Ring cx={300} cy={120} r={54} cls="f2" />
      <Ring cx={300} cy={120} r={34} cls="f" />
      <Ring cx={300} cy={120} r={14} cls="cut" />
      <Arrow d="M352 84C326 56 282 60 258 88" x={252} y={96} angle={130} />
      <Label x={300} y={214}>
        R
      </Label>
    </>
  ),
  'rim-pad-align': (
    <>
      <rect className="f" x={36} y={40} width={328} height={36} rx={3} />
      <path className="t" d="M36 58H364" strokeDasharray="6 4" />
      <rect className="f2" x={110} y={90} width={180} height={32} rx={6} transform="rotate(4 200 106)" />
      <path className="arrow" d="M300 76V98M290 76H310M290 98H310" />
      <Label x={346} y={93}>
        1 mm
      </Label>
      <Arrow d="M120 190H280" x={294} y={190} angle={0} />
    </>
  ),
  'grip-slide': (
    <>
      <Fat d="M16 130H240" w={34} />
      <Fat d="M220 130H384" w={56} dark cap="butt" />
      <path className="t" d="M240 102V158M262 102V158M284 102V158M306 102V158M328 102V158M350 102V158" />
      <Arrow d="M340 60H230" x={218} y={60} angle={180} />
    </>
  ),
  'sag-oring': (
    <>
      <Fat d="M200 10V140" w={50} />
      <Fat d="M200 140V252" w={84} dark cap="butt" />
      <rect className="arrow-fill" x={172} y={96} width={56} height={9} rx={4} />
      <path className="t" d="M255 100H290M255 140H290" />
      <Arrow d="M296 112V126" x={296} y={136} angle={90} />
      <Label x={334} y={124}>
        20-30%
      </Label>
    </>
  ),
});

Object.assign(guideArt, {
  'abc-check': (
    <>
      <rect className="f" x={110} y={26} width={180} height={216} rx={8} />
      <rect className="f2" x={164} y={14} width={72} height={26} rx={5} />
      {[76, 128, 180].map((y, i) => (
        <g key={y}>
          <path className="arrow" d={`M134 ${y}l10 10l18 -22`} />
          <path className="l" d={`M180 ${y + 2}H264`} />
          <text className="tool-text" x={272} y={y + 7}>
            {'ABC'[i]}
          </text>
        </g>
      ))}
    </>
  ),
  'wash-bike': (
    <>
      <path className="f" d="M84 120H256L238 238Q236 246 228 246H112Q104 246 102 238Z" />
      <path className="l heavy" d="M84 120C90 40 250 40 256 120" />
      <path className="t" d="M96 150H244" />
      <path className="f2" d="M286 96C286 74 372 74 372 96V142C372 152 286 152 286 142Z" />
      <path className="arrow" d="M130 180C150 170 160 190 180 180S210 170 220 180" />
      <path className="arrow" d="M300 170C296 186 294 196 296 212M330 170V216M360 170C364 186 366 196 364 212" />
    </>
  ),
  'headset-cap': (
    <>
      <Fat d="M200 78V250" w={46} />
      <rect className="f" x={122} y={60} width={156} height={112} rx={8} />
      <path className="t" d="M122 120H278" />
      <rect className="f2" x={172} y={40} width={56} height={22} rx={3} />
      <rect className="cut" x={190} y={28} width={20} height={14} />
      <Ring cx={302} cy={92} r={9} cls="f" />
      <Ring cx={302} cy={140} r={9} cls="f" />
      <Arrow d="M150 22C176 4 224 4 250 22" x={258} y={30} angle={45} />
    </>
  ),
  'stem-bolts': (
    <>
      <Ring cx={200} cy={130} r={74} cls="f2" />
      <Ring cx={200} cy={130} r={52} cls="cut" />
      <rect className="f" x={96} y={40} width={208} height={180} rx={16} fillOpacity={0.4} />
      {[
        [124, 68, '1'],
        [276, 192, '2'],
        [276, 68, '3'],
        [124, 192, '4'],
      ].map(([x, y, label]) => (
        <g key={label as string}>
          <Ring cx={x as number} cy={y as number} r={18} cls="f" />
          <text className="tool-text" x={x as number} y={(y as number) + 5} textAnchor="middle">
            {label as string}
          </text>
        </g>
      ))}
      <path className="arrow" d="M142 80L258 180M258 180L258 86M258 86L142 180" />
    </>
  ),
  'chainring-bolts': (
    <>
      <Ring cx={200} cy={130} r={108} cls="f2" dash="9 4" />
      <Ring cx={200} cy={130} r={44} cls="cut" />
      <path className="arrow" d="M155 85L245 175M245 85L155 175" />
      {[0, 1, 2, 3].map((i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        const x = 200 + Math.cos(a) * 68;
        const y = 130 + Math.sin(a) * 68;
        return (
          <g key={i}>
            <circle className="f" cx={x} cy={y} r={14} />
            <text className="tool-text" x={x} y={y + 5} textAnchor="middle">
              {[4, 2, 3, 1][i]}
            </text>
          </g>
        );
      })}
    </>
  ),
  'jockey-swap': (
    <>
      <path className="f2" d="M120 20L178 4L246 222L188 246Z" />
      <Ring cx={150} cy={50} r={34} cls="f" dash="6 3" />
      <Ring cx={150} cy={50} r={11} cls="f2" />
      <Ring cx={214} cy={206} r={11} cls="cut" />
      <Ring cx={340} cy={190} r={34} cls="f" dash="6 3" />
      <Ring cx={340} cy={190} r={11} cls="f2" />
      <Arrow d="M296 192H244" x={232} y={196} angle={180} />
    </>
  ),
  'rim-brake-cable': (
    <>
      <Band cx={200} cy={590} r1={400} r2={440} />
      <Fat d="M128 210L102 60" w={16} />
      <Fat d="M272 210L298 60" w={16} />
      <rect className="f2" x={122} y={148} width={34} height={20} rx={3} />
      <rect className="f2" x={244} y={148} width={34} height={20} rx={3} />
      <path className="l heavy" d="M102 60H298M298 60H362" />
      <Arrow d="M316 34H364" x={376} y={34} angle={0} />
      <path className="arrow" d="M60 146C74 136 88 142 104 150" />
      <path className="arrow" d="M340 146C326 136 312 142 296 150" />
    </>
  ),
  'hub-marks': (
    <>
      <Ring cx={200} cy={130} r={106} cls="f" />
      <Ring cx={200} cy={130} r={70} cls="cut" />
      <Ring cx={200} cy={130} r={24} cls="f2" />
      <rect className="arrow-fill" x={195} y={27} width={10} height={34} />
      <rect className="arrow-fill" x={195} y={64} width={10} height={18} />
      <Arrow d="M326 78C350 110 350 152 326 184" x={320} y={192} angle={125} />
    </>
  ),
  'rim-tape-band': (
    <>
      <Band cx={200} cy={440} r1={310} r2={380} />
      <Band cx={200} cy={440} r1={340} r2={356} dark />
      {[-30, -15, 0, 15, 30].map((d) => {
        const a = ((d - 90) * Math.PI) / 180;
        return <circle key={d} className="cut" cx={200 + Math.cos(a) * 348} cy={440 + Math.sin(a) * 348} r={6} />;
      })}
      <Arrow d="M60 70C120 34 190 20 262 30" x={274} y={32} angle={8} />
    </>
  ),
  'mudguard-gap': (
    <>
      <Band cx={200} cy={350} r1={250} r2={290} dark />
      <path className="o" d="M30 69A330 330 0 0 1 370 69" strokeWidth={11} />
      <path className="c" d="M30 69A330 330 0 0 1 370 69" strokeWidth={7} />
      <path className="arrow" d="M200 28V58M190 28H210M190 58H210" />
      <text className="tool-text measure-text" x={200} y={142} textAnchor="middle">
        10-15 mm
      </text>
    </>
  ),
});

Object.assign(guideArt, {
  'tubeless-valve': (
    <>
      <Band cx={200} cy={-90} r1={270} r2={310} />
      <path className="f2" d="M168 220H232L224 238H176Z" />
      <Fat d="M200 220V20" w={14} dark />
      <rect className="f" x={180} y={160} width={40} height={20} rx={3} />
      <path className="t" d="M180 170H220" />
      <Arrow d="M200 250V242" x={200} y={232} angle={-90} />
      <Arrow d="M120 170H166" x={176} y={170} angle={0} />
      <Arrow d="M272 162C298 152 298 184 272 178" x={264} y={178} angle={175} />
    </>
  ),
  'tubeless-bead': (
    <>
      <path className="f2" d="M70 236V172L110 150L110 200H290L290 150L330 172V236Z" />
      <path className="o" d="M104 150C70 30 330 30 296 150" strokeWidth={22} />
      <path className="c2" d="M104 150C70 30 330 30 296 150" strokeWidth={16} />
      <Arrow d="M150 130H112" x={102} y={130} angle={180} />
      <Arrow d="M250 130H288" x={298} y={130} angle={0} />
      <Arrow d="M200 190V120" x={200} y={108} angle={-90} />
    </>
  ),
  'tubeless-sealant': (
    <>
      <Band cx={200} cy={-120} r1={270} r2={310} />
      <Fat d="M200 176V128" w={14} dark />
      <rect className="f" x={176} y={30} width={48} height={82} rx={4} />
      <path className="arrow-fill" d="M177 72H223V108Q223 111 220 111H180Q177 111 177 108Z" />
      <path className="f2" d="M188 112H212L204 128H196Z" />
      <Fat d="M200 30V8" w={8} />
      <path className="t" d="M176 50H190M176 70H190M176 90H190" />
      <Arrow d="M256 28V82" x={256} y={94} angle={90} />
      <Arrow d="M90 128C66 108 66 68 96 50" x={104} y={46} angle={-30} />
    </>
  ),
  'tubeless-dipstick': (
    <>
      <Band cx={200} cy={-120} r1={300} r2={350} dark />
      <path className="arrow-fill" d="M110 198Q200 232 290 198Q200 250 110 198Z" />
      <Fat d="M200 194V62" w={18} />
      <rect className="cut" x={197} y={24} width={6} height={198} />
      <path className="arrow" d="M200 184V218" strokeWidth={4} />
      <Arrow d="M252 48V104" x={252} y={116} angle={90} />
    </>
  ),
  'tubeless-hole': (
    <>
      <Band cx={200} cy={-170} r1={300} r2={360} dark />
      <circle className="cut" cx={200} cy={172} r={8} />
      <path className="arrow" d="M200 196V226M170 190L150 220M230 190L250 220" />
    </>
  ),
  'tubeless-plug': (
    <>
      <Band cx={200} cy={430} r1={290} r2={350} dark />
      <Fat d="M200 60V112" w={9} />
      <Fat d="M120 46H280" w={24} dark />
      <path className="arrow" d="M176 136C190 118 210 118 224 136" />
      <Arrow d="M320 68V118" x={320} y={130} angle={90} />
    </>
  ),
  'light-aim': (
    <>
      <Fat d="M44 236H376" w={5} dark />
      <Fat d="M60 200V72" w={14} />
      <circle className="f" cx={90} cy={60} r={30} />
      <path className="l" d="M104 34V86" />
      <path className="arrow" d="M126 60L360 226" strokeDasharray="6 6" />
      <path className="arrow" d="M126 80L270 226" />
      <path className="t" d="M126 60H360" strokeDasharray="3 5" />
      <path className="arrow" d="M330 38L356 64M356 38L330 64" />
    </>
  ),
  'dynamo-wire': (
    <>
      <Ring cx={300} cy={190} r={46} cls="f" />
      <Ring cx={300} cy={190} r={14} cls="f2" />
      <path className="l heavy" d="M286 150C240 110 170 110 124 60" />
      <circle className="f" cx={92} cy={54} r={34} />
      <path className="l" d="M110 26V82" />
      <path className="l heavy" d="M74 84C60 150 50 200 40 232" strokeDasharray="7 5" />
      <rect className="f2" x={22} y={230} width={38} height={22} rx={4} />
      <Arrow d="M240 90C218 88 198 82 178 70" x={170} y={66} angle={-150} />
    </>
  ),
  'dynamo-check': (
    <>
      <rect className="f2" x={56} y={92} width={120} height={76} rx={6} />
      <rect className="f" x={230} y={92} width={84} height={76} rx={6} />
      <path className="l heavy" d="M314 112C350 112 350 60 392 60M314 148C350 148 350 200 392 200" />
      <rect className="f" x={176} y={108} width={28} height={12} />
      <rect className="f" x={176} y={140} width={28} height={12} />
      <Arrow d="M288 130H216" x={208} y={130} angle={180} />
      <path className="arrow" d="M96 50L116 72L150 32" />
    </>
  ),
});

export function GuideDrawing({ id, label, lang = 'en' }: { id: string; label?: string; lang?: Locale }) {
  const art =
    id === 'pad-wear' ? (
      <>
        <rect className="f2" x={50} y={150} width={130} height={18} rx={2} />
        <rect className="f" x={50} y={86} width={130} height={64} />
        <rect className="f2" x={220} y={150} width={130} height={18} rx={2} />
        <rect className="f" x={220} y={140} width={130} height={10} />
        <path className="l" d="M90 54L106 70L140 32" />
        <path className="arrow" d="M268 92L302 126M302 92L268 126" />
        <Label x={115} y={200}>
          &gt; 1 mm
        </Label>
        <Label x={285} y={200}>
          {fmt('≈ 0.5 mm', lang)}
        </Label>
      </>
    ) : (
      guideArt[id]
    );
  return (
    <svg
      className="tool-svg"
      viewBox={VIEW_BOX}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    >
      {art}
    </svg>
  );
}
