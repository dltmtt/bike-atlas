import {
  Cassette,
  ChainShape,
  Chainrings,
  CrankArm,
  Fat,
  Hub,
  Nipples,
  Pedal,
  RearDerailleur,
  Rim,
  Ring,
  SaddleShape,
  SeatpostShape,
  Spokes,
  Tire,
  barShape,
  forkShape,
  frameTubes,
  headsetShape,
  leverShape,
  stemShape,
  tapeShape,
} from './shapes';

const REAR: [number, number] = [-404, -70];
const FRONT: [number, number] = [581, -70];
const RESTING_X = 1320;
const GROUND = 272;

/** The not-found page's drawing: a bike whose front wheel has rolled away. */
export function LostWheel() {
  return (
    <svg className="tool-svg lost-wheel" viewBox="-790 -770 2500 1090" aria-hidden="true">
      <path className="t" d={`M-790 ${GROUND}H1710`} />
      <Spokes cx={REAR[0]} cy={REAR[1]} />
      <Rim cx={REAR[0]} cy={REAR[1]} />
      <Nipples cx={REAR[0]} cy={REAR[1]} />
      <Tire cx={REAR[0]} cy={REAR[1]} />
      <Hub cx={REAR[0]} cy={REAR[1]} />
      {frameTubes}
      <Cassette cx={REAR[0]} cy={REAR[1]} />
      <SeatpostShape />
      <SaddleShape />
      {forkShape}
      {headsetShape()}
      {stemShape}
      {barShape}
      {tapeShape}
      {leverShape}
      <Chainrings />
      <ChainShape />
      <RearDerailleur />
      <CrankArm />
      <Pedal x={149} y={86} />

      <Ring cx={FRONT[0]} cy={FRONT[1]} r={340} cls="dash lost-ghost" />

      <g className="lost-roll" style={{ '--roll': `${FRONT[0] - RESTING_X}px` } as React.CSSProperties}>
        <g className="lost-spin" style={{ transformOrigin: `${RESTING_X}px ${FRONT[1]}px` }}>
          <Spokes cx={RESTING_X} cy={FRONT[1]} />
          <Rim cx={RESTING_X} cy={FRONT[1]} />
          <Nipples cx={RESTING_X} cy={FRONT[1]} />
          <Tire cx={RESTING_X} cy={FRONT[1]} />
          <Hub cx={RESTING_X} cy={FRONT[1]} />
          <Fat d={`M${RESTING_X} ${FRONT[1]}L${RESTING_X + 24} ${FRONT[1] + 26}`} w={7} dark />
        </g>
      </g>
    </svg>
  );
}
