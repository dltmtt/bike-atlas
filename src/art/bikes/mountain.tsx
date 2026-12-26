import type { BikeSpec } from '../build';
import { buildScenes } from '../build';
import type { Scene, SceneItem } from '../types';
import {
  Bell,
  FrontLight,
  arc,
  BarrelAdjuster,
  BottleCage,
  JockeyWheels,
  Nipples,
  RimTape,
  ThruAxle,
  ValveStem,
  BottomBracket,
  Caliper,
  Cassette,
  CrankArm,
  Fat,
  Hanger,
  Hub,
  InnerTube,
  KnobbyTire,
  Pads,
  RearDerailleur,
  Rim,
  Ring,
  Rotor,
  SaddleShape,
  Spokes,
  Tube,
  Band,
} from '../shapes';

const REAR: [number, number] = [-440, -30];
const FRONT: [number, number] = [775, -30];

const wheel = (cx: number, cy: number): SceneItem[] => [
  { part: 'spokes', node: <Spokes cx={cx} cy={cy} /> },
  { part: 'rim', node: <Rim cx={cx} cy={cy} /> },
  { part: 'tire', node: <KnobbyTire cx={cx} cy={cy} /> },
  { part: 'inner-tube', node: <InnerTube cx={cx} cy={cy} hidden /> },
  { part: 'rim-tape', node: <RimTape cx={cx} cy={cy} hidden /> },
  { part: 'spoke-nipples', node: <Nipples cx={cx} cy={cy} /> },
  { part: 'valve', node: <ValveStem cx={cx} cy={cy} /> },
];

const chainPath =
  'M0 -72L-440 -76A46 46 0 0 0 -440 16L-420 36A15 15 0 0 1 -414 50L-404 128A15 15 0 0 0 -388 146L0 72A72 72 0 0 0 0 -72Z';

const frame = (
  <>
    <Fat d="M-440 -30L-60 -60" w={22} />
    <Tube a={REAR} b={[-150, -310]} w={15} />
    <Tube a={[0, 0]} b={[-125, -470]} w={36} />
    <Fat d="M452 -590C300 -520 60 -440 -110 -420" w={40} />
    <Fat d="M480 -540C340 -400 140 -170 12 -12" w={56} />
    <Tube a={[450, -620]} b={[501, -511]} w={52} />
    <path className="f" d="M-160 -326L-96 -410L-30 -372L-130 -296Z" />
    <Ring cx={-60} cy={-60} r={17} cls="f2" />
    <Ring cx={-150} cy={-310} r={12} cls="f2" />
    <Ring cx={-96} cy={-394} r={12} cls="f2" />
    <Ring cx={0} cy={0} r={32} cls="f" />
    <Ring cx={REAR[0]} cy={REAR[1]} r={22} cls="f" />
  </>
);

const suspensionFork = (
  <>
    <Fat d="M508 -490L628 -230" w={26} />
    <path className="f2" d="M476 -486L538 -516L552 -486L492 -458Z" />
    <Fat d="M612 -265L784 -38" w={44} dark />
    <path className="t" d="M620 -250L640 -262" />
    <Ring cx={FRONT[0]} cy={FRONT[1]} r={12} cls="f" />
  </>
);

const headset = (
  <>
    <path className="f2" d="M424 -612L474 -634L482 -618L432 -596Z" />
    <path className="f2" d="M474 -510L526 -532L534 -516L482 -494Z" />
  </>
);

const dropper = (
  <>
    <Tube a={[-125, -470]} b={[-140, -530]} w={36} />
    <Tube a={[-140, -530]} b={[-168, -652]} w={20} />
    <path className="f2" d="M-158 -540L-120 -550L-116 -526L-152 -516Z" />
  </>
);

const stem = (
  <>
    <Tube a={[450, -622]} b={[432, -660]} w={28} />
    <Tube a={[432, -660]} b={[500, -680]} w={30} />
    <Ring cx={500} cy={-680} r={22} cls="f" />
  </>
);

