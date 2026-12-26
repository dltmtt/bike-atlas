import type { ReactNode } from 'react';
import {
  Bell,
  FrontLight,
  arc,
  Fat,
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
  ChainShape,
  Chainrings,
  CrankArm,
  FrontDerailleur,
  Hanger,
  Hub,
  HubSide,
  InnerTube,
  Pads,
  Pedal,
  RearDerailleur,
  Rim,
  Ring,
  Rotor,
  SaddleShape,
  SeatpostShape,
  Spokes,
  Tire,
  Tube,
  barShape,
  brakeLineVisible,
  forkShape,
  frameTubes,
  headsetShape,
  leverShape,
  shiftCableVisible,
  stemShape,
  tapeShape,
} from './shapes';
import type { AreaId } from '../data/schema';
import type { Scene, SceneItem, ScenePin } from './types';
import { cityScenes } from './bikes/city';
import { mountainScenes } from './bikes/mountain';

export type { Scene, SceneItem, ScenePin } from './types';

export const FAR_SIDE_PARTS = ['disc-rotor', 'brake-caliper', 'kickstand'];
export const HIDDEN_PARTS = ['inner-tube', 'brake-pads', 'rim-tape'];

const REAR: [number, number] = [-404, -70];
const FRONT: [number, number] = [581, -70];

const wheelItems = (cx: number, cy: number): SceneItem[] => [
  { part: 'spokes', node: <Spokes cx={cx} cy={cy} /> },
  { part: 'rim', node: <Rim cx={cx} cy={cy} /> },
  { part: 'tire', node: <Tire cx={cx} cy={cy} /> },
  { part: 'inner-tube', node: <InnerTube cx={cx} cy={cy} hidden /> },
  { part: 'rim-tape', node: <RimTape cx={cx} cy={cy} hidden /> },
  { part: 'spoke-nipples', node: <Nipples cx={cx} cy={cy} /> },
  { part: 'valve', node: <ValveStem cx={cx} cy={cy} /> },
];

/** Far-side brake parts are painted first, so they sit behind the wheels and the frame. */
const assembled: SceneItem[] = [
  { part: 'mudguards', node: <Fat d={arc(REAR[0], REAR[1], 354, -55, -205)} w={8} /> },
  { part: 'mudguards', node: <Fat d={arc(FRONT[0], FRONT[1], 354, -35, -215)} w={8} /> },
  { part: 'disc-rotor', node: <Rotor cx={REAR[0]} cy={REAR[1]} r={72} /> },
  { part: 'disc-rotor', node: <Rotor cx={FRONT[0]} cy={FRONT[1]} r={82} /> },
  ...wheelItems(...REAR),
  ...wheelItems(...FRONT),
  { part: 'dynamo-hub', node: <Ring cx={FRONT[0]} cy={FRONT[1]} r={44} cls="f" /> },
  { part: 'hub', node: <Hub cx={REAR[0]} cy={REAR[1]} /> },
  { part: 'hub', node: <Hub cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'brake-caliper', node: <Caliper x={-352} y={-123} rotate={-12} /> },
  { part: 'brake-caliper', node: <Caliper x={525} y={-122} rotate={-60} /> },
  { part: 'brake-pads', node: <Pads x={-352} y={-123} rotate={-12} hidden /> },
  { part: 'brake-pads', node: <Pads x={525} y={-122} rotate={-60} hidden /> },
  { part: 'crankset', node: <Tube a={[0, 0]} b={[-149, -86]} w={22} /> },
  { part: 'pedals', node: <Pedal x={-149} y={-86} /> },
  { part: 'frame', node: frameTubes },
  { part: 'cassette', node: <Cassette cx={REAR[0]} cy={REAR[1]} /> },
  { part: 'derailleur-hanger', node: <Hanger /> },
  { part: 'thru-axle', node: <ThruAxle cx={REAR[0]} cy={REAR[1]} /> },
  { part: 'thru-axle', node: <ThruAxle cx={FRONT[0]} cy={FRONT[1]} /> },
  { part: 'bottle-cage', node: <BottleCage x={174} y={-259} angle={-47} /> },
  { part: 'seatpost', node: <SeatpostShape /> },
  { part: 'seatpost-clamp', node: <path className="f2" d="M-170 -516 L-134 -526 L-130 -508 L-166 -498Z" /> },
  { part: 'saddle', node: <SaddleShape /> },
  { part: 'fork', node: forkShape },
  { part: 'headset', node: headsetShape() },
  { part: 'stem', node: stemShape },
  { part: 'handlebar', node: barShape },
  { part: 'bar-tape', node: tapeShape },
  { part: 'brake-line', node: brakeLineVisible },
  { part: 'shift-cable', node: shiftCableVisible },
  { part: 'shift-brake-lever', node: leverShape },
  { part: 'bell', node: <Bell x={548} y={-654} /> },
  { part: 'lights', node: <rect className="f2" x={-218} y={-612} width={24} height={36} rx={6} /> },
  { part: 'lights', node: <FrontLight x={505} y={-684} from={[505, -625]} /> },
  { part: 'bottom-bracket', node: <BottomBracket /> },
  { part: 'chainrings', node: <Chainrings /> },
  { part: 'chain', node: <ChainShape /> },
  { part: 'front-derailleur', node: <FrontDerailleur /> },
  { part: 'rear-derailleur', node: <RearDerailleur pulleys={false} /> },
  { part: 'jockey-wheels', node: <JockeyWheels /> },
  { part: 'barrel-adjuster', node: <BarrelAdjuster /> },
  { part: 'crankset', node: <CrankArm /> },
  { part: 'pedals', node: <Pedal x={149} y={86} /> },
];

