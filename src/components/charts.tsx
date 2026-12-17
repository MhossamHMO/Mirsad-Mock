// Chart kit. Shapes are SVG, labels are HTML, so figures keep their order and the whole chart mirrors in Arabic.
// Charts draw only documented figures. A missing month stays a gap; nothing is filled in.
import { useRef, useState, type ReactNode } from 'react';
import { useStore } from '../app/store';
import type { B } from '../data/types';
import { Icon, More, R, Tx } from './ui';

/* ---------- card: question, one-line answer, chart, evidence, and the same numbers as a table ---------- */
export function ChartCard({ span, title, so, children, rows, ev, side, list, className = '' }: { span: 4 | 5 | 6 | 7 | 8 | 12; title: B; so: B; children: ReactNode; rows: [B, B][]; ev?: ReactNode; side?: ReactNode; list?: B; className?: string }) {
  const { L, T } = useStore(); const [table, setTable] = useState(false);
  return (
    <section className={`card chart c${span} ${className}`}>
      <div className="chead"><h2><Tx b={title} /></h2><button type="button" className="tbl" aria-pressed={table} onClick={() => setTable(!table)} aria-label={`${table ? L('Show the chart', 'عرض الرسم') : T(list ?? ['Show the numbers', 'عرض الأرقام'])}: ${T(title)}`}><Icon name={table ? 'up' : 'rows'} size={15} />{table ? L('Chart', 'الرسم') : T(list ?? ['Numbers', 'الأرقام'])}</button></div>
      <p className="so"><Tx b={so} /></p>
      {table ? <table className="nums"><tbody>{rows.map((r, i) => <tr key={i}><th scope="row"><Tx b={r[0]} /></th><td><Tx b={r[1]} /></td></tr>)}</tbody></table> : <Tips>{children}</Tips>}
      {side}
      {ev && <div className="foot">{ev}</div>}
    </section>
  );
}

/** Hover, focus or touch any mark with data-tip to read its detail. */
export function Tips({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null); const [t, setT] = useState<{ x: number; y: number; s: string; under: boolean } | null>(null);
  const show = (e: { target: EventTarget }) => {
    const m = (e.target as Element).closest?.('[data-tip]'); const b = box.current; if (!m || !b) { setT(null); return; }
    const r = m.getBoundingClientRect(); const o = b.getBoundingClientRect(); const half = Math.min(120, o.width / 2);
    const under = r.top < 130; setT({ x: Math.max(half, Math.min(o.width - half, r.left + r.width / 2 - o.left)), y: (under ? r.bottom + 8 : r.top - 8) - o.top, s: m.getAttribute('data-tip')!, under });
  };
  return <div className="tips" ref={box} onPointerOver={show} onPointerLeave={() => setT(null)} onFocus={show} onBlur={() => setT(null)}>{children}{t && <div className={`tip${t.under ? ' under' : ''}`} role="status" style={{ left: t.x, top: t.y }}><R>{t.s}</R></div>}</div>;
}

