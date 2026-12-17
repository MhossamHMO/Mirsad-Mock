import type { CSSProperties } from 'react';
// Charts, tables and controls shared by dashboards, reports and crisis mode. Bars are HTML, the gauge is SVG.
import { useNavigate } from 'react-router-dom';
import { useStore } from '../app/store';
import { DEBT_OPTIONS, DUE, GLOBAL, MEASURES, OPTIONS, PAST, YEARS } from '../data/facts';
import { effects, taxAfter } from '../data/reports';
import { GLOSSARY, src } from '../data/sources';
import type { B, DocDef, Inputs } from '../data/types';
import { sourcesOf } from '../lib/reportModel';
import { DEFICIT, OIL_AVG, oilCost, oilLevel, rateCost, SUEZ, usdCost, type Level } from '../lib/rules';
import { egp, egpRange } from '../lib/text';
import { DOCLANG } from './Evidence';
import { along, Bar, Ev, Evs, EvTag, Icon, R, Seg, Tx } from './ui';

/* ---------- controls: what an official can change ---------- */
export function Controls({ keys, value, onChange }: { keys: (keyof Inputs)[]; value: Inputs; onChange: (p: Partial<Inputs>) => void }) {
  const { L, T } = useStore();
  const pc = (v: number, sign: string) => (v === 0 ? L('None', 'لا شيء') : <bdi dir="ltr" className="n">{sign}{v}%</bdi>);
  const one = (k: keyof Inputs) => {
    switch (k) {
      case 'oil': return <label className="ctl" key={k}><span className="l">{L('Oil price, $ a barrel', 'سعر النفط، دولار للبرميل')}<b><R>{L(`$${value.oil}`, `$${value.oil}`)}</R></b></span><input type="range" min={60} max={150} step={1} style={{ '--p': `${((value.oil - 60) / 90) * 100}%` } as CSSProperties} value={value.oil} onChange={(e) => onChange({ oil: +e.target.value })} aria-valuetext={`$${value.oil}`} /></label>;
      case 'usd': return <label className="ctl" key={k}><span className="l">{L('Dollar above the plan of EGP 49', 'الدولار فوق افتراض 49 جنيهًا')}<b><R>{value.usd ? L(`+EGP ${value.usd}`, `+${value.usd} جنيه`) : L('On plan', 'وفق الخطة')}</R></b></span><input type="range" min={0} max={10} step={1} style={{ '--p': `${value.usd * 10}%` } as CSSProperties} value={value.usd} onChange={(e) => onChange({ usd: +e.target.value })} aria-valuetext={`EGP ${value.usd}`} /></label>;
      case 'months': return <div className="ctl" key={k}><span className="l">{L('For how long', 'لأي مدة')}</span><Seg label={L('For how long', 'لأي مدة')} value={value.months} options={[3, 6, 9, 12]} onChange={(v) => onChange({ months: v })} show={(v) => <R>{v === 12 ? L('1 year', 'عام') : L(`${v} months`, `${v} أشهر`)}</R>} /></div>;
      case 'pts': return <div className="ctl" key={k}><span className="l">{L('Domestic rates above plan', 'الفائدة المحلية فوق الخطة')}</span><Seg label={L('Domestic rates above plan', 'الفائدة المحلية فوق الخطة')} value={value.pts} options={[0, 1, 2]} onChange={(v) => onChange({ pts: v })} show={(v) => (v === 0 ? L('On plan', 'وفق الخطة') : <R>{L(`+${v} ${v > 1 ? 'points' : 'point'}`, `+${v} نقطة`)}</R>)} /></div>;
      case 'suez': return <div className="ctl" key={k}><span className="l">{L('Fall in Suez fees', 'انخفاض رسوم السويس')}</span><Seg label={L('Fall in Suez fees', 'انخفاض رسوم السويس')} value={value.suez} options={[0, 10, 15, 20]} onChange={(v) => onChange({ suez: v })} show={(v) => pc(v, '−')} /></div>;
      case 'act': return <div className="ctl" key={k}><span className="l">{L('Fall in economic activity', 'تراجع النشاط الاقتصادي')}</span><Seg label={L('Fall in economic activity', 'تراجع النشاط الاقتصادي')} value={value.act} options={[0, 0.5, 0.7, 1]} onChange={(v) => onChange({ act: v })} show={(v) => pc(v, '−')} /></div>;
    }
  };
  return <div aria-label={T(['Settings', 'الإعدادات'])}>{keys.map(one)}</div>;
}

