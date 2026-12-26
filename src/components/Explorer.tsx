import { useCallback, useEffect, useId, useRef, useState, type PointerEvent, type TouchEvent } from 'react';
import { FAR_SIDE_PARTS, HIDDEN_PARTS } from '../art/scenes';
import { Plate } from './Plate';

export interface ExplorerPart {
  id: string;
  n: number;
  name: string;
  href: string;
  aliases: string[];
  summary: string;
  area: string;
  tools: { name: string; href: string }[];
  guides: { name: string; href: string }[];
}

export interface ExplorerLabels {
  plate: string;
  diagramLabel: string;
  panelEmptyTitle: string;
  panelEmptyBody: string;
  openPart: string;
  clearSelection: string;
  alsoCalled: string;
  farSideNote: string;
  hiddenNote: string;
  partsHeading: string;
  viewLabel: string;
  inPlace: string;
  exploded: string;
  closeSheet: string;
  toolsNeeded: string;
  guidesForItem: string;
  orderLink: string;
  bikeSwitch: string;
  previousBike: string;
  nextBike: string;
  notOnBike: string;
  notOnBikeBody: string;
}

export interface BikeSwitch {
  name: string;
  position: string;
  prev: { name: string; href: string };
  next: { name: string; href: string };
}

export interface ExplorerGroup {
  id: string;
  name: string;
  href: string;
  parts: string[];
}

interface Props {
  sceneId: string;
  plateNumber: string;
  title: string;
  labels: ExplorerLabels;
  parts: ExplorerPart[];
  groups: ExplorerGroup[];
  /** Only on area pages: links to the in-place and exploded drawings. */
  bikes: BikeSwitch;
  /** Parts that are only on other bikes, for explaining a part carried over from one. */
  missing: Record<string, { name: string; href: string }>;
  views?: { inPlace: string; exploded: string; current: 'inPlace' | 'exploded' };
}

