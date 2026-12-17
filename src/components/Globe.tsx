// SVG globe (d3-geo, Natural Earth data bundled offline). Drag, arrow keys or the place list move it.
import { geoDistance, geoGraticule10, geoNaturalEarth1, geoOrthographic, geoPath, type GeoProjection } from 'd3-geo';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';
import { useStore } from '../app/store';
import type { B } from '../data/types';

type P = [number, number];
const COUNTRIES = (feature(world as unknown as Topology, 'countries') as unknown as GeoJSON.FeatureCollection).features;
const GRAT = geoGraticule10(); const EGYPT: P = [31.2, 30]; const W = 620; const R0 = 252; /* at zoom 1 the whole globe shows, with room around it */
export const HOME: P = [-38, -24];
export type PlaceId = 'egypt' | 'me' | 'ua' | 'suez' | 'bab' | 'hormuz' | 'markets';
/** Label offset keeps neighbouring names apart. */
export const PLACES: { id: PlaceId; at: P; n: B; dx: number; dy: number; hot?: boolean; y?: '2022' | '2026' }[] = [
  { id: 'egypt', at: [30.5, 27], n: ['Egypt', 'مصر'], dx: -14, dy: 5 }, { id: 'suez', at: [32.55, 30.6], n: ['Suez Canal', 'قناة السويس'], dx: -12, dy: -10 },
  { id: 'me', at: [53, 32.5], n: ['War in Iran, 2026', 'الحرب في إيران، 2026'], dx: 14, dy: -6, hot: true, y: '2026' }, { id: 'ua', at: [32, 49], n: ['Ukraine war, 2022', 'حرب أوكرانيا، 2022'], dx: 14, dy: -6, hot: true, y: '2022' },
  { id: 'bab', at: [43.4, 12.6], n: ['Bab al-Mandab', 'باب المندب'], dx: 14, dy: 8 }, { id: 'hormuz', at: [56.4, 26.6], n: ['Strait of Hormuz', 'مضيق هرمز'], dx: 14, dy: 8 },
  { id: 'markets', at: [-0.1, 51.5], n: ['Foreign investors', 'المستثمرون الأجانب'], dx: 13, dy: -9 },
];
const ARCS: { k: 'oil' | 'money' | 'suez' | 'wheat'; c: P[]; y?: '2022' }[] = [
  { k: 'oil', c: [[50.5, 27.5], EGYPT] }, { k: 'money', c: [EGYPT, [-0.1, 51.5]] }, { k: 'money', c: [EGYPT, [-74, 40.7]] },
  { k: 'suez', c: [[52, 12.2], [43.4, 12.6], [39.5, 16.5], [36.5, 22], [34.2, 27.2], [32.55, 29.95], [32.35, 31.25], [26, 33.5], [14, 37.5]] }, { k: 'wheat', c: [[33, 45.5], EGYPT], y: '2022' },
];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Globe({ flat, zoom, year, routes, place, onPlace, goTo }: { flat: boolean; zoom: number; year: '2022' | '2026'; routes: string[]; place: PlaceId | null; onPlace: (p: PlaceId) => void; goTo: { at: P; k: number } | null }) {
  const { T, L, lang } = useStore(); const svg = useRef<SVGSVGElement>(null); const rot = useRef<P>([...HOME]); const touched = useRef(false); const drag = useRef<{ x: number; y: number; r: P; moved: boolean } | null>(null);
  const props = useRef({ flat }); props.current = { flat }; const z0 = useRef(zoom); const centre = useRef<P>([20, 22]);

  const draw = () => {
    const el = svg.current; if (!el) return; const { flat: f } = props.current; const z = z0.current;
    const pr: GeoProjection = f ? geoNaturalEarth1().scale(112 * z).center(z > 1.2 ? centre.current : [0, 0]).translate([W / 2, W / 2]) : geoOrthographic().rotate([rot.current[0], rot.current[1], 0]).scale(R0 * z).translate([W / 2, W / 2]).clipAngle(90);
    const path = geoPath(pr); const set = (sel: string, geo: (k: number) => d3Geo) => el.querySelectorAll<SVGPathElement>(sel).forEach((p, k) => p.setAttribute('d', path(geo(k)) ?? ''));
    set('.sea', () => ({ type: 'Sphere' })); set('.grat', () => GRAT); set('.land', (k) => COUNTRIES[k]);
    el.querySelectorAll<SVGPathElement>('.arc').forEach((p) => p.setAttribute('d', path({ type: 'LineString', coordinates: ARCS[+p.dataset.k!].c }) ?? ''));
    el.querySelector('.halo')?.setAttribute('r', String(Math.min(R0 * z * 1.13, 900)));
    const mid: P = [-rot.current[0], -rot.current[1]];
    el.querySelectorAll<SVGGElement>('.mk').forEach((g) => { const p = PLACES.find((x) => x.id === g.dataset.id)!; const xy = pr(p.at); const on = !!xy && (f || geoDistance(p.at, mid) < 1.45); g.style.display = on ? '' : 'none'; if (xy) g.setAttribute('transform', `translate(${xy[0]} ${xy[1]})`); });
  };
  useEffect(draw); // after every render: language, year, zoom, selection
  useEffect(() => { // gentle sway until someone takes over
    if (still()) return; let id = 0; const t0 = performance.now(); let last = 0;
    const tick = (t: number) => { if (touched.current) return; if (t - last > 33 && !props.current.flat && !document.hidden) { last = t; rot.current = [HOME[0] + Math.sin((t - t0) / 4200) * 7, HOME[1]]; draw(); } id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => { // smooth zoom
    const a = z0.current; if (a === zoom) return; const t0 = performance.now(); let id = 0;
    const tick = (t: number) => { const k = still() ? 1 : Math.min(1, Math.max(0, (t - t0) / 600)); z0.current = a + (zoom - a) * (1 - (1 - k) ** 3); draw(); if (k < 1) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [zoom]);
  useEffect(() => {
    if (!goTo) return; centre.current = goTo.at; touched.current = true; const from: P = [...rot.current]; const to: P = [-goTo.at[0], -goTo.at[1]]; const t0 = performance.now(); let id = 0;
    const tick = (t: number) => { const k = still() ? 1 : Math.min(1, (t - t0) / 700); const e = 1 - (1 - k) ** 3; rot.current = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; draw(); if (k < 1) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [goTo]);

  const down = (e: PointerEvent<SVGSVGElement>) => { touched.current = true; drag.current = { x: e.clientX, y: e.clientY, r: [...rot.current], moved: false }; };
  const move = (e: PointerEvent<SVGSVGElement>) => { const d = drag.current; if (!d || flat) return; const dx = e.clientX - d.x; const dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 4) return; if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); } const s = 0.28 / zoom; rot.current = [d.r[0] + dx * s, Math.max(-70, Math.min(70, d.r[1] - dy * s))]; draw(); };
  const up = () => { drag.current = null; };
  const key = (e: KeyboardEvent) => { const m: Record<string, P> = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }; const d = m[e.key]; if (!d || flat || (e.target as Element).closest('.mk')) return; e.preventDefault(); touched.current = true; rot.current = [rot.current[0] + d[0], Math.max(-70, Math.min(70, rot.current[1] + d[1]))]; draw(); };
  const war = year === '2022' ? ['804', '643'] : ['364']; const choke = ['887', '262', '512'];
  return (
    <svg ref={svg} className="globe" viewBox={`0 0 ${W} ${W}`} tabIndex={0} role="group" aria-label={L('Globe showing how a crisis reaches Egypt. Use the arrow keys to turn it, or the list of places below.', 'كرة أرضية توضح كيف تصل الأزمة إلى مصر. استخدم الأسهم لتدويرها أو قائمة الأماكن أدناه.')} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}>
      <defs><radialGradient id="sea" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="var(--g-ocean-a)" /><stop offset=".55" stopColor="var(--g-ocean-b)" /><stop offset="1" stopColor="var(--g-ocean-c)" /></radialGradient><radialGradient id="halo"><stop offset=".86" stopColor="var(--g-halo)" /><stop offset="1" stopColor="var(--g-halo)" stopOpacity="0" /></radialGradient></defs>
      {!flat && <circle className="halo" cx={W / 2} cy={W / 2} fill="url(#halo)" />}
      <path className="sea" fill="url(#sea)" /><path className="grat" />
      {COUNTRIES.map((c, i) => <path key={i} className={`land${c.id === '818' ? ' egypt' : war.includes(String(c.id)) ? ' conflict' : choke.includes(String(c.id)) ? ' choke' : ''}`} />)}
      {ARCS.map((a, i) => (a.y && a.y !== year ? null : <path key={i} data-k={i} className={`arc ${a.k}${routes.includes(a.k) ? (a.k === 'oil' || a.k === 'suez' ? '' : ' flow') : ' dim'}`} strokeWidth={routes.includes(a.k) ? 4 : 2.5} />))}
      {PLACES.map((p) => (p.y && p.y !== year ? null : (
        <g key={p.id} data-id={p.id} className="mk" role="button" tabIndex={0} aria-pressed={place === p.id} aria-label={T(p.n)} onClick={() => onPlace(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPlace(p.id); } }}>
          <circle r="22" fill="transparent" />{(p.hot || p.id === 'egypt') && <circle className={`ring${p.hot ? '' : ' eg'}`} r="15" />}
          <circle r={(place === p.id ? 9 : 6.5) * (flat && zoom < 1.5 ? 0.75 : 1)} fill={p.hot ? 'var(--g-hot)' : p.id === 'egypt' ? 'var(--g-egypt)' : p.id === 'markets' ? 'var(--g-money)' : 'var(--g-choke-mark)'} stroke="var(--g-label-halo)" strokeWidth="2.5" />
          <text x={p.dx} y={p.dy} direction={lang === 'ar' ? 'rtl' : 'ltr'} textAnchor={(p.dx > 0) === (lang !== 'ar') ? 'start' : 'end'}>{T(p.n)}</text>
        </g>)))}
    </svg>
  );
}
type d3Geo = Parameters<ReturnType<typeof geoPath>>[0];