const whole: Scene = {
  id: 'whole',
  whole: true,
  viewBox: [-880, -860, 1960, 1290],
  items: assembled,
  pins: [
    { part: 'saddle', at: [-360, -810], to: [-260, -722] },
    { part: 'mudguards', at: [-720, -480], to: [-653, -320] },
    { part: 'lights', at: [330, -700], to: [505, -684] },
    { part: 'bell', at: [650, -818], to: [548, -654] },
    { part: 'dynamo-hub', at: [400, 100], to: [545, -40] },
    { part: 'seatpost-clamp', at: [-300, -560], to: [-150, -512] },
    { part: 'bottle-cage', at: [70, -420], to: [174, -259] },
    { part: 'valve', at: [290, -420], to: [482, -342] },
    { part: 'rim-tape', at: [1040, 320], to: [834, 76] },
    { part: 'spoke-nipples', at: [440, 330], to: [534, 216] },
    { part: 'thru-axle', at: [270, 40], to: [581, -70] },
    { part: 'jockey-wheels', at: [-470, 385], to: [-368, 74] },
    { part: 'barrel-adjuster', at: [-810, 60], to: [-366, -30] },
    { part: 'seatpost', at: [-60, -810], to: [-178, -610] },
    { part: 'frame', at: [120, -640], to: [120, -510] },
    { part: 'headset', at: [270, -800], to: [378, -578] },
    { part: 'stem', at: [420, -810], to: [425, -620] },
    { part: 'handlebar', at: [560, -810], to: [510, -630] },
    { part: 'bar-tape', at: [740, -760], to: [602, -585] },
    { part: 'shift-brake-lever', at: [850, -660], to: [640, -660] },
    { part: 'fork', at: [870, -440], to: [492, -290] },
    { part: 'brake-line', at: [300, -230], to: [478, -340] },
    { part: 'shift-cable', at: [250, -480], to: [360, -399] },
    { part: 'disc-rotor', at: [1010, -230], to: [658, -95] },
    { part: 'brake-caliper', at: [1010, -110], to: [540, -120] },
    { part: 'brake-pads', at: [1010, 10], to: [525, -122] },
    { part: 'tire', at: [1010, 200], to: [830, 110] },
    { part: 'rim', at: [930, 360], to: [755, 185] },
    { part: 'hub', at: [740, 385], to: [590, -55] },
    { part: 'spokes', at: [560, 385], to: [520, 105] },
    { part: 'inner-tube', at: [1010, 90], to: [890, 20] },
    { part: 'front-derailleur', at: [-30, -300], to: [5, -140] },
    { part: 'chainrings', at: [175, -150], to: [72, -72] },
    { part: 'bottom-bracket', at: [95, 280], to: [10, 20] },
    { part: 'crankset', at: [250, 250], to: [110, 60] },
    { part: 'pedals', at: [360, 180], to: [170, 88] },
    { part: 'chain', at: [-180, 230], to: [-180, 95] },
    { part: 'rear-derailleur', at: [-310, 385], to: [-362, 90] },
    { part: 'derailleur-hanger', at: [-810, 200], to: [-420, -50] },
    { part: 'cassette', at: [-810, -330], to: [-440, -90] },
  ],
};