/** Opens a report with the current what-if. A report already started keeps its text; only its settings change. */
export function ReportButton({ id, inputs, pri = true, label }: { id: string; inputs: Inputs; pri?: boolean; label?: B }) {
  const { docs, startReport, setSettings, T, setAsk } = useStore(); const nav = useNavigate();
  return <button className={`btn${pri ? ' cta' : ''}`} onClick={() => { if (docs[id].ready) setSettings(id, inputs); else startReport(id, inputs); setAsk({ full: false }); nav(`/reports/${id}`); }}><Icon name="file" size={16} />{docs[id].ready ? T(['Open the report', 'فتح التقرير']) : T(label ?? ['Create the report', 'إنشاء التقرير'])}</button>;
}

/* ---------- oil gauge ---------- */
const BANDS: { l: Level; a: number; b: number }[] = [{ l: 'ok', a: 60, b: 75 }, { l: 'watch', a: 75, b: 90 }, { l: 'high', a: 90, b: 105 }, { l: 'sev', a: 105, b: 130 }];
export function OilGauge() {
  const { L, T, lang } = useStore(); const m = lang === 'ar' ? -1 : 1; /* the dial runs the same way as its labels */ const part = (v: number) => { const k = v >= 105 ? 3 : v >= 90 ? 2 : v >= 75 ? 1 : 0; const b = BANDS[k]; return (k + (v - b.a) / (b.b - b.a)) / 4; }; const rad = (v: number) => Math.PI * (1 - part(v));
  const pt = (v: number, r: number) => `${150 + m * Math.cos(rad(v)) * r} ${150 - Math.sin(rad(v)) * r}`;
  const now = oilLevel(OIL_AVG);
  return (
    <div className="gaugebox">
      <svg className="gauge" viewBox="-24 -12 348 182" direction="ltr" role="img" aria-label={L('Oil has averaged $102 since July. The budget assumes $75. Level: High.', 'بلغ متوسط النفط $102 منذ يوليو. وتفترض الموازنة $75. المستوى: مرتفع.')}>
        {BANDS.map((b) => <path key={b.l} d={`M${pt(b.a + 0.5, 118)} A118 118 0 0 ${m > 0 ? 1 : 0} ${pt(b.b - 0.5, 118)}`} fill="none" strokeWidth={b.l === now ? 22 : 14} stroke={`var(--${b.l}-dot)`} opacity={b.l === now ? 1 : 0.45} />)}
        {[60, 75, 90, 105, 130].map((v) => <text key={v} x={pt(v, 147).split(' ')[0]} y={pt(v, 147).split(' ')[1]} textAnchor="middle" dominantBaseline="middle">{L(`$${v}`, `$${v}`)}</text>)}
        <path d={`M${pt(OIL_AVG, 106)} L${pt(OIL_AVG, 72)}`} stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
        <text className="gv" x="150" y="136" textAnchor="middle">{L('$102', '$102')}</text><text x="150" y="160" textAnchor="middle">{L('average since July', 'المتوسط منذ يوليو')}</text>
      </svg>
      <div className="scale">{BANDS.map((b) => <span key={b.l} className={`lvl ${b.l}${b.l === now ? ' cur' : ''}`}>{T(({ ok: ['Normal', 'طبيعي'], watch: ['Watch', 'مراقبة'], high: ['High', 'مرتفع'], sev: ['Severe', 'حرج'] } as Record<Level, B>)[b.l])}</span>)}</div>
      <p className="src" style={{ textAlign: 'center', marginTop: 10 }}>{L('These limits are our proposal.', 'هذه الحدود اقتراحنا.')}</p>
    </div>
  );
}

