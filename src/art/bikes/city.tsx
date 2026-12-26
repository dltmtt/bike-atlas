import type { BikeSpec } from '../build';
import { buildScenes } from '../build';
import type { SceneItem } from '../types';
import {
  BarrelAdjuster,
  BottleCage,
  ThruAxle,
  Nipples,
  RimTape,
  ValveStem,
  Fat,
  Hub,
  InnerTube,
  Pedal,
  Rim,
  Ring,
  Spokes,
  Tire,
  Tube,
  arc,
  BottomBracket,
  Chainrings,
  CrankArm,
} from '../shapes';

const REAR: [number, number] = [-440, -60];
const FRONT: [number, number] = [640, -60];

const wheel = (cx: number, cy: number): SceneItem[] => [
  { part: 'spokes', node: <Spokes cx={cx} cy={cy} /> },
  { part: 'rim', node: <Rim cx={cx} cy={cy} /> },
  { part: 'tire', node: <Tire cx={cx} cy={cy} /> },
  { part: 'inner-tube', node: <InnerTube cx={cx} cy={cy} hidden /> },
  { part: 'rim-tape', node: <RimTape cx={cx} cy={cy} hidden /> },
  { part: 'spoke-nipples', node: <Nipples cx={cx} cy={cy} /> },
  { part: 'valve', node: <ValveStem cx={cx} cy={cy} /> },
];

const chainPath = 'M0 -85L-440 -96A36 36 0 0 0 -440 -24L0 85A85 85 0 0 0 0 -85Z';

const frame = (
  <>
    <Tube a={REAR} b={[-145, -470]} w={13} />
    <Tube a={REAR} b={[-6, -2]} w={17} />
    <Fat d="M440 -590C300 -490 10 -380 -104 -340" w={25} />
    <Fat d="M456 -545C320 -400 120 -180 10 -10" w={42} />
    <Tube a={[0, 0]} b={[-170, -540]} w={32} />
    <Tube a={[420, -650]} b={[470, -520]} w={46} />
    <Ring cx={0} cy={0} r={28} cls="f" />
    <Ring cx={REAR[0]} cy={REAR[1]} r={20} cls="f" />
  </>
);

const fork = (
  <>
    <path
      className="f"
      d="M448 -514L494 -528C514 -430 572 -200 655 -70A17 17 0 0 1 626 -52C552 -170 472 -400 448 -514Z"
    />
    <Ring cx={FRONT[0]} cy={FRONT[1]} r={10} cls="f2" />
  </>
);

const headset = (
  <>
    <path className="f2" d="M395 -644L442 -662L448 -646L401 -628Z" />
    <path className="f2" d="M446 -512L494 -530L500 -514L452 -496Z" />
  </>
);

const seatpost = <Tube a={[-170, -540]} b={[-214, -668]} w={24} />;

const saddle = (
  <>
    <path
      className="l heavy"
      d="M-290 -672C-292 -650 -268 -652 -270 -630M-250 -672C-252 -650 -228 -652 -230 -630"
      transform="translate(0 -6)"
    />
    <path className="f2" d="M-232 -684L-196 -684L-198 -662L-230 -662Z" />
    <path
      className="f"
      d="M-360 -708C-350 -740 -260 -745 -190 -722C-155 -712 -125 -708 -112 -700C-104 -694 -110 -684 -122 -684C-180 -676 -250 -672 -320 -672C-352 -672 -370 -690 -360 -708Z"
    />
  </>
);

const stem = (
  <>
    <Tube a={[420, -652]} b={[396, -720]} w={25} />
    <Tube a={[396, -722]} b={[452, -738]} w={26} />
    <Ring cx={452} cy={-738} r={20} cls="f" />
  </>
);