const zoom = (area: string, viewBox: Scene['viewBox'], focus: string[], pins: ScenePin[]): Scene => ({
  id: area,
  viewBox,
  items: assembled,
  focus,
  pins,
});

const zoomScenes: Record<string, Scene> = {
  accessories: zoom(
    'accessories',
    [-880, -860, 1960, 1290],
    ['mudguards', 'lights', 'bell', 'dynamo-hub'],
    [
      { part: 'mudguards', at: [-720, -480], to: [-653, -320] },
      { part: 'lights', at: [330, -700], to: [505, -684] },
      { part: 'bell', at: [650, -818], to: [548, -654] },
      { part: 'dynamo-hub', at: [400, 100], to: [545, -40] },
    ],
  ),
  frame: zoom(
    'frame',
    [-560, -790, 1220, 860],
    ['frame', 'fork', 'headset', 'seatpost', 'saddle', 'seatpost-clamp', 'bottle-cage'],
    [
      { part: 'frame', at: [130, -680], to: [120, -512] },
      { part: 'fork', at: [600, -350], to: [495, -290] },
      { part: 'headset', at: [250, -720], to: [372, -575] },
      { part: 'seatpost', at: [10, -680], to: [-176, -605] },
      { part: 'saddle', at: [-490, -730], to: [-340, -712] },
      { part: 'seatpost-clamp', at: [-320, -470], to: [-150, -512] },
      { part: 'bottle-cage', at: [10, -400], to: [174, -259] },
    ],
  ),
  cockpit: zoom(
    'cockpit',
    [270, -720, 480, 320],
    ['stem', 'handlebar', 'bar-tape', 'shift-brake-lever'],
    [
      { part: 'stem', at: [400, -695], to: [425, -622] },
      { part: 'handlebar', at: [515, -695], to: [505, -632] },
      { part: 'bar-tape', at: [700, -520], to: [602, -560] },
      { part: 'shift-brake-lever', at: [710, -670], to: [635, -660] },
    ],
  ),
  drivetrain: zoom(
    'drivetrain',
    [-520, -300, 760, 500],
    [
      'pedals',
      'crankset',
      'chainrings',
      'bottom-bracket',
      'chain',
      'cassette',
      'front-derailleur',
      'rear-derailleur',
      'derailleur-hanger',
      'jockey-wheels',
      'barrel-adjuster',
      'shift-cable',
    ],
    [
      { part: 'front-derailleur', at: [20, -235], to: [15, -145] },
      { part: 'chainrings', at: [165, -110], to: [70, -72] },
      { part: 'bottom-bracket', at: [-60, 135], to: [-10, 28] },
      { part: 'crankset', at: [60, 165], to: [80, 46] },
      { part: 'pedals', at: [200, 160], to: [170, 92] },
      { part: 'chain', at: [-210, 145], to: [-210, 92] },
      { part: 'cassette', at: [-490, -190], to: [-440, -100] },
      { part: 'derailleur-hanger', at: [-490, -10], to: [-420, -45] },
      { part: 'rear-derailleur', at: [-470, 100], to: [-385, 45] },
      { part: 'shift-cable', at: [-150, -235], to: [-150, -48] },
      { part: 'jockey-wheels', at: [-330, 165], to: [-368, 74] },
      { part: 'barrel-adjuster', at: [-330, -235], to: [-366, -30] },
    ],
  ),
  brakes: {
    ...zoom(
      'brakes',
      [-640, -700, 1400, 900],
      ['disc-rotor', 'brake-caliper', 'brake-pads', 'brake-line'],
      [
        { part: 'disc-rotor', at: [720, 40], to: [645, -30] },
        { part: 'brake-caliper', at: [700, -210], to: [545, -130] },
        { part: 'brake-pads', at: [270, -60], to: [512, -115] },
        { part: 'brake-line', at: [660, -420], to: [500, -430] },
      ],
    ),
  },
  wheels: zoom(
    'wheels',
    [40, -460, 960, 760],
    ['tire', 'inner-tube', 'rim', 'spokes', 'hub', 'valve', 'rim-tape', 'spoke-nipples', 'thru-axle'],
    [
      { part: 'tire', at: [965, -280], to: [845, -205] },
      { part: 'inner-tube', at: [965, -120], to: [900, -110] },
      { part: 'rim', at: [965, 60], to: [870, 30] },
      { part: 'spokes', at: [110, 210], to: [400, 40] },
      { part: 'hub', at: [110, -70], to: [555, -70] },
      { part: 'valve', at: [300, -420], to: [482, -342] },
      { part: 'rim-tape', at: [965, 230], to: [834, 76] },
      { part: 'spoke-nipples', at: [300, 270], to: [534, 216] },
      { part: 'thru-axle', at: [110, -220], to: [581, -70] },
    ],
  ),
};