const bar = <Fat d="M500 -680C480 -720 440 -736 398 -734" w={18} />;
const grip = <Fat d="M420 -736L340 -730" w={28} dark />;
const brakeLever = (
  <path
    className="f2"
    d="M468 -732C460 -700 430 -684 372 -686C362 -686 362 -696 372 -698C410 -700 436 -712 452 -742Z"
  />
);
const shifter = (
  <>
    <rect className="f" x={408} y={-770} width={38} height={26} rx={7} />
    <path className="f2" d="M416 -770L400 -796L412 -802L432 -770Z" />
  </>
);

const items: SceneItem[] = [
  { part: 'mudguards', node: <Fat d={arc(REAR[0], REAR[1], 368, -85, -170)} w={8} /> },
  { part: 'mudguards', node: <Fat d={arc(FRONT[0], FRONT[1], 368, -70, -170)} w={8} /> },
  { part: 'disc-rotor', node: <Rotor cx={REAR[0]} cy={REAR[1]} r={88} /> },
  { part: 'disc-rotor', node: <Rotor cx={FRONT[0]} cy={FRONT[1]} r={100} /> },
  ...wheel(...REAR),
  ...wheel(...FRONT),
  { part: 'dynamo-hub', node: <Ring cx={FRONT[0]} cy={FRONT[1]} r={44} cls="f" /> },
  { part: 'hub', node: <Hub cx={REAR[0]} cy={REAR[1]} /> },
  { part: 'hub', node: <Hub cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'brake-caliper', node: <Caliper x={-385} y={-95} rotate={-12} /> },
  { part: 'brake-caliper', node: <Caliper x={700} y={-96} rotate={-48} /> },
  { part: 'brake-pads', node: <Pads x={-385} y={-95} rotate={-12} hidden /> },
  { part: 'brake-pads', node: <Pads x={700} y={-96} rotate={-48} hidden /> },
  { part: 'crankset', node: <Tube a={[0, 0]} b={[-132, -110]} w={24} /> },
  { part: 'pedals', node: <rect className="f2" x={-186} y={-124} width={108} height={28} rx={7} /> },
  { part: 'frame', node: frame },
  { part: 'bottle-cage', node: <BottleCage x={270} y={-388} angle={-48} /> },
  {
    part: 'rear-shock',
    node: (
      <>
        <Fat d="M-44 -350L60 -290" w={13} />
        <Fat d="M40 -302L170 -228" w={38} dark />
        <Ring cx={-44} cy={-350} r={13} cls="f" />
        <Ring cx={172} cy={-228} r={13} cls="f" />
      </>
    ),
  },
  {
    part: 'cassette',
    node: (
      <g>
        <Ring cx={REAR[0]} cy={REAR[1]} r={72} cls="f2" dash="7 3" />
        <Cassette cx={REAR[0]} cy={REAR[1]} />
      </g>
    ),
  },
  { part: 'derailleur-hanger', node: <Hanger x={-36} y={40} /> },
  { part: 'dropper-post', node: dropper },
  { part: 'seatpost-clamp', node: <path className="f2" d="M-148 -470L-104 -481L-99 -458L-143 -447Z" /> },
  { part: 'saddle', node: <SaddleShape x={28} y={22} /> },
  { part: 'suspension-fork', node: suspensionFork },
  { part: 'headset', node: headset },
  { part: 'stem', node: stem },
  { part: 'handlebar', node: bar },
  {
    part: 'brake-line',
    node: (
      <>
        <path className="l heavy" d="M442 -700C490 -600 620 -420 690 -120" />
        <path className="dash" d="M462 -560C330 -420 130 -180 20 -40L-350 -105" />
        <path className="l heavy" d="M436 -704C420 -650 440 -590 462 -560" />
      </>
    ),
  },
  {
    part: 'shift-cable',
    node: (
      <>
        <path className="l heavy" d="M420 -748C380 -670 420 -600 440 -536" />
        <path className="dash" d="M440 -536C300 -390 110 -150 -10 -30L-400 -30" />
      </>
    ),
  },
  { part: 'grips', node: grip },
  { part: 'brake-lever', node: brakeLever },
  { part: 'shifter', node: shifter },
  { part: 'bell', node: <Bell x={455} y={-756} /> },
  { part: 'lights', node: <rect className="f2" x={-176} y={-512} width={24} height={36} rx={6} /> },
  { part: 'lights', node: <FrontLight x={548} y={-724} from={[500, -680]} /> },
  { part: 'bottom-bracket', node: <BottomBracket /> },
  {
    part: 'chainrings',
    node: (
      <>
        <Band cx={0} cy={0} r1={56} r2={72} dark />
        <Ring cx={0} cy={0} r={72} cls="teeth" dash="8 4" />
      </>
    ),
  },
  {
    part: 'chain',
    node: (
      <>
        <path className="o" d={chainPath} strokeWidth={10} strokeLinejoin="round" />
        <path className="links" d={chainPath} strokeWidth={6} strokeDasharray="9 4" />
      </>
    ),
  },
  {
    part: 'rear-derailleur',
    node: (
      <>
        <RearDerailleur x={-30} y={44} pulleys={false} />
      </>
    ),
  },
  { part: 'jockey-wheels', node: <JockeyWheels x={-30} y={44} /> },
  { part: 'barrel-adjuster', node: <BarrelAdjuster x={-30} y={44} /> },
  { part: 'thru-axle', node: <ThruAxle cx={REAR[0]} cy={REAR[1]} /> },
  { part: 'thru-axle', node: <ThruAxle cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'crankset', node: <CrankArm angle={40} length={170} /> },
  { part: 'pedals', node: <rect className="f2" x={76} y={96} width={108} height={28} rx={7} /> },
];