/* ---------- plot: lines, areas and points on one axis ---------- */
type Scale = (v: number) => number;
export function Plot({ h = 240, x, y, yt = [], fy = String, xt = [], label, shapes, children }: { h?: number; x: [number, number]; y: [number, number]; yt?: number[]; fy?: (v: number) => string; xt?: { at: number; n: ReactNode }[]; label: string; shapes: (X: Scale, Y: Scale) => ReactNode; children?: (X: Scale, Y: Scale) => ReactNode }) {
  const X: Scale = (v) => ((v - x[0]) / (x[1] - x[0])) * 100; const Y: Scale = (v) => 100 - ((v - y[0]) / (y[1] - y[0])) * 100;
  return (
    <div className={`plot${yt.length ? '' : ' noy'}`} role="group" aria-label={label}>
      <div className="parea" style={{ height: h }}>
        {yt.map((v) => <span key={v} className="gl" style={{ top: `${Y(v)}%` }}><em><R>{fy(v)}</R></em></span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{shapes(X, Y)}</svg>
        {children?.(X, Y)}
      </div>
      {xt.length > 0 && <div className="pax">{xt.map((t) => <span key={t.at} className="lab c" style={{ insetInlineStart: `${X(t.at)}%` }}><em>{t.n}</em></span>)}</div>}
    </div>
  );
}
/** A label pinned to a point. pos: up, dn, st (towards the start side), en (towards the end side). */
export function Lab({ x, y, pos = 'up', children, big, cls = '' }: { x: number; y: number; pos?: 'up' | 'dn' | 'st' | 'en'; children: ReactNode; big?: boolean; cls?: string }) {
  return <span className={`lab ${pos}${big ? ' b' : ''} ${cls}`} style={{ insetInlineStart: `${x}%`, top: `${y}%` }}><em>{children}</em></span>;
}
export function Pt({ x, y, tip, tone = '', open }: { x: number; y: number; tip: string; tone?: string; open?: boolean }) {
  return <span className={`pt ${tone}${open ? ' open' : ''}`} tabIndex={0} role="img" aria-label={tip.replace(/\*\*/g, '')} data-tip={tip} style={{ insetInlineStart: `${x}%`, top: `${y}%` }} />;
}

/* ---------- columns ---------- */
export interface Col { n: B; sub?: B; v: number; t: B; tip: B; tone?: string; on?: boolean; pick?: () => void }
export function Columns({ items, max, h = 170, refLine, label }: { items: Col[]; max: number; h?: number; refLine?: { v: number; n: B }; label: B }) {
  const { T } = useStore();
  return (
    <div className="colwrap" role="group" aria-label={T(label)}>
      <div className="cols" style={{ height: h }}>
        {refLine && <span className="rl" style={{ bottom: `${(refLine.v / max) * 100}%` }}><em><Tx b={refLine.n} /></em></span>}
        {items.map((c) => { const inner = <><b><Tx b={c.t} /></b><i className={c.tone ?? ''} style={{ height: `${Math.max(0.8, (c.v / max) * 100)}%` }} /></>; return c.pick
          ? <button type="button" key={c.n[0]} className="col" aria-pressed={!!c.on} aria-label={`${T(c.n)}: ${T(c.t)}`} data-tip={T(c.tip)} onClick={c.pick}>{inner}</button>
          : <div key={c.n[0]} className="col" tabIndex={0} role="img" aria-label={`${T(c.n)}: ${T(c.t)}`} data-tip={T(c.tip)}>{inner}</div>; })}
      </div>
      <div className="colnames">{items.map((c) => <span key={c.n[0]} className={c.on ? 'on' : ''}><Tx b={c.n} />{c.sub && <small><Tx b={c.sub} /></small>}</span>)}</div>
    </div>
  );
}

/* ---------- 100 squares: a share you can count ---------- */
export function Waffle({ v, tone = '', label, tip, size = 'md' }: { v: number; tone?: string; label: B; tip: B; size?: 'md' | 'sm' }) {
  const { T } = useStore(); const n = Math.round(v);
  return <div className={`waffle ${size} ${tone}`} role="img" tabIndex={0} aria-label={T(label)} data-tip={T(tip)}>{Array.from({ length: 100 }, (_, i) => <i key={i} className={i < n ? 'f' : ''} />)}</div>;
}

/* ---------- one bar split into parts, parts named under it ---------- */
export function Split({ parts, max, total, label }: { parts: { n: B; v: number; t: B; tone?: string }[]; max: number; total: B; label: B }) {
  const { T } = useStore();
  return <div className="split" role="group" aria-label={T(label)}><div className="sbar">{parts.map((p) => <span key={p.n[0]} className={p.tone ?? ''} tabIndex={0} role="img" aria-label={`${T(p.n)}: ${T(p.t)}`} data-tip={`**${T(p.n)}** ${T(p.t)}`} style={{ width: `${(p.v / max) * 100}%` }}><em><Tx b={p.n} /></em><b><R>{String(p.v)}</R></b></span>)}</div><p className="stot"><Tx b={total} /></p></div>;
}

/* ---------- change from one value to another, one row each ---------- */
export function Moves({ rows, max, label }: { rows: { n: B; sub?: B; a: number; b: number; t: B; tip: B; tone?: string }[]; max: number; label: B }) {
  const { T } = useStore(); const pc = (v: number) => `${(v / max) * 100}%`;
  return <div className="moves" role="group" aria-label={T(label)}>{rows.map((r) => <div className="mv" key={r.n[0]} tabIndex={0} data-tip={T(r.tip)}><div className="mvh"><b><Tx b={r.n} /></b><span><Tx b={r.t} /></span></div><div className={`mvt ${r.tone ?? ''}`}><i style={{ insetInlineStart: pc(Math.min(r.a, r.b)), width: pc(Math.abs(r.b - r.a)) }} /><u style={{ insetInlineStart: pc(r.a) }} /><s style={{ insetInlineStart: pc(r.b) }} /></div></div>)}</div>;
}

/* ---------- options: what you gain against what it costs. No scores: we have no measured ones ---------- */
export function Balance({ rows }: { rows: { n: B; gain: B; risk: B; past?: B }[] }) {
  const { L, T } = useStore();
  return <div className="balance" role="table" aria-label={L('Options: gain and cost', 'الخيارات: المكسب والتكلفة')}>
    <div className="bh" role="row"><span role="columnheader">{L('What you gain', 'المكسب')}</span><span role="columnheader">{L('Option', 'الخيار')}</span><span role="columnheader">{L('What it costs', 'التكلفة أو المخاطرة')}</span></div>
    {rows.map((o) => <div className="bl" role="row" key={o.n[0]} tabIndex={0} data-tip={o.past ? `**${L('Used before:', 'استُخدم من قبل:')}** ${T(o.past)}` : undefined}><span role="cell" className="g"><i aria-hidden="true">+</i><Tx b={o.gain} /></span><b role="rowheader"><Tx b={o.n} /></b><span role="cell" className="k"><i aria-hidden="true">−</i><Tx b={o.risk} /></span></div>)}
  </div>;
}

/* ---------- a scale of warning levels with a marker ---------- */
export function LevelTrack({ bands, at, name, now, note }: { bands: { l: string; n: B; from: B }[]; at: number; name: B; now: B; note: B }) {
  return <div className="ltrack"><div className="spread"><h3><Tx b={name} /></h3><b className="ltn"><Tx b={now} /></b></div><div className="ltb"><span className="ltm" style={{ insetInlineStart: `${at * 100}%` }} />{bands.map((b) => <span key={b.l} className={b.l}><b><Tx b={b.n} /></b><small><Tx b={b.from} /></small></span>)}</div><p className="read"><Tx b={note} /></p></div>;
}

/** Scenario settings folded into one quiet row. */
export function Panel({ label, children }: { label: B; children: ReactNode }) { return <More className="panel" label={label}>{children}</More>; }