const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}L${x2} ${y2}`;
const moved = (dx: number, dy: number, node: ReactNode): ReactNode => (
  <g transform={`translate(${dx} ${dy})`}>{node}</g>
);

const explodedScenes: Record<'frame' | 'cockpit' | 'drivetrain' | 'brakes' | 'wheels' | 'accessories', Scene> = {
  accessories: {
    id: 'accessories-exploded',
    viewBox: [120, -900, 1000, 1040],
    items: [
      { part: 'mudguards', node: <Fat d={arc(FRONT[0], FRONT[1], 354, -35, -215)} w={8} /> },
      { part: 'dynamo-hub', node: <Ring cx={FRONT[0]} cy={FRONT[1]} r={44} cls="f" />, from: [0, 60] },
      { part: 'lights', node: <FrontLight x={360} y={-760} from={[360, -700]} />, from: [100, 50] },
      {
        part: 'lights',
        node: <rect className="f2" x={520} y={-780} width={24} height={36} rx={6} />,
        from: [-100, 50],
      },
      { part: 'bell', node: <Bell x={780} y={-740} />, from: [-100, 50] },
    ],
    pins: [
      { part: 'mudguards', at: [200, -220], to: [290, -270] },
      { part: 'dynamo-hub', at: [900, -40], to: [625, -70] },
      { part: 'lights', at: [660, -860], to: [544, -770] },
      { part: 'bell', at: [950, -820], to: [795, -745] },
    ],
  },
  frame: {
    id: 'frame-exploded',
    viewBox: [-560, -1000, 1380, 1220],
    items: [
      { part: 'frame', node: frameTubes },
      {
        part: 'fork',
        node: moved(
          75,
          235,
          <>
            <Tube a={[385, -565]} b={[430, -422]} w={26} />
            {forkShape}
          </>,
        ),
        from: [-75, -235],
      },
      { part: 'headset', node: headsetShape(75, 55), from: [0, 0] },
      { part: 'seatpost', node: <SeatpostShape x={-45} y={-150} />, from: [45, 150] },
      { part: 'saddle', node: <SaddleShape x={-70} y={-230} />, from: [70, 230] },
      {
        part: 'seatpost-clamp',
        node: (
          <g transform="translate(-25 -80)">
            <path className="f2" d="M-170 -516 L-134 -526 L-130 -508 L-166 -498Z" />
          </g>
        ),
        from: [25, 80],
      },
      { part: 'bottle-cage', node: <BottleCage x={114} y={-319} angle={-47} />, from: [60, 60] },
    ],
    guides: line(360, -700, 540, -120) + line(-152, -516, -240, -830),
    pins: [
      { part: 'frame', at: [140, -660], to: [130, -512] },
      { part: 'fork', at: [760, -100], to: [600, -60] },
      { part: 'headset', at: [560, -700], to: [365, -640] },
      { part: 'seatpost', at: [20, -800], to: [-225, -770] },
      { part: 'saddle', at: [-500, -900], to: [-400, -945] },
      { part: 'seatpost-clamp', at: [-350, -620], to: [-175, -592] },
      { part: 'bottle-cage', at: [60, -150], to: [114, -300] },
    ],
  },
  cockpit: {
    id: 'cockpit-exploded',
    viewBox: [60, -800, 920, 500],
    items: [
      { part: 'stem', node: moved(-190, -35, stemShape), from: [190, 35] },
      { part: 'handlebar', node: moved(-100, 20, barShape) },
      { part: 'bar-tape', node: moved(120, 60, tapeShape), from: [-220, -40] },
      { part: 'shift-brake-lever', node: moved(310, -30, leverShape), from: [-410, 50] },
    ],
    guides: line(280, -640, 370, -600) + line(500, -605, 640, -565) + line(770, -620, 880, -640),
    pins: [
      { part: 'stem', at: [225, -745], to: [235, -665] },
      { part: 'handlebar', at: [430, -745], to: [440, -610] },
      { part: 'bar-tape', at: [720, -745], to: [665, -575] },
      { part: 'shift-brake-lever', at: [930, -745], to: [930, -700] },
    ],
  },
  drivetrain: {
    id: 'drivetrain-exploded',
    viewBox: [-660, -420, 1480, 840],
    items: [
      {
        part: 'shift-cable',
        node: <path className="l heavy" d="M-330 -300 C-240 -380 -130 -380 -60 -320 C10 -260 70 -280 130 -340" />,
        from: [0, -30],
      },
      { part: 'chain', node: <ChainShape x={-40} y={200} />, from: [40, -200] },
      { part: 'cassette', node: <Cassette cx={-480} cy={-170} />, from: [76, 100] },
      { part: 'derailleur-hanger', node: <Hanger x={-150} y={-60} />, from: [150, 60] },
      { part: 'rear-derailleur', node: <RearDerailleur x={-120} y={70} pulleys={false} />, from: [120, -70] },
      { part: 'jockey-wheels', node: <JockeyWheels x={-210} y={240} />, from: [210, -240] },
      { part: 'barrel-adjuster', node: <BarrelAdjuster x={66} y={-90} />, from: [-66, 90] },
      { part: 'front-derailleur', node: <FrontDerailleur x={-10} y={-80} />, from: [10, 80] },
      { part: 'bottom-bracket', node: <BottomBracket x={140} y={-30} />, from: [-140, 30] },
      { part: 'chainrings', node: <Chainrings x={320} y={-80} />, from: [-320, 80] },
      { part: 'crankset', node: <CrankArm x={550} y={-140} angle={60} />, from: [-550, 140] },
      { part: 'pedals', node: <Pedal x={690} y={90} />, from: [-200, -40] },
    ],
    guides: line(140, -30, 320, -80) + line(320, -80, 550, -140) + line(636, 9, 690, 90) + line(-480, -170, -557, -130),
    pins: [
      { part: 'shift-cable', at: [-90, -385], to: [-100, -352] },
      { part: 'cassette', at: [-340, -270], to: [-430, -205] },
      { part: 'derailleur-hanger', at: [-610, -190], to: [-570, -135] },
      { part: 'rear-derailleur', at: [-610, 60], to: [-530, 70] },
      { part: 'chain', at: [-150, 375], to: [-150, 293] },
      { part: 'front-derailleur', at: [-120, -200], to: [-20, -215] },
      { part: 'bottom-bracket', at: [130, 110], to: [140, 5] },
      { part: 'chainrings', at: [320, -290], to: [320, -180] },
      { part: 'crankset', at: [690, -240], to: [555, -130] },
      { part: 'pedals', at: [750, 190], to: [700, 100] },
      { part: 'jockey-wheels', at: [-520, 385], to: [-578, 314] },
      { part: 'barrel-adjuster', at: [-230, -190], to: [-300, -120] },
    ],
  },
  brakes: {
    id: 'brakes-exploded',
    viewBox: [0, 0, 1200, 800],
    items: [
      { part: 'disc-rotor', node: <Rotor cx={600} cy={480} r={240} sx={0.42} />, from: [0, 40] },
      { part: 'brake-pads', node: <Pads x={430} y={272} rotate={90} />, from: [60, 0] },
      { part: 'brake-pads', node: <Pads x={770} y={272} rotate={90} />, from: [-60, 0] },
      {
        part: 'brake-caliper',
        node: (
          <g transform="translate(600 110) scale(3.2 2.2)">
            <Caliper x={0} y={0} />
          </g>
        ),
        from: [0, 70],
      },
      { part: 'brake-line', node: <path className="l heavy" d="M708 90 C860 70 920 180 1130 110" /> },
    ],
    guides: line(430, 272, 770, 272) + line(600, 154, 600, 300),
    pins: [
      { part: 'brake-caliper', at: [350, 70], to: [495, 105] },
      { part: 'brake-pads', at: [300, 272], to: [412, 272] },
      { part: 'disc-rotor', at: [860, 560], to: [700, 500] },
      { part: 'brake-line', at: [1060, 230], to: [980, 128] },
    ],
  },
  wheels: {
    id: 'wheels-exploded',
    viewBox: [0, 0, 1900, 860],
    items: [
      { part: 'tire', node: <Tire cx={170} cy={450} sx={0.34} />, from: [300, 0] },
      { part: 'inner-tube', node: <InnerTube cx={440} cy={450} sx={0.34} />, from: [150, 0] },
      { part: 'valve', node: <Fat d="M575 180V280" w={12} dark />, from: [0, 60] },
      { part: 'rim-tape', node: <RimTape cx={710} cy={450} sx={0.34} />, from: [100, 0] },
      { part: 'rim', node: <Rim cx={980} cy={450} sx={0.34} /> },
      {
        part: 'spokes',
        node: (
          <>
            <Spokes cx={1250} cy={450} sx={0.34} />
            <Ring cx={1250} cy={450} r={290} sx={0.34} cls="dash" />
            <Ring cx={1250} cy={450} r={25} sx={0.34} cls="dash" />
          </>
        ),
        from: [-120, 0],
      },
      { part: 'spoke-nipples', node: <Nipples cx={1250} cy={450} sx={0.34} />, from: [-120, 0] },
      { part: 'hub', node: <HubSide cx={1520} cy={450} />, from: [-240, 0] },
      {
        part: 'thru-axle',
        node: (
          <>
            <Fat d="M1670 450H1830" w={13} dark />
            <Fat d="M1830 450V410" w={9} />
          </>
        ),
        from: [-200, 0],
      },
    ],
    guides: line(30, 450, 1870, 450),
    pins: [
      { part: 'tire', at: [170, 50], to: [170, 112] },
      { part: 'inner-tube', at: [440, 50], to: [440, 120] },
      { part: 'valve', at: [575, 90], to: [575, 178] },
      { part: 'rim-tape', at: [710, 50], to: [710, 142] },
      { part: 'rim', at: [980, 50], to: [980, 136] },
      { part: 'spokes', at: [1250, 50], to: [1250, 160] },
      { part: 'spoke-nipples', at: [1400, 130], to: [1305, 200] },
      { part: 'hub', at: [1520, 300], to: [1520, 428] },
      { part: 'thru-axle', at: [1750, 300], to: [1750, 444] },
    ],
  },
};

const otherBikes: Record<string, Scene> = {
  ...cityScenes(explodedScenes.wheels),
  ...mountainScenes(explodedScenes.wheels, explodedScenes.brakes),
};

export function sceneFor(sceneId: string): Scene {
  if (sceneId === 'whole') return whole;
  const other = otherBikes[sceneId];
  if (other) return other;
  const [area, mode] = sceneId.split(':') as [AreaId, string?];
  const scene =
    mode === 'exploded'
      ? explodedScenes[area as keyof typeof explodedScenes]
      : zoomScenes[area as keyof typeof zoomScenes];
  if (!scene) throw new Error(`Unknown scene: ${sceneId}`);
  return scene;
}

/** A bike's whole view, or one of its area views. The road bike's names predate the others. */
export function bikeSceneId(bike: string, area?: string, exploded = false) {
  if (bike === 'road') return area ? `${area}${exploded ? ':exploded' : ''}` : 'whole';
  return `${bike}${area ? `:${area}` : ''}${exploded ? ':exploded' : ''}`;
}

// Exported for the data tests.
export const allSceneIds = [
  'whole',
  ...Object.keys(zoomScenes),
  ...Object.keys(explodedScenes).map((a) => `${a}:exploded`),
  ...Object.keys(otherBikes),
];