/* ---------- rates ---------- */
export function GlobalRates() {
  const { L } = useStore();
  return <div className="bars">{GLOBAL.map((g) => {
    const x = (v: number) => (v / 7) * 100;
    return <div className="br" key={g.s}><div className="nm"><Tx b={g.n} /><small><Tx b={g.when} /></small></div><div className="trk"><span className="ln" style={{ insetInlineStart: along(x(g.was)), width: along(x(g.now - g.was)) }} /><span className="dot was" style={{ insetInlineStart: along(x(g.was)) }} /><span className="dot" style={{ insetInlineStart: along(x(g.now)) }} /><span className="val" style={{ insetInlineStart: along(x(g.now)), marginInlineStart: 6 }}><R>{L(`${g.was.toFixed(2)}% to ${g.now.toFixed(2)}%`, `${g.was.toFixed(2)}% إلى ${g.now.toFixed(2)}%`)}</R></span></div></div>;
  })}<div className="sources-row"><Evs ids={['fed', 'us10', 'ecb']} /></div></div>;
}
export function EgyptRates() {
  const { L } = useStore();
  return <><div className="bars">
    <Bar name={L('Budget plan', 'افتراض الموازنة')} sub={L('Yearly average, all bills and bonds', 'متوسط سنوي لكل الأذون والسندات')} value={18} max={33} label="18%" tone="soft" ref18={18} />
    <Bar name={L('Central bank rate', 'سعر البنك المركزي')} sub={L('Deposit rate, 29 Oct 2026', 'سعر الإيداع، 29 أكتوبر 2026')} value={20} max={33} label="20%" ref18={18} />
    <Bar name={L('91-day bill', 'أذون 91 يومًا')} sub={L('One bill type, May 2026', 'نوع واحد، مايو 2026')} value={24.03} max={33} label="24.03%" ref18={18} />
  </div><div className="caution">{L('Measured differently. The gap is a reason to look closer, not a cost.', 'تُقاس بطرق مختلفة. الفجوة سبب للتدقيق وليست تكلفة.')}</div><div className="sources-row"><Evs ids={['budRate', 'tbill', 'cbe']} /></div></>;
}
export function RateScen({ i }: { i: Inputs }) {
  const { L } = useStore(); const u = i.usd || 1;
  return <><div className="scroll"><table><thead><tr><th>{L('Domestic rates', 'الفائدة المحلية')}</th><th>{L('Extra interest a year', 'فوائد إضافية سنويًا')}</th><th>{L('Deficit, % of GDP', 'العجز، % من الناتج')}</th><th><R>{L(`Separately: dollar up EGP ${u}`, `منفصلًا: الدولار أعلى بـ ${u} جنيه`)}</R></th></tr></thead>
    <tbody>{[0, 1, 2].map((p) => <tr key={p} className={p === i.pts ? 'hit' : ''}><th>{p === 0 ? L('On plan', 'وفق الخطة') : <R>{L(`+${p} ${p > 1 ? 'points' : 'point'}`, `+${p} نقطة`)}</R>}</th><td>{p === 0 ? L('None', 'لا شيء') : <b><Tx b={egp(rateCost(p))} /></b>}</td><td><R>{`${DEFICIT[p]}%`}</R></td><td><Tx b={egp(usdCost(u))} /></td></tr>)}</tbody></table></div><div className="sources-row"><Ev id="budSens" page /></div></>;
}

/* ---------- oil ---------- */
export function OilCompare() {
  const { L } = useStore(); const bn = (s: string) => L(`EGP ${s} bn`, `${s.replace('–', ' إلى ')} مليار جنيه`);
  const rows: { n: string; v: number; low?: number; t: string; s: string; tone?: string }[] = [
    { n: L('Budget statement 2022/23 (old)', 'البيان المالي 2022/23 (قديم)'), v: 1, t: L('more than EGP 1 bn', 'أكثر من 1 مليار جنيه'), s: 'oilOld', tone: 'soft' },
    { n: L('World Bank, 2022', 'البنك الدولي، 2022'), v: 2.5, t: bn('2.5'), s: 'oilRange' },
    { n: L('Press, one professor', 'صحافة، أستاذ جامعي'), v: 3.2, t: bn('3.2'), s: 'oilPress' },
    { n: L('Press, specialists', 'صحافة، متخصصون'), low: 3, v: 4, t: bn('3–4'), s: 'oilRange' },
    { n: L('The range we use', 'النطاق الذي نستخدمه'), low: 2.5, v: 4, t: bn('2.5–4'), s: 'oilRange', tone: 'teal' },
  ];
  return <><p className="lbl mt">{L('Cost of each $1 on oil, for a full year', 'تكلفة كل $1 في سعر النفط لعام كامل')}</p><div className="bars">{rows.map((r) => <Bar key={r.n} name={<R>{r.n}</R>} value={r.v} low={r.low} max={6.6} tone={r.tone} label={<span dir="auto"><R>{r.t}</R></span>} />)}</div><div className="sources-row"><Ev id="oilOld" page /><Ev id="oilPress" /><Ev id="oilRange" /></div></>;
}
export function OilScen({ i }: { i: Inputs }) {
  const { L } = useStore(); const own = oilCost(i.oil, i.months);
  const rows = [90, 102, 120].map((p) => ({ p, m: 12, own: false, r: oilCost(p)! }));
  if (own && !rows.some((r) => r.p === i.oil && i.months === 12)) rows.push({ p: i.oil, m: i.months, own: true, r: own });
  const max = Math.max(...rows.map((r) => r.r[1])) * 1.55;
  return <><div className="bars">{rows.map((r, k) => <Bar key={k} name={<R>{L(`Oil at $${r.p}`, `النفط عند $${r.p}`)}</R>} sub={<R>{`${r.m === 12 ? L('full year', 'عام كامل') : L(`${r.m} months`, `${r.m} أشهر`)}${r.own ? L(', your case', '، حالتك') : ''}`}</R>} low={r.r[0]} value={r.r[1]} max={max} tone={r.own ? 'teal' : ''} label={<span dir="auto"><Tx b={egpRange(r.r)} /></span>} />)}</div><div className="formula"><R>{L('($ price − $75) × EGP 2.5–4 bn × months ÷ 12', '(السعر − $75) × 2.5 إلى 4 مليار جنيه × الأشهر ÷ 12')}</R></div><div className="sources-row"><Ev id="oilRange" /></div></>;
}
export function OptionsTable({ rows }: { rows: { n: B; gain: B; risk: B; past?: B }[] }) {
  const { L } = useStore(); const past = rows.some((r) => r.past);
  return <div className="scroll"><table className={past ? 'opts four' : 'opts'}><thead><tr><th>{L('Option', 'الخيار')}</th><th>{L('What you gain', 'المكسب')}</th><th>{L('What it costs', 'التكلفة أو المخاطرة')}</th>{past && <th>{L('Used before in Egypt', 'استُخدم في مصر من قبل')}</th>}</tr></thead><tbody>{rows.map((o) => <tr key={o.n[0]}><th><Tx b={o.n} /></th><td><Tx b={o.gain} /></td><td><Tx b={o.risk} /></td>{past && o.past && <td><Tx b={o.past} /></td>}</tr>)}</tbody></table></div>;
}