const bar = <Fat d="M452 -738C430 -786 370 -800 300 -788" w={18} />;
const grip = <Fat d="M352 -797L272 -784" w={27} dark />;
const brakeLever = (
  <path
    className="f2"
    d="M404 -786C380 -762 340 -748 296 -744C288 -744 288 -753 296 -755C330 -762 362 -774 388 -796Z"
  />
);
const shifter = (
  <>
    <rect className="f" x={366} y={-812} width={32} height={42} rx={8} transform="rotate(-12 382 -790)" />
    <Ring cx={382} cy={-790} r={9} cls="f2" />
  </>
);

const frontBrake = (
  <>
    <Fat d="M516 -290L486 -410" w={11} />
    <Ring cx={516} cy={-298} r={9} cls="f" />
    <path className="l heavy" d="M486 -410H520" />
  </>
);
const rearBrake = (
  <>
    <Fat d="M-288 -286L-238 -392" w={11} />
    <Ring cx={-282} cy={-298} r={9} cls="f" />
    <path className="l heavy" d="M-238 -392L-210 -378" />
  </>
);
const frontPad = (
  <rect className="f2" x={504} y={-366} width={46} height={16} rx={3} transform="rotate(-22 527 -358)" />
);
const rearPad = (
  <rect className="f2" x={-296} y={-338} width={46} height={16} rx={3} transform="rotate(35 -273 -330)" />
);

const items: SceneItem[] = [
  { part: 'mudguards', node: <Fat d={arc(REAR[0], REAR[1], 366, -55, -205)} w={9} /> },
  { part: 'mudguards', node: <path className="t" d="M-440 -60L-760 120M-440 -60L-640 -370" /> },
  { part: 'mudguards', node: <Fat d={arc(FRONT[0], FRONT[1], 366, -35, -215)} w={9} /> },
  { part: 'mudguards', node: <path className="t" d="M640 -60L340 150M640 -60L940 -270" /> },
  ...wheel(...REAR),
  ...wheel(...FRONT),
  { part: 'dynamo-hub', node: <Ring cx={FRONT[0]} cy={FRONT[1]} r={44} cls="f" /> },
  { part: 'hub', node: <Hub cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'thru-axle', node: <ThruAxle cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'rack', node: <Fat d="M-240 -446H-660" w={13} dark /> },
  {
    part: 'rack',
    node: (
      <path className="l heavy" d="M-440 -60L-300 -440M-440 -60L-440 -440M-440 -60L-580 -440M-250 -446L-150 -470" />
    ),
  },
  { part: 'kickstand', node: <Fat d="M-180 -34L-236 272" w={13} dark /> },
  { part: 'rim-brake', node: rearBrake },
  { part: 'rim-brake-pads', node: rearPad },
  { part: 'crankset', node: <Tube a={[0, 0]} b={[-132, -110]} w={22} /> },
  { part: 'pedals', node: <Pedal x={-132} y={-110} /> },
  { part: 'frame', node: frame },
  { part: 'bottle-cage', node: <BottleCage x={190} y={-305} angle={-50} /> },
  { part: 'seatpost', node: seatpost },
  { part: 'seatpost-clamp', node: <path className="f2" d="M-190 -532L-148 -544L-143 -526L-185 -514Z" /> },
  { part: 'saddle', node: saddle },
  { part: 'fork', node: fork },
  { part: 'rim-brake', node: frontBrake },
  { part: 'rim-brake-pads', node: frontPad },
  { part: 'headset', node: headset },
  { part: 'stem', node: stem },
  { part: 'handlebar', node: bar },
  {
    part: 'brake-line',
    node: (
      <>
        <path className="l heavy" d="M394 -770C400 -650 520 -560 505 -412" />
        <path className="dash" d="M392 -772C340 -640 -60 -420 -220 -384" />
      </>
    ),
  },
  {
    part: 'shift-cable',
    node: (
      <>
        <path className="l heavy" d="M378 -772C380 -690 420 -600 436 -548" />
        <path className="dash" d="M436 -548C300 -390 110 -170 0 -30L-410 -70" />
      </>
    ),
  },
  { part: 'grips', node: grip },
  { part: 'brake-lever', node: brakeLever },
  { part: 'shifter', node: shifter },
  { part: 'barrel-adjuster', node: <BarrelAdjuster x={770} y={-735} /> },
  {
    part: 'bell',
    node: (
      <>
        <Ring cx={430} cy={-812} r={15} cls="f" />
        <rect className="f2" x={424} y={-800} width={12} height={12} />
      </>
    ),
  },
  { part: 'lights', node: <rect className="f2" x={-692} y={-458} width={32} height={24} rx={6} /> },
  {
    part: 'lights',
    node: (
      <>
        <path className="l heavy" d="M470 -520L530 -560" />
        <circle className="f" cx={548} cy={-570} r={24} />
        <path className="l" d="M560 -590V-550" />
      </>
    ),
  },
  { part: 'bottom-bracket', node: <BottomBracket /> },
  {
    part: 'hub-gear',
    node: (
      <>
        <Ring cx={REAR[0]} cy={REAR[1]} r={52} cls="f" />
        <Ring cx={REAR[0]} cy={REAR[1]} r={38} cls="f2" dash="7 3" />
        <Ring cx={REAR[0]} cy={REAR[1]} r={12} cls="f" />
      </>
    ),
  },
  { part: 'chainrings', node: <Chainrings85 /> },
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
    part: 'chain-guard',
    node: (
      <path
        className="f"
        d="M108 -30A112 112 0 0 0 0 -112L-470 -112Q-498 -108 -498 -70L-452 -70Q-452 -84 -440 -84L0 -80A80 80 0 0 1 76 -22Z"
      />
    ),
  },
  { part: 'crankset', node: <CrankArm angle={40} /> },
  { part: 'pedals', node: <Pedal x={132} y={110} /> },
];