export default function Explorer({ sceneId, plateNumber, title, labels, parts, groups, views, bikes, missing }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [absent, setAbsent] = useState<string | null>(null);
  const panelHeading = useId();
  const plateRef = useRef<HTMLDivElement>(null);
  const selected = parts.find((p) => p.id === active) ?? null;
  const inPlace = !views || views.current === 'inPlace';

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('part');
    // Read after hydration, because the pre-rendered page cannot know the query string.
    // oxlint-disable-next-line react/set-state-in-effect
    if (id && parts.some((p) => p.id === id)) setActive(id);
    // oxlint-disable-next-line react/set-state-in-effect
    else if (id && missing[id]) setAbsent(id);
  }, [parts, missing]);

  const choose = useCallback((id: string | null) => {
    setAbsent(null);
    setActive(id);
    const url = new URL(location.href);
    if (id) url.searchParams.set('part', id);
    else url.searchParams.delete('part');
    history.replaceState(null, '', url);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') choose(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [choose]);

  /* On phones the details open as a sheet that can be swiped down to close. */
  const sheetDrag = useRef<{ startY: number; y: number } | null>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const onSheetDown = (e: PointerEvent<HTMLElement>) => {
    sheetDrag.current = { startY: e.clientY, y: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onSheetMove = (e: PointerEvent<HTMLElement>) => {
    if (!sheetDrag.current || !sheetRef.current) return;
    sheetDrag.current.y = Math.max(0, e.clientY - sheetDrag.current.startY);
    sheetRef.current.style.transform = `translateY(${sheetDrag.current.y}px)`;
  };
  const onSheetUp = () => {
    if (!sheetDrag.current || !sheetRef.current) return;
    const dismissed = sheetDrag.current.y > 70;
    const sheet = sheetRef.current;
    sheetDrag.current = null;
    sheet.style.transition = 'transform 0.16s ease-in';
    sheet.style.transform = dismissed ? 'translateY(100%)' : '';
    const settle = () => {
      sheet.style.transition = '';
      sheet.style.transform = '';
      if (dismissed) choose(null);
    };
    // With reduced motion no transition runs, so this settles immediately.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) settle();
    else setTimeout(settle, 160);
  };

  // The sheet covers the lower half of a phone screen, so keep the drawing above it.
  useEffect(() => {
    if (!active || !matchMedia('(max-width: 1020px)').matches) return;
    const smooth = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    plateRef.current?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' });
  }, [active]);

  const goToBike = (direction: 'next' | 'prev') => {
    location.assign(withPart(bikes[direction].href));
  };

  const carried = active ?? absent;
  const withPart = (href: string) => (carried ? `${href}?part=${carried}` : href);

  // The arrow keys and a sideways swipe on the drawing also change the bike.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).matches('input, textarea, select')) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') goToBike('prev');
      if (e.key === 'ArrowRight') goToBike('next');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const onSwipeStart = (e: TouchEvent) => {
    const touch = e.touches[0]!;
    swipeStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onSwipeEnd = (e: TouchEvent) => {
    if (!swipeStart.current) return;
    const touch = e.changedTouches[0]!;
    const dx = touch.clientX - swipeStart.current.x;
    const dy = touch.clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) / 2) return;
    goToBike(dx > 0 ? 'prev' : 'next');
  };

  return (
    <div className="explorer">
      <div className="explorer-main">
        <figure className="plate" ref={plateRef} onTouchStart={onSwipeStart} onTouchEnd={onSwipeEnd}>
          <nav className="bike-switch" aria-label={labels.bikeSwitch}>
            <a href={withPart(bikes.prev.href)} rel="prev" title={labels.previousBike} data-bike-prev>
              <svg className="arrow-icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M17 10H3.5M9.5 4 3.5 10l6 6" />
              </svg>
              <span className="bike-switch-name">{bikes.prev.name}</span>
            </a>
            <strong>
              <span>{bikes.name}</span>
              <small>{bikes.position}</small>
            </strong>
            <a href={withPart(bikes.next.href)} rel="next" title={labels.nextBike} data-bike-next>
              <span className="bike-switch-name">{bikes.next.name}</span>
              <svg className="arrow-icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 10h13.5M10.5 4l6 6-6 6" />
              </svg>
            </a>
          </nav>
          <figcaption className="plate-title">
            <span className="plate-no">
              {labels.plate} {plateNumber}
            </span>
            <span>{title}</span>
            {views && (
              <nav className="view-switch" aria-label={labels.viewLabel}>
                <a href={withPart(views.inPlace)} aria-current={views.current === 'inPlace' ? 'page' : undefined}>
                  {labels.inPlace}
                </a>
                <a href={withPart(views.exploded)} aria-current={views.current === 'exploded' ? 'page' : undefined}>
                  {labels.exploded}
                </a>
              </nav>
            )}
          </figcaption>
          <Plate
            sceneId={sceneId}
            label={labels.diagramLabel.replace('{subject}', title)}
            parts={parts}
            active={active}
            preview={preview}
            onPick={(id) => {
              setPreview(null);
              navigator.vibrate?.(8);
              choose(active === id ? null : id);
            }}
            onHover={setPreview}
          />
        </figure>
        <aside ref={sheetRef} className={`panel${selected ? ' panel-open' : ''}`} aria-labelledby={panelHeading}>
          {selected && (
            <div
              className="sheet-handle"
              aria-hidden="true"
              onPointerDown={onSheetDown}
              onPointerMove={onSheetMove}
              onPointerUp={onSheetUp}
              onPointerCancel={onSheetUp}
            />
          )}
          <div aria-live="polite" aria-atomic="true">
            <div key={active ?? absent ?? 'empty'} className="panel-content">
              {selected ? (
                <>
                  <p className="panel-no">{selected.n}</p>
                  <h2 id={panelHeading}>{selected.name}</h2>
                  <p className="panel-summary">{selected.summary}</p>
                  {selected.aliases.length > 0 && (
                    <div className="panel-block">
                      <h3>{labels.alsoCalled}</h3>
                      <ul className="alias-list">
                        {selected.aliases.map((a) => (
                          <li key={a}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {selected.guides.length > 0 && (
                    <div className="panel-block">
                      <h3>{labels.guidesForItem}</h3>
                      <ul className="tool-links">
                        {selected.guides.map((guide) => (
                          <li key={guide.href}>
                            <a href={guide.href}>{guide.name}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {selected.tools.length > 0 && (
                    <div className="panel-block">
                      <h3>{labels.toolsNeeded}</h3>
                      <ul className="tool-links">
                        {selected.tools.map((tool) => (
                          <li key={tool.href}>
                            <a href={tool.href}>{tool.name}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {inPlace && FAR_SIDE_PARTS.includes(selected.id) && (
                    <p className="panel-note">{labels.farSideNote}</p>
                  )}
                  {inPlace && HIDDEN_PARTS.includes(selected.id) && <p className="panel-note">{labels.hiddenNote}</p>}
                  <p className="panel-order">
                    <a href={`${selected.href}#ordering`}>{labels.orderLink}</a>
                  </p>
                  <div className="panel-actions">
                    <a className="button" href={selected.href}>
                      {labels.openPart}{' '}
                      <svg className="arrow-icon" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M3 10h13.5M10.5 4l6 6-6 6" />
                      </svg>
                    </a>
                    <button type="button" className="text-button" onClick={() => choose(null)}>
                      {labels.clearSelection}
                    </button>
                  </div>
                </>
              ) : absent ? (
                <>
                  <h2 id={panelHeading}>{labels.notOnBike.replace('{part}', missing[absent]!.name)}</h2>
                  <p className="panel-summary">{labels.notOnBikeBody}</p>
                  <div className="panel-actions">
                    <a className="button" href={missing[absent]!.href}>
                      {labels.openPart}{' '}
                      <svg className="arrow-icon" viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M3 10h13.5M10.5 4l6 6-6 6" />
                      </svg>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <h2 id={panelHeading}>{labels.panelEmptyTitle}</h2>
                  <p className="panel-summary">{labels.panelEmptyBody}</p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      <section className="index" aria-label={labels.partsHeading}>
        <h2>{labels.partsHeading}</h2>
        <div className="index-groups">
          {groups.map((g) => (
            <div key={g.id} className="index-group">
              <h3>
                <a href={g.href}>{g.name}</a>
              </h3>
              <ol>
                {g.parts.map((id) => {
                  const p = parts.find((x) => x.id === id)!;
                  return (
                    <li key={id}>
                      <a
                        href={p.href}
                        onMouseEnter={() => setPreview(id)}
                        onMouseLeave={() => setPreview(null)}
                        onFocus={() => setPreview(id)}
                        onBlur={() => setPreview(null)}
                      >
                        <span className="index-no">{p.n}</span>
                        {p.name}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