/* ---------- external debt ---------- */
export function Measures() {
  const { L } = useStore();
  return <div className="minis">{MEASURES.map((m) => <div className="mini" key={m.n[0]}><div className="spread"><h3><Tx b={m.n} /></h3>{m.good !== null && <span className={`lvl ${m.good ? 'ok' : 'high'}`}>{m.good ? L('Improving', 'يتحسن') : L('Harder', 'أصعب')}</span>}</div><p className="read"><Tx b={m.q} /></p><div className="bars">{YEARS.map((y, k) => <Bar key={y[0]} name={<Tx b={y} />} value={m.v[k]} max={m.max * 1.25} tone={k === 2 ? '' : 'soft'} label={<span dir="auto"><Tx b={m.f(m.v[k])} /></span>} />)}</div></div>)}</div>;
}
export function Due() {
  const { L } = useStore();
  return <><div className="bars">{DUE.map((d) => <Bar key={d.n[0]} name={<Tx b={d.n} />} value={d.v} max={31} label={<span dir="auto"><R>{L(`$${d.v} bn`, `${d.v} مليار دولار`)}</R></span>} />)}</div><div className="sources-row"><Ev id="due" /></div></>;
}
export function ImfViews() {
  const { L } = useStore(); const v = (n: string) => <span dir="auto"><R>{L(`$${n} bn`, `${n} مليار دولار`)}</R></span>;
  return <><div className="bars"><Bar name={L('Previous IMF review', 'مراجعة الصندوق السابقة')} value={63.4} max={90} tone="soft" label={v('63.4')} /><Bar name={L('August 2026 review', 'مراجعة أغسطس 2026')} value={59.2} max={90} label={v('59.2')} /></div><div className="sources-row"><Ev id="imfPay" page /></div></>;
}
export function SuezScen({ i }: { i: Inputs }) {
  const { L } = useStore();
  return <><div className="bars">{[10, 15, 20].map((p) => <Bar key={p} name={<R>{L(`Fees down ${p}%`, `الرسوم أقل بـ ${p}%`)}</R>} value={SUEZ[p]} max={52} tone={p === i.suez ? 'teal' : 'soft'} label={<span dir="auto"><Tx b={egp(SUEZ[p])} /></span>} />)}</div><div className="sources-row"><Ev id="suezRule" page /></div></>;
}