function Chainrings85() {
  return (
    <g transform="scale(0.84)">
      <Chainrings />
    </g>
  );
}

const spec: BikeSpec = {
  id: 'city',
  whole: [-1000, -950, 2180, 1350],
  wholePins: {
    'bottle-cage': [120, -380],
    'thru-axle': [390, 120],
    'barrel-adjuster': [340, -680],
    'dynamo-hub': [930, 360],
    'seatpost-clamp': [-390, -600],
    valve: [310, -500],
    'rim-tape': [1100, 320],
    'spoke-nipples': [790, 360],
    bell: [620, -910],
    frame: [230, -640],
    fork: [840, -470],
    headset: [650, -720],
    seatpost: [-60, -760],
    saddle: [-400, -860],
    stem: [620, -830],
    handlebar: [480, -910],
    grips: [140, -880],
    'brake-lever': [130, -760],
    shifter: [330, -910],
    pedals: [330, 230],
    crankset: [210, 340],
    chainrings: [170, -170],
    'bottom-bracket': [60, 350],
    chain: [-300, 340],
    'hub-gear': [-640, 340],
    'shift-cable': [40, -270],
    'rim-brake': [330, -400],
    'rim-brake-pads': [770, -540],
    'brake-line': [40, -640],
    tire: [1060, -430],
    'inner-tube': [1130, -80],
    rim: [1100, 190],
    spokes: [640, 350],
    hub: [470, 320],
    mudguards: [270, -90],
    rack: [-680, -640],
    kickstand: [-100, 340],
    'chain-guard': [-250, -240],
    lights: [740, -600],
  },
  items,
  anchors: {
    'bottle-cage': [190, -305],
    'thru-axle': [640, -60],
    'barrel-adjuster': [402, -766],
    'dynamo-hub': [672, -40],
    'seatpost-clamp': [-166, -529],
    valve: [541, -342],
    'rim-tape': [893, 86],
    'spoke-nipples': [593, 226],
    bell: [430, -812],
    frame: [170, -430],
    fork: [560, -250],
    headset: [412, -654],
    seatpost: [-192, -606],
    saddle: [-250, -722],
    stem: [412, -726],
    handlebar: [430, -772],
    grips: [300, -788],
    'brake-lever': [330, -756],
    shifter: [382, -800],
    pedals: [132, 110],
    crankset: [70, 58],
    chainrings: [-50, -50],
    'bottom-bracket': [0, 20],
    chain: [-220, 45],
    'hub-gear': [-440, -20],
    'shift-cable': [250, -310],
    'rim-brake': [500, -370],
    'rim-brake-pads': [527, -358],
    'brake-line': [-27, -459],
    tire: [820, -320],
    'inner-tube': [958, 0],
    rim: [900, 100],
    spokes: [640, 140],
    hub: [640, -60],
    mudguards: [350, -275],
    rack: [-480, -446],
    kickstand: [-210, 130],
    'chain-guard': [-200, -100],
    lights: [548, -570],
  },
  areas: [
    {
      id: 'frame',
      zoomPins: {
        'bottle-cage': [60, -200],
        'seatpost-clamp': [-400, -480],
        frame: [130, -640],
        fork: [690, -330],
        headset: [250, -740],
        seatpost: [-30, -700],
        saddle: [-480, -800],
      },
      explodedPins: {
        'bottle-cage': [0, -200],
        'seatpost-clamp': [-400, -640],
        frame: [230, -640],
        fork: [830, -130],
        headset: [560, -880],
        seatpost: [-20, -800],
        saddle: [-540, -1030],
      },
      parts: ['frame', 'fork', 'headset', 'seatpost', 'saddle', 'seatpost-clamp', 'bottle-cage'],
      zoom: [-560, -860, 1340, 880],
      exploded: [-620, -1090, 1530, 1400],
      moves: {
        'bottle-cage': [-60, -30],
        'seatpost-clamp': [-25, -70],
        fork: [70, 190],
        headset: [-38, -100],
        seatpost: [-44, -140],
        saddle: [-70, -220],
      },
      explodedNodes: {
        fork: (
          <>
            <Tube a={[420, -650]} b={[470, -520]} w={26} />
            {fork}
          </>
        ),
        headset: (
          <>
            <path className="f2" d="M395 -644L442 -662L448 -646L401 -628Z" />
            <path className="f2" d="M446 -512L494 -530L500 -514L452 -496Z" transform="translate(66 176)" />
          </>
        ),
      },
    },
    {
      id: 'cockpit',
      zoomPins: {
        'barrel-adjuster': [440, -620],
        grips: [205, -700],
        'brake-lever': [230, -630],
        shifter: [320, -850],
        handlebar: [500, -850],
        stem: [570, -680],
      },
      explodedPins: {
        'barrel-adjuster': [760, -700],
        stem: [150, -540],
        handlebar: [480, -960],
        grips: [130, -970],
        'brake-lever': [700, -540],
        shifter: [740, -960],
      },
      parts: ['stem', 'handlebar', 'grips', 'brake-lever', 'shifter', 'barrel-adjuster'],
      zoom: [160, -880, 480, 310],
      exploded: [40, -1010, 780, 520],
      moves: {
        'barrel-adjuster': [260, -20],
        stem: [-130, 40],
        handlebar: [10, -40],
        grips: [-190, -90],
        'brake-lever': [180, 70],
        shifter: [170, -90],
      },
    },
    {
      id: 'drivetrain',
      zoomPins: {
        pedals: [225, 270],
        crankset: [110, 290],
        chainrings: [170, -190],
        'bottom-bracket': [-60, 285],
        chain: [-250, 285],
        'hub-gear': [-560, -190],
        'shift-cable': [-150, -205, -150, -45],
      },
      explodedPins: {
        pedals: [560, 300],
        crankset: [810, -100],
        chainrings: [240, -380],
        'bottom-bracket': [110, 190],
        chain: [-240, 390],
        'hub-gear': [-660, -300],
        'shift-cable': [240, -690],
      },
      parts: ['pedals', 'crankset', 'chainrings', 'bottom-bracket', 'chain', 'hub-gear', 'shift-cable'],
      zoom: [-600, -240, 860, 560],
      exploded: [-720, -760, 1620, 1180],
      moves: {
        pedals: [270, 20],
        crankset: [470, -120],
        chainrings: [290, -110],
        'bottom-bracket': [130, -40],
        chain: [-20, 210],
        'hub-gear': [-100, -150],
        'shift-cable': [-10, -160],
      },
      detached: ['shift-cable'],
      explodedNodes: {
        'shift-cable': <path className="l heavy" d="M60 -330C130 -400 200 -340 250 -310C320 -270 380 -300 430 -340" />,
      },
    },
    {
      id: 'brakes',
      zoomPins: { 'rim-brake': [650, -440], 'rim-brake-pads': [650, -300], 'brake-line': [-40, -700] },
      explodedPins: { 'rim-brake': [310, -260], 'rim-brake-pads': [840, -240], 'brake-line': [760, -610, 590, -560] },
      parts: ['rim-brake', 'rim-brake-pads', 'brake-line'],
      zoom: [-440, -840, 1160, 700],
      exploded: [230, -640, 680, 460],
      moves: { 'rim-brake': [-10, 0], 'rim-brake-pads': [140, 50], 'brake-line': [650, -60] },
      detached: ['brake-line'],
      explodedNodes: { 'brake-line': <path className="l heavy" d="M-220 -505C-140 -560 -40 -450 60 -505" /> },
    },
    {
      id: 'wheels',
      zoomPins: {
        'thru-axle': [230, 100],
        valve: [350, -440],
        'rim-tape': [1090, 250],
        'spoke-nipples': [490, 260],
        tire: [1090, -400],
        'inner-tube': [1100, -100],
        rim: [1100, 180],
        spokes: [320, 250],
        hub: [230, -60],
      },
      parts: ['tire', 'inner-tube', 'rim', 'spokes', 'hub', 'valve', 'rim-tape', 'spoke-nipples', 'thru-axle'],
      zoom: [180, -490, 960, 780],
      exploded: [0, 0, 1900, 860],
      moves: {},
    },
    {
      id: 'accessories',
      zoomPins: {
        'dynamo-hub': [860, 260],
        bell: [560, -780],
        mudguards: [300, -420],
        rack: [-720, -640],
        kickstand: [-100, 330],
        'chain-guard': [-60, -220],
        lights: [800, -660],
      },
      explodedPins: {
        'dynamo-hub': [800, 250],
        bell: [780, -920],
        mudguards: [130, -100],
        rack: [-950, -880],
        kickstand: [-500, 330],
        'chain-guard': [-380, -230],
        lights: [1000, -860],
      },
      parts: ['mudguards', 'rack', 'kickstand', 'chain-guard', 'lights', 'bell', 'dynamo-hub'],
      zoom: [-900, -860, 1960, 1240],
      exploded: [-1100, -980, 2300, 1400],
      moves: {
        'dynamo-hub': [-40, 160],
        bell: [300, -60],
        rack: [-120, -280],
        kickstand: [-60, 60],
        'chain-guard': [60, -250],
        lights: [220, -140],
      },
      explodedNodes: {
        mudguards: <Fat d={arc(FRONT[0], FRONT[1], 366, -35, -215)} w={9} />,
        lights: (
          <>
            <rect className="f2" x={-692} y={-458} width={32} height={24} rx={6} />
            <path className="l heavy" d="M470 -520L530 -560" />
            <circle className="f" cx={548} cy={-570} r={24} />
            <path className="l" d="M560 -590V-550" />
          </>
        ),
        rack: (
          <>
            <Fat d="M-240 -446H-660" w={13} dark />
            <path className="l heavy" d="M-440 -60L-300 -440M-440 -60L-440 -440M-440 -60L-580 -440" />
          </>
        ),
      },
    },
  ],
};

export function cityScenes(sharedWheels: import('../types').Scene) {
  return buildScenes({ ...spec, sharedExploded: { wheels: sharedWheels } });
}
