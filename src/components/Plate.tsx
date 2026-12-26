import type { MouseEvent } from 'react';
import { sceneFor } from '../art/scenes';

export interface PlatePart {
  id: string;
  n: number;
  name: string;
  href: string;
}

interface Props {
  sceneId: string;
  label: string;
  parts: PlatePart[];
  active?: string | null;
  preview?: string | null;
  /** On a static plate, highlights several parts at once. */
  highlight?: string[];
  /** A static plate only highlights a part: it has no numbers or click targets. */
  isStatic?: boolean;
  onPick?: (id: string) => void;
  onHover?: (id: string | null) => void;
}

// Smaller targets sit later so they stay clickable where parts overlap.
const HIT_ORDER = [
  'frame',
  'mudguards',
  'rack',
  'chain-guard',
  'spokes',
  'inner-tube',
  'rim-tape',
  'rim',
  'tire',
  'disc-rotor',
  'fork',
  'suspension-fork',
  'rear-shock',
  'dropper-post',
  'saddle',
  'seatpost',
  'handlebar',
  'bar-tape',
  'stem',
  'shift-cable',
  'brake-line',
  'chainrings',
  'hub',
  'hub-gear',
  'dynamo-hub',
  'cassette',
  'chain',
  'crankset',
  'bottom-bracket',
  'shift-brake-lever',
  'headset',
  'brake-caliper',
  'brake-pads',
  'front-derailleur',
  'rear-derailleur',
  'derailleur-hanger',
  'pedals',
  'kickstand',
  'grips',
  'brake-lever',
  'shifter',
  'rim-brake',
  'rim-brake-pads',
  'lights',
  'bottle-cage',
  'seatpost-clamp',
  'spoke-nipples',
  'valve',
  'thru-axle',
  'jockey-wheels',
  'barrel-adjuster',
  'bell',
];

export function Plate({ sceneId, label, parts, active, preview, highlight, isStatic, onPick, onHover }: Props) {
  const scene = sceneFor(sceneId);
  const [vx, vy, vw, vh] = scene.viewBox;
  const pinR = vw * 0.0135;
  const lit = preview ?? active ?? null;
  const litParts = highlight ?? (lit ? [lit] : []);
  const litPin = !isStatic && lit ? scene.pins.find((p) => p.part === lit) : undefined;
  const litPart = litPin ? parts.find((p) => p.id === litPin.part) : undefined;
  const litOnRight = litPin ? litPin.at[0] > vx + vw * 0.62 : false;
  const inFocus = (id: string) => !scene.focus || scene.focus.includes(id);
  const hitItems = scene.items
    .filter((i) => inFocus(i.part))
    .toSorted((a, b) => HIT_ORDER.indexOf(a.part) - HIT_ORDER.indexOf(b.part));

  const pick = (event: MouseEvent, id: string) => {
    if (!onPick || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onPick(id);
  };

  return (
    <svg
      className={`plate-svg plate-${scene.whole ? 'whole' : 'zoom'}`}
      viewBox={`${vx} ${vy} ${vw} ${vh}`}
      role={isStatic ? 'img' : 'group'}
      aria-label={label}
      data-lit={litParts.length ? 'true' : undefined}
    >
      {scene.guides && <path className="guide" d={scene.guides} aria-hidden="true" />}
      <g className="art" aria-hidden="true">
        {scene.items.map((item, i) => (
          <g
            key={i}
            className={`item${inFocus(item.part) ? '' : ' out'}${item.from ? ' fly' : ''}`}
            style={
              item.from
                ? ({ '--dx': `${item.from[0]}px`, '--dy': `${item.from[1]}px` } as React.CSSProperties)
                : undefined
            }
          >
            {item.node}
          </g>
        ))}
      </g>
      {litParts.length > 0 && (
        <g className="lit" aria-hidden="true">
          {scene.items
            .filter((i) => litParts.includes(i.part))
            .map((item, i) => (
              <g key={i}>{item.node}</g>
            ))}
        </g>
      )}
      {!isStatic && (
        <g className="hits" aria-hidden="true">
          {hitItems.map((item, i) => (
            <g
              key={i}
              className="hit"
              data-part={item.part}
              onClick={(e) => pick(e, item.part)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') onHover?.(item.part);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') onHover?.(null);
              }}
            >
              {item.node}
            </g>
          ))}
        </g>
      )}
      {!isStatic && (
        <g className="pins">
          <g className="pin-leaders" aria-hidden="true">
            {scene.pins.map(({ part: id, at, to }) => {
              if (!to || lit === id || !parts.some((p) => p.id === id)) return null;
              return (
                <g key={id}>
                  <path className="leader" d={`M${at[0]} ${at[1]}L${to[0]} ${to[1]}`} />
                  <circle className="leader-dot" cx={to[0]} cy={to[1]} r={pinR * 0.22} />
                </g>
              );
            })}
            {litPin?.to && litPart && (
              <g className="pin-lit">
                <path className="leader" d={`M${litPin.at[0]} ${litPin.at[1]}L${litPin.to[0]} ${litPin.to[1]}`} />
                <circle className="leader-dot" cx={litPin.to[0]} cy={litPin.to[1]} r={pinR * 0.22} />
              </g>
            )}
          </g>
          {scene.pins.map(({ part: id, at }) => {
            const part = parts.find((p) => p.id === id);
            if (!part) return null;
            const isLit = lit === id;
            return (
              <g key={id} className={`pin${isLit ? ' pin-lit' : ''}`}>
                <a
                  href={part.href}
                  aria-label={`${part.n}. ${part.name}`}
                  aria-current={active === id ? 'true' : undefined}
                  data-pin={id}
                  onClick={(e) => pick(e, id)}
                  onMouseEnter={() => onHover?.(id)}
                  onMouseLeave={() => onHover?.(null)}
                  onFocus={() => onHover?.(id)}
                  onBlur={() => onHover?.(null)}
                >
                  <g className="pin-mark" style={{ transformOrigin: `${at[0]}px ${at[1]}px` }}>
                    <circle cx={at[0]} cy={at[1]} r={pinR} />
                    <text
                      x={at[0]}
                      y={at[1]}
                      fontSize={pinR * (part.n > 9 ? 1.05 : 1.25)}
                      dy="0.36em"
                      textAnchor="middle"
                    >
                      {part.n}
                    </text>
                  </g>
                </a>
              </g>
            );
          })}
          {litPin && litPart && (
            <g className="pin-overlay pin-lit" aria-hidden="true">
              <g className="pin-mark" style={{ transformOrigin: `${litPin.at[0]}px ${litPin.at[1]}px` }}>
                <circle cx={litPin.at[0]} cy={litPin.at[1]} r={pinR} />
                <text
                  x={litPin.at[0]}
                  y={litPin.at[1]}
                  fontSize={pinR * (litPart.n > 9 ? 1.05 : 1.25)}
                  dy="0.36em"
                  textAnchor="middle"
                >
                  {litPart.n}
                </text>
              </g>
              <text
                className="pin-label"
                x={litPin.at[0] + (litOnRight ? -pinR * 1.5 : pinR * 1.5)}
                y={litPin.at[1]}
                dy="0.36em"
                fontSize={pinR * 1.35}
                textAnchor={litOnRight ? 'end' : 'start'}
              >
                {litPart.name}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