/* ---------- crisis ---------- */
export function Effects({ i }: { i: Inputs }) {
  const { L } = useStore(); const list = effects(i); const tax = taxAfter(i); const max = Math.max(1, ...list.map((e) => e.mid));
  return <div className="effects">{list.map((e) => <div className="eff" key={e.id}><div className="tt"><Tx b={e.n} /></div><div className="v"><Tx b={e.v} /></div><div className="trk" style={{ height: 14 }}><i style={{ width: `${(e.mid / max) * 100}%` }} /></div><p className="rule"><Tx b={e.rule} /></p><div className="row">{src(e.s).k !== e.kind && <EvTag k={e.kind} />}<Ev id={e.s} /></div></div>)}
    {tax && <div className="eff"><div className="tt">{L('Tax revenue, share of GDP', 'الإيرادات الضريبية من الناتج')}</div><div className="v"><R>{L(`14.4% to ${tax}%`, `من 14.4% إلى ${tax}%`)}</R></div><div className="row"><Ev id="actRule" page /></div></div>}
    {!list.length && !tax && <div className="eff idle"><p>{L('Choose a shock to see its effect.', 'اختر صدمة لترى أثرها.')}</p></div>}
    <div className="caution" style={{ margin: 0 }}>{L('Shown separately, never added up: the effects overlap.', 'تُعرض منفصلة ولا تُجمع أبدًا، لأن الآثار متداخلة.')}</div></div>;
}
export function Past() {
  const { L } = useStore();
  return <div className="scroll"><table className="past"><thead><tr><th />{PAST.map((p) => <th key={p.id}><Tx b={p.n} /></th>)}</tr></thead><tbody>
    <tr><th>{L('Oil', 'النفط')}</th>{PAST.map((p) => <td key={p.id}><Tx b={p.oil} /></td>)}</tr>
    <tr><th>{L('What happened', 'ما الذي حدث')}</th>{PAST.map((p) => <td key={p.id}><Tx b={p.happened} /></td>)}</tr>
    <tr><th>{L('What Egypt did', 'ما فعلته مصر')}</th>{PAST.map((p) => <td key={p.id}><Tx b={p.did} /></td>)}</tr>
    <tr><th>{L('What followed', 'ما تلا ذلك')}</th>{PAST.map((p) => <td key={p.id}><Tx b={p.followed} /><div className="sources-row">{p.s.map((s) => <Ev key={s} id={s} page />)}</div></td>)}</tr>
  </tbody></table></div>;
}
const STEPS: { w: B; d: B }[] = [
  { w: ['First: can start now', 'أولًا: يمكن بدؤه الآن'], d: ['Cut government energy use. Check the reserves set aside (5% of spending limits).', 'خفض استهلاك الطاقة الحكومي. مراجعة الاحتياطي المجنّب (5% من سقوف الإنفاق).'] },
  { w: ['Next: needs a decision', 'تاليًا: يحتاج قرارًا'], d: ['Fuel prices. Whether to let the pound move, as in 2026.', 'أسعار الوقود. وهل يُترك الجنيه يتحرك كما في 2026.'] },
  { w: ['Later: takes months', 'لاحقًا: يستغرق شهورًا'], d: ['Borrow for longer. Spread out repayments. Consider price protection.', 'الاقتراض لآجال أطول. توزيع السداد. دراسة التحوط السعري.'] },
];
export const Steps = () => <dl className="meta" style={{ gap: '12px 20px', fontSize: 16 }}>{STEPS.map((s) => [<dt key={s.w[0]} style={{ fontWeight: 700 }}><Tx b={s.w} /></dt>, <dd key={s.d[0]}><Tx b={s.d} /></dd>])}</dl>;

export function SourceList({ ids }: { ids: string[] }) {
  const { openEv } = useStore();
  return <ul className="tlist">{ids.map((id) => { const s = src(id); return <li key={id}><button onClick={() => openEv([id])}><EvTag k={s.k} /><span><b><Tx b={s.k === 'na' ? s.says : s.doc} /></b>{s.page && <small><Tx b={s.page} /></small>}{s.file && <small><bdi dir="ltr">{s.file}</bdi></small>}</span>{s.k !== 'na' && <span className="lang"><Tx b={DOCLANG[s.lang]} /></span>}</button></li>; })}</ul>;
}
export const termsOf = (ids: string[]) => [...new Set(ids.flatMap((id) => src(id).terms ?? []))].map((t) => GLOSSARY.find((g) => g.id === t)!);

/** One chart or table per report section, named in data/reports.ts. */
export function Block({ name, i, def }: { name: string; i: Inputs; def: DocDef }) {
  switch (name) {
    case 'sources': return <SourceList ids={sourcesOf(def)} />;
    case 'oilCompare': return <OilCompare />; case 'oilScen': return <OilScen i={i} />; case 'oilOptions': return <OptionsTable rows={OPTIONS} />;
    case 'globalRates': return <GlobalRates />; case 'egyptRates': return <EgyptRates />; case 'rateScen': return <RateScen i={i} />; case 'debtOptions': return <OptionsTable rows={DEBT_OPTIONS} />;
    case 'imfViews': return <ImfViews />; case 'measures': return <Measures />; case 'suezScen': return <SuezScen i={i} />; case 'due': return <Due />;
    case 'effects': return <Effects i={i} />; case 'past': return <Past />; case 'steps': return <Steps />;
    default: return null;
  }
}
