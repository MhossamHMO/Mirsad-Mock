// Shared building blocks. Text goes through <R> so figures keep their order in Arabic.
import { createContext, Fragment, useContext, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../app/store';
import { LEVEL } from '../data/facts';
import { src } from '../data/sources';
import type { B, EvKind, Lang } from '../data/types';
import type { Level } from '../lib/rules';

const NUM = /(\(\$?\d+(?:\.\d+)? − \$?\d+(?:\.\d+)?\)|[+−-]?\$?\d+(?:[.,]\d+)*[%$]?(?:[–/]\$?\d+(?:[.,]\d+)*[%$]?)*)/g;
const isolate = (s: string) => s.split(NUM).map((x, i) => (i % 2 ? <bdi key={i} dir="ltr" className="n">{x}</bdi> : x));
/** Rich text: **bold**, with every figure isolated left to right. */
export function R({ children }: { children: string }) {
  return <>{children.split('**').map((x, i) => (i % 2 ? <b key={i}>{isolate(x)}</b> : <Fragment key={i}>{isolate(x)}</Fragment>))}</>;
}
/** A pair rendered in the current language. */
export function Tx({ b }: { b: B }) { const { T } = useStore(); return <R>{T(b)}</R>; }

const ICONS: Record<string, string> = {
  arrow: 'M5 12h14M13 6l6 6-6 6', back: 'M15 6l-6 6 6 6', close: 'M6 6l12 12M18 6L6 18', send: 'M12 19V5M6 11l6-6 6 6',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z', sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  up: 'M4 16 10 10l4 4 6-7M15 7h5v5', stack: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5', check: 'M5 12.5 10 17 19 7', split: 'M6 4v6a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v2M18 4v6M6 20v-2', gap: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z',
  rows: 'M4 6h16M4 12h16M4 18h16',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', unlock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.5-2', expand: 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7', shrink: 'M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7',
  swap: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4', chat: 'M4 5h16v11H9l-5 4z', link: 'M8 12h8M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 0 10h-2', undo: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12', file: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7',
};
export function Icon({ name, size = 18, flip }: { name: keyof typeof ICONS | string; size?: number; flip?: boolean }) {
  return <svg className={flip ? 'flip' : undefined} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" strokeDasharray={name === 'gap' ? '3 3' : undefined}><path d={ICONS[name]} /></svg>;
}

/** The Mirsad star, redrawn in SVG from the logo image. */
export function Star({ size = 36, mono, className }: { size?: number; mono?: boolean; className?: string }) {
  const navy = mono ? 'currentColor' : 'var(--brand-navy)'; const teal = mono ? 'currentColor' : 'var(--star-arm)';
  const arm = 'M0-220 45-53 0-6-45-53ZM0-185-35-53 0-18Z'; const small = 'M141-141 45-83 52-57 57-52 83-45ZM118-118 54-60 60-54Z';
  return (
    <svg className={className} width={size} height={size} viewBox="-224 -224 448 448" aria-hidden="true" fillRule="evenodd">
      {[0, 90, 180, 270].map((a) => <path key={`s${a}`} d={small} fill={navy} transform={`rotate(${a})`} />)}
      {[90, 180, 270].map((a) => <path key={a} d={arm} fill={navy} transform={`rotate(${a})`} />)}
      <path d={arm} fill={teal} />
    </svg>
  );
}

export const EV: Record<EvKind, B> = { off: ['Official', 'رسمي'], exp: ['Expert report', 'تقرير خبراء'], calc: ['Our calculation', 'حسابنا'], press: ['Press', 'صحافة'], na: ['Not available', 'غير متاح'] };
const EVI: Record<EvKind, ReactNode> = {
  off: <path d="M6 1 10 2.5v3.2c0 2.4-1.7 4.3-4 5.3-2.3-1-4-2.9-4-5.3V2.5z" fill="currentColor" />,
  exp: <path d="M1.5 2.5h3.5a1 1 0 0 1 1 1V10a1 1 0 0 0-1-1H1.5zM10.5 2.5H7a1 1 0 0 0-1 1V10a1 1 0 0 1 1-1h3.5z" fill="currentColor" />,
  calc: <path d="M9.5 2H8a2 2 0 0 0-2 2l-1 5.5a1.6 1.6 0 0 1-2.4 1M3.4 5.4h5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />,
  press: <path d="M1.5 2h9v8h-9zM3.5 4.5h5M3.5 6.5h5M3.5 8.2h3" fill="none" stroke="currentColor" strokeWidth="1.2" />,
  na: <circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2 1.6" />,
};
export function EvTag({ k }: { k: EvKind }) { const { T } = useStore(); return <span className={`ev ${k}`}><svg width="13" height="13" viewBox="0 0 12 12" aria-hidden="true">{EVI[k]}</svg>{T(EV[k])}</span>; }

/** Language of the text around a label, when it differs from the app's (an Arabic answer in the English app). */
export const ReadIn = createContext<Lang | null>(null);
function useRead() { const s = useStore(); const l = useContext(ReadIn) ?? s.lang; return { openEv: s.openEv, T: (b: B) => b[l === 'ar' ? 1 : 0], L: (en: string, ar: string) => (l === 'ar' ? ar : en) }; }

/** Evidence label. Opens the evidence panel; AR or EN marks the language of the original document. */
export function Ev({ id, with: more = [], page }: { id: string; with?: string[]; page?: boolean }) {
  const { openEv, T, L } = useRead(); const s = src(id);
  const dl = s.lang === 'ar' ? 'AR' : s.lang === 'en' ? 'EN' : null;
  return (
    <button type="button" className={`ev ${s.k}`} onClick={() => openEv([id, ...more])} title={`${T(s.doc)}${s.page ? `, ${T(s.page)}` : ''}`}
      aria-label={`${L('Evidence', 'الدليل')}: ${T(EV[s.k])}, ${T(s.doc)}${dl ? `, ${dl === 'AR' ? L('original in Arabic', 'الأصل بالعربية') : L('original in English', 'الأصل بالإنجليزية')}` : ''}`}>
      <svg width="13" height="13" viewBox="0 0 12 12" aria-hidden="true">{EVI[s.k]}</svg>{T(EV[s.k])}{page && s.page ? <span><R>{T(s.page)}</R></span> : null}{dl && <span className="dl" lang="en">{dl}</span>}
    </button>
  );
}
/** Several sources as one quiet chip per evidence kind, with a count. Each opens every source it stands for. */
export function Evs({ ids }: { ids: string[] }) {
  const { openEv, T, L } = useRead(); const kinds = [...new Set(ids.map((i) => src(i).k))];
  return <>{kinds.map((k) => {
    const own = ids.filter((i) => src(i).k === k); if (own.length === 1) return <Ev key={k} id={own[0]} />;
    const langs = [...new Set(own.map((i) => src(i).lang))].filter((l) => l === 'ar' || l === 'en');
    return <button type="button" key={k} className={`ev ${k}`} onClick={() => openEv(own)} title={own.map((i) => T(src(i).doc)).join(', ')} aria-label={L(`Evidence: ${T(EV[k])}, ${own.length} sources`, `الدليل: ${T(EV[k])}، ${own.length} مصادر`)}><svg width="13" height="13" viewBox="0 0 12 12" aria-hidden="true">{EVI[k]}</svg>{T(EV[k])}<span className="n">×{own.length}</span>{langs.map((l) => <span key={l} className="dl" lang="en">{l.toUpperCase()}</span>)}</button>;
  })}</>;
}

export function Lvl({ l, children }: { l: Level | 'na'; children?: ReactNode }) { const { T } = useStore(); return <span className={`lvl ${l}`}>{children ?? T(LEVEL[l])}</span>; }
export function Illus() { const { L } = useStore(); return <span className="illus">{L('Illustrative data', 'بيانات توضيحية')}</span>; }

export function Seg<V extends number | string>({ label, value, options, onChange, show, small }: { label: string; value: V; options: readonly V[]; onChange: (v: V) => void; show: (v: V) => ReactNode; small?: boolean }) {
  return <div className={`seg${small ? ' sm' : ''}`} role="group" aria-label={label}>{options.map((o) => <button type="button" key={String(o)} aria-pressed={o === value} onClick={() => onChange(o)}>{show(o)}</button>)}</div>;
}
export function Card({ span = 12, title, sub, children, foot, id, className = '' }: { span?: 4 | 5 | 6 | 7 | 8 | 12; title?: B; sub?: B; children?: ReactNode; foot?: ReactNode; id?: string; className?: string }) {
  return <section id={id} className={`card c${span} ${className}`}>{title && <h2><Tx b={title} /></h2>}{sub && <p className="read"><Tx b={sub} /></p>}{children}{foot && <div className="foot">{foot}</div>}</section>;
}
export function More({ label, children, className = '' }: { label: B; children: ReactNode; className?: string }) { return <details className={`more ${className}`}><summary><span><Tx b={label} /></span></summary>{children}</details>; }
export function Go({ to, children, pri, keyAction, onClick }: { to: string; children: ReactNode; pri?: boolean; keyAction?: boolean; onClick?: () => void }) { return <Link className={`btn${pri ? ' pri' : ''}${keyAction ? ' cta' : ''}`} to={to} onClick={onClick}>{children}{(pri || keyAction) && <Icon name="arrow" size={16} flip />}</Link>; }

/** A position along a bar. --lab keeps room for the value label on narrow screens. */
export const along = (pc: number) => `calc((100% - var(--lab)) * ${(pc / 100).toFixed(4)})`;
/** Horizontal bar. Pass `low` for a range from low to value. */
export function Bar({ name, sub, value, low, max, label, tone = '', ref18 }: { name: ReactNode; sub?: ReactNode; value: number; low?: number; max: number; label: ReactNode; tone?: string; ref18?: number }) {
  const l = ((low ?? 0) / max) * 100; const r = Math.min(100, (value / max) * 100);
  return <div className="br"><div className="nm">{name}{sub && <small>{sub}</small>}</div><div className="trk"><i className={`${tone} ${low !== undefined ? 'rng' : ''}`} style={{ insetInlineStart: along(l), width: along(r - l) }} />{ref18 !== undefined && <span className="ref" style={{ insetInlineStart: along((ref18 / max) * 100) }} />}<span className="val" style={{ insetInlineStart: along(r) }}>{label}</span></div></div>;
}

const DASH: { to: string; n: B; s: B }[] = [
  { to: '/dashboards/oil', n: ['Oil and the budget', 'النفط والموازنة'], s: ['Use case 2', 'حالة الاستخدام 2'] },
  { to: '/dashboards/debt', n: ['Rates and debt service', 'الفائدة وخدمة الدين'], s: ['Use case 3, main example', 'حالة الاستخدام 3، المثال الرئيسي'] },
  { to: '/dashboards/external', n: ['External debt measures', 'مؤشرات الدين الخارجي'], s: ['Use case 4', 'حالة الاستخدام 4'] },
];
/** One quiet line under the page title: what kind of data this is, and its date. */
export function Stamp({ b }: { b?: B }) { return <div className="stamp"><Illus /><span><Tx b={b ?? ['Figures as of 8 Dec 2026', 'الأرقام حتى 8 ديسمبر 2026']} /></span></div>; }
export interface Purpose { decision: B; why: B; shows: B; read: B }
export function PageHead({ title, lead, crumbs, dash, purpose, stamp }: { title: B; lead?: B; crumbs?: B[]; dash?: string; purpose?: Purpose; stamp?: B }) {
  const { L } = useStore();
  return (
    <>
      {crumbs && <div className="crumbs"><Link to="/"><Icon name="back" size={16} flip />{L('Home', 'الرئيسية')}</Link>{crumbs.map((c, i) => <Fragment key={i}><span aria-hidden="true">›</span><span><Tx b={c} /></span></Fragment>)}</div>}
      <div className="head pagehead"><Star size={300} mono className="emblem" /><div><h1><Tx b={title} /></h1>{lead && <p className="lead"><Tx b={lead} /></p>}<Stamp b={stamp} /></div></div>
      {dash && <nav className="subtabs" aria-label={L('Dashboards', 'لوحات المتابعة')}>{DASH.map((d) => <Link key={d.to} to={d.to} className={d.to === dash ? 'on' : ''} aria-current={d.to === dash ? 'page' : undefined}><Tx b={d.n} /><small><Tx b={d.s} /></small></Link>)}</nav>}
      {purpose && <><div className="purpose one"><div><b>{L('Decision it supports', 'القرار الذي تدعمه')}</b><p><Tx b={purpose.decision} /></p></div></div>
        <More className="howto" label={['Why this dashboard, and how to read it', 'لماذا هذه اللوحة وكيف تُقرأ']}><p><Tx b={purpose.why} /></p><p><Tx b={purpose.shows} /></p><p><Tx b={purpose.read} /></p></More></>}
    </>
  );
}