const spec: BikeSpec = {
  id: 'mountain',
  whole: [-1030, -960, 2330, 1430],
  wholePins: {
    mudguards: [610, -480],
    lights: [800, -760],
    bell: [590, -910],
    'dynamo-hub': [1070, 420],
    'seatpost-clamp': [-300, -560],
    'bottle-cage': [310, -500],
    'jockey-wheels': [-330, 420],
    'barrel-adjuster': [-960, 60],
    valve: [520, -330],
    'rim-tape': [1240, 400],
    'spoke-nipples': [510, 380],
    'thru-axle': [530, -130],
    frame: [120, -620],
    'rear-shock': [130, -380],
    'suspension-fork': [860, -480],
    headset: [700, -690],
    'dropper-post': [-40, -820],
    saddle: [-420, -860],
    stem: [680, -840],
    handlebar: [480, -900],
    grips: [150, -800],
    'brake-lever': [230, -690],
    shifter: [270, -900],
    pedals: [330, 270],
    crankset: [200, 370],
    chainrings: [-150, -150],
    'bottom-bracket': [60, 400],
    chain: [-170, 400],
    cassette: [-960, -280],
    'rear-derailleur': [-500, 420],
    'derailleur-hanger': [-960, 260],
    'shift-cable': [420, -220],
    'disc-rotor': [1000, -470],
    'brake-caliper': [340, -60],
    'brake-pads': [370, 90],
    'brake-line': [760, -600],
    tire: [1240, -320],
    'inner-tube': [1250, -60],
    rim: [1240, 230],
    spokes: [900, 410],
    hub: [640, 410],
  },
  items,
  anchors: {
    mudguards: [591, -349],
    lights: [548, -724],
    bell: [455, -756],
    'dynamo-hub': [807, -12],
    'seatpost-clamp': [-123, -464],
    'bottle-cage': [270, -388],
    'jockey-wheels': [-398, 118],
    'barrel-adjuster': [-396, 13],
    valve: [676, -302],
    'rim-tape': [1028, 116],
    'spoke-nipples': [728, 256],
    'thru-axle': [775, -30],
    frame: [220, -490],
    'rear-shock': [110, -262],
    'suspension-fork': [660, -200],
    headset: [440, -620],
    'dropper-post': [-154, -600],
    saddle: [-250, -700],
    stem: [470, -670],
    handlebar: [460, -722],
    grips: [372, -734],
    'brake-lever': [400, -692],
    shifter: [414, -790],
    pedals: [130, 110],
    crankset: [70, 58],
    chainrings: [-60, -24],
    'bottom-bracket': [0, 22],
    chain: [-200, 110],
    cassette: [-440, -94],
    'rear-derailleur': [-400, 100],
    'derailleur-hanger': [-442, 8],
    'shift-cable': [250, -280],
    'disc-rotor': [856, -40],
    'brake-caliper': [700, -96],
    'brake-pads': [690, -84],
    'brake-line': [570, -390],
    tire: [1030, -250],
    'inner-tube': [1097, 60],
    rim: [1000, 170],
    spokes: [775, 130],
    hub: [775, -10],
  },
  areas: [
    {
      id: 'frame',
      zoomPins: {
        'seatpost-clamp': [-330, -500],
        'bottle-cage': [140, -300],
        frame: [210, -640],
        headset: [620, -760],
        'dropper-post': [-30, -720],
        saddle: [-470, -800],
      },
      explodedPins: {
        'seatpost-clamp': [-350, -560],
        'bottle-cage': [60, -300],
        frame: [240, -700],
        headset: [600, -880],
        'dropper-post': [-20, -800],
        saddle: [-560, -1040],
      },
      parts: ['frame', 'headset', 'dropper-post', 'saddle', 'seatpost-clamp', 'bottle-cage'],
      zoom: [-520, -860, 1220, 930],
      exploded: [-650, -1120, 1400, 1240],
      moves: {
        'seatpost-clamp': [-20, -60],
        'bottle-cage': [-70, 20],
        headset: [-50, -110],
        'dropper-post': [-30, -130],
        saddle: [-60, -250],
      },
      explodedNodes: {
        headset: (
          <>
            <path className="f2" d="M424 -612L474 -634L482 -618L432 -596Z" />
            <path className="f2" d="M474 -510L526 -532L534 -516L482 -494Z" transform="translate(76 162)" />
          </>
        ),
      },
    },
    {
      id: 'suspension',
      zoomPins: { 'suspension-fork': [860, -330], 'rear-shock': [90, -480] },
      explodedPins: { 'suspension-fork': [1000, -320], 'rear-shock': [120, -640] },
      parts: ['suspension-fork', 'rear-shock'],
      zoom: [-240, -720, 1180, 820],
      exploded: [-240, -720, 1340, 890],
      moves: { 'suspension-fork': [150, 40], 'rear-shock': [-40, -170] },
      explodedNodes: {
        'suspension-fork': (
          <>
            <Tube a={[450, -620]} b={[501, -511]} w={28} />
            {suspensionFork}
          </>
        ),
      },
    },
    {
      id: 'cockpit',
      zoomPins: {
        stem: [630, -620],
        handlebar: [560, -820],
        grips: [270, -800],
        'brake-lever': [280, -620],
        shifter: [400, -835],
      },
      explodedPins: {
        stem: [800, -530],
        handlebar: [330, -900],
        grips: [120, -950],
        'brake-lever': [130, -530],
        shifter: [740, -950],
      },
      parts: ['stem', 'handlebar', 'grips', 'brake-lever', 'shifter'],
      zoom: [230, -860, 450, 300],
      exploded: [60, -1000, 800, 520],
      moves: {
        stem: [170, 70],
        handlebar: [30, -60],
        grips: [-170, -80],
        'brake-lever': [-100, 100],
        shifter: [120, -130],
      },
    },
    {
      id: 'drivetrain',
      zoomPins: {
        'jockey-wheels': [-340, 290],
        'barrel-adjuster': [-380, -205],
        pedals: [220, 280],
        crankset: [90, 300],
        chainrings: [130, -170],
        'bottom-bracket': [-70, 295],
        chain: [-230, 290],
        cassette: [-550, -200],
        'rear-derailleur': [-560, 270],
        'derailleur-hanger': [-560, 70],
        'shift-cable': [-200, -200, -200, -30],
      },
      explodedPins: {
        'jockey-wheels': [-690, 380],
        'barrel-adjuster': [-250, -320],
        pedals: [590, 320],
        crankset: [830, -100],
        chainrings: [230, -340],
        'bottom-bracket': [230, 120],
        chain: [-190, 410],
        cassette: [-620, -340],
        'rear-derailleur': [-670, 300],
        'derailleur-hanger': [-670, 60],
        'shift-cable': [240, -700],
      },
      parts: [
        'pedals',
        'crankset',
        'chainrings',
        'bottom-bracket',
        'chain',
        'cassette',
        'rear-derailleur',
        'derailleur-hanger',
        'shift-cable',
        'jockey-wheels',
        'barrel-adjuster',
      ],
      zoom: [-600, -240, 860, 570],
      exploded: [-730, -760, 1660, 1200],
      moves: {
        'jockey-wheels': [-160, 220],
        'barrel-adjuster': [60, -230],
        pedals: [270, 20],
        crankset: [480, -120],
        chainrings: [290, -100],
        'bottom-bracket': [130, -40],
        chain: [10, 220],
        cassette: [0, -130],
        'rear-derailleur': [-120, 80],
        'derailleur-hanger': [-130, -10],
        'shift-cable': [-10, -180],
      },
      detached: ['shift-cable'],
      explodedNodes: {
        'shift-cable': <path className="l heavy" d="M60 -300C130 -370 200 -310 250 -280C320 -240 380 -270 430 -310" />,
      },
    },
    {
      id: 'brakes',
      zoomPins: {
        'disc-rotor': [960, 100],
        'brake-caliper': [960, -210],
        'brake-pads': [420, -30],
        'brake-line': [780, -480],
      },
      parts: ['disc-rotor', 'brake-caliper', 'brake-pads', 'brake-line'],
      zoom: [-640, -740, 1660, 960],
      exploded: [0, 0, 1200, 800],
      moves: {},
    },
    {
      id: 'accessories',
      zoomPins: { mudguards: [610, -480], lights: [800, -760], bell: [590, -910], 'dynamo-hub': [1070, 420] },
      explodedPins: { mudguards: [400, -500], lights: [880, -780], bell: [760, -900], 'dynamo-hub': [1000, 100] },
      parts: ['mudguards', 'lights', 'bell', 'dynamo-hub'],
      zoom: [-1030, -960, 2330, 1430],
      exploded: [300, -950, 1000, 1100],
      moves: { bell: [170, -60], lights: [170, 60], 'dynamo-hub': [0, -40] },
      explodedNodes: {
        lights: (
          <>
            <rect className="f2" x={-176} y={-512} width={24} height={36} rx={6} />
            <FrontLight x={548} y={-724} from={[500, -680]} />
          </>
        ),
      },
    },
    {
      id: 'wheels',
      zoomPins: {
        valve: [430, -400],
        'rim-tape': [1140, 350],
        'spoke-nipples': [560, 340],
        'thru-axle': [370, -250],
        tire: [1220, -360],
        'inner-tube': [1240, -40],
        rim: [1230, 250],
        spokes: [420, 300],
        hub: [370, -30],
      },
      parts: ['tire', 'inner-tube', 'rim', 'spokes', 'hub', 'valve', 'rim-tape', 'spoke-nipples', 'thru-axle'],
      zoom: [320, -440, 960, 820],
      exploded: [0, 0, 1900, 860],
      moves: {},
    },
  ],
};

export function mountainScenes(sharedWheels: Scene, sharedBrakes: Scene) {
  const mtbWheels: Scene = {
    ...sharedWheels,
    items: sharedWheels.items.map((item) =>
      item.part === 'tire' ? { ...item, node: <KnobbyTire cx={170} cy={450} sx={0.34} /> } : item,
    ),
  };
  return buildScenes({ ...spec, sharedExploded: { wheels: mtbWheels, brakes: sharedBrakes } });
}
