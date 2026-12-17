// The charts on the dashboards. Each answers one question behind the dashboard's decision.
// Figures come from Use-cases.md through data/facts.ts, data/sources.ts and lib/rules.ts.
import type { CSSProperties, ReactNode } from 'react';
import { useStore } from '../app/store';
import { DUE, GLOBAL, MEASURES, SIGNS, YEARS } from '../data/facts';
import type { B } from '../data/types';
import { DEFICIT, OIL_AVG, oilCost, rateCost, SUEZ } from '../lib/rules';
import { egp, egpRange } from '../lib/text';
import { ChartCard, Columns, Lab, LevelTrack, Moves, Plot, Pt, Split, Tips, Waffle } from './charts';
import { Bar, Ev, Evs, R, Seg, Tx } from './ui';

type Span = 4 | 5 | 6 | 7 | 8 | 12;
const usd = (v: number): B => [`$${v.toFixed(1)} bn`, `${v.toFixed(1)} مليار دولار`];
const pct = (v: number): B => [`${v}%`, `${v}%`];

/* ================= oil ================= */
const MONTHS: [number, B][] = [[1.5, ['Jan', 'يناير']], [3.5, ['Mar', 'مارس']], [5.5, ['May', 'مايو']], [7.5, ['Jul', 'يوليو']], [9.5, ['Sep', 'سبتمبر']], [11.5, ['Nov', 'نوفمبر']]];
export function OilPath({ span }: { span: Span }) {
  const { L } = useStore(); const END = 12.26; // 8 December
  return (
    <ChartCard span={span} title={['Is oil on plan this year?', 'هل النفط وفق الخطة هذا العام؟']} so={['No. Since July it has averaged **$27 above** the budget\'s $75.', 'لا. منذ يوليو بلغ المتوسط **أعلى بـ $27** من افتراض الموازنة $75.']}
      rows={[[['February 2026, monthly average', 'فبراير 2026، متوسط شهري'], ['$71', '$71']], [['April 2026, monthly average', 'أبريل 2026، متوسط شهري'], ['$117', '$117']], [['July to 8 December 2026, average', 'يوليو إلى 8 ديسمبر 2026، المتوسط'], ['$102', '$102']], [['Budget plan 2026/27', 'افتراض موازنة 2026/27'], ['$75', '$75']], [['March 2026, fuel prices', 'مارس 2026، أسعار الوقود'], ['Up EGP 3 a litre', 'زيادة 3 جنيهات للتر']], [['10 December 2026, fuel prices', '10 ديسمبر 2026، أسعار الوقود'], ['Up 9.1–19.2%', 'زيادة 9.1% إلى 19.2%']]]}
      ev={<><Evs ids={['oilAvg', 'oilMonths', 'oilPlan', 'fuel']} /><span className="src">{L('We hold 3 oil points. Months between them are not drawn.', 'لدينا 3 نقاط للنفط. ولا نرسم الأشهر بينها.')}</span></>}>
      <Plot h={300} x={[1, 13]} y={[40, 130]} yt={[50, 75, 100, 125]} fy={(v) => `$${v}`} xt={MONTHS.map(([at, n]) => ({ at, n: <Tx b={n} /> }))} label={L('Oil in 2026: $71 in February, $117 in April, $102 on average from July to 8 December, against a plan of $75', 'النفط في 2026: $71 في فبراير، و$117 في أبريل، و$102 في المتوسط من يوليو إلى 8 ديسمبر، مقابل افتراض $75')}
        shapes={(X, Y) => <>
          <rect className="gapfill" x={X(7)} width={X(END) - X(7)} y={Y(102)} height={Y(75) - Y(102)} />
          <path className="ln thin dash" d={`M${X(2.5)} ${Y(71)} L${X(4.5)} ${Y(117)}`} />
          <path className="ln ref" d={`M${X(7)} ${Y(75)} L${X(13)} ${Y(75)}`} />
          <path className="ln hot" d={`M${X(7)} ${Y(102)} L${X(END)} ${Y(102)}`} />
          <path className="ln flag" d={`M${X(3.5)} ${Y(60)} V100 M${X(12.32)} ${Y(60)} V100`} />
        </>}>
        {(X, Y) => <>
          <Pt x={X(2.5)} y={Y(71)} tip={L('**February 2026** Oil averaged $71', '**فبراير 2026** متوسط النفط $71')} /><Lab x={X(2.5)} y={Y(71)} pos="dn"><R>$71</R></Lab>
          <Pt x={X(4.5)} y={Y(117)} tip={L('**April 2026** Oil averaged $117, during the war', '**أبريل 2026** متوسط النفط $117 خلال الحرب')} /><Lab x={X(4.5)} y={Y(117)} pos="en"><R>{L('$117 in April', '$117 في أبريل')}</R></Lab>
          <span className="hit" tabIndex={0} role="img" aria-label={L('Average since July $102', 'المتوسط منذ يوليو $102')} data-tip={L('**July to 8 December** Average $102. This is the number the warning level uses.', '**يوليو إلى 8 ديسمبر** المتوسط $102. وهو الرقم الذي يُبنى عليه مستوى الإنذار.')} style={{ insetInlineStart: `${X(7)}%`, width: `${X(END) - X(7)}%`, top: `${Y(106)}%`, height: `${Y(71) - Y(106)}%` }} />
          <Lab x={X(9.6)} y={Y(102)} big><R>{L('$102 average since July', '$102 المتوسط منذ يوليو')}</R></Lab>
          <Lab x={X(9.6)} y={Y(93)} pos="dn" cls="hi"><R>{L('$27 above plan', 'أعلى بـ $27 من الخطة')}</R></Lab>
          <Lab x={X(9.6)} y={Y(75)} pos="dn"><R>{L('$75 budget plan', '$75 افتراض الموازنة')}</R></Lab>
          <Pt x={X(3.5)} y={Y(60)} tone="deci" tip={L('**Decision, March 2026** Fuel prices up EGP 3 a litre', '**قرار، مارس 2026** زيادة الوقود 3 جنيهات للتر')} /><Lab x={X(3.5)} y={Y(52)} pos="en" cls="sm flagl"><R>{L('Fuel up EGP 3 a litre', 'زيادة الوقود 3 جنيهات للتر')}</R></Lab>
          <Pt x={X(12.32)} y={Y(60)} tone="deci" tip={L('**Decision, 10 December 2026** Fuel prices up 9.1–19.2%', '**قرار، 10 ديسمبر 2026** زيادة الوقود 9.1% إلى 19.2%')} /><Lab x={X(12.32)} y={Y(52)} pos="st" cls="sm flagl"><R>{L('Fuel up 9.1–19.2%', 'زيادة الوقود 9.1% إلى 19.2%')}</R></Lab>
        </>}
      </Plot>
    </ChartCard>
  );
}

/** Extra cost against the oil price. The slider sits under the chart's own axis. */
export function OilCurve({ span }: { span: Span }) {
  const { L, T, whatIf, setWhatIf } = useStore(); const { oil, months } = whatIf; const k = months / 12; const c = oilCost(oil, months);
  const at = (p: number) => oilCost(p, months); const cases = [85, 102, 120].filter((p) => p !== oil);
  return (
    <ChartCard span={span} title={['What does each oil price cost?', 'كم يكلف كل سعر للنفط؟']} so={c ? [`At **$${oil}** for ${months === 12 ? 'a full year' : `${months} months`}: **EGP ${c[0]}–${c[1]} bn** extra.`, `عند **$${oil}** لمدة ${months === 12 ? 'عام كامل' : `${months} أشهر`}: **${c[0]} إلى ${c[1]} مليار جنيه** إضافية.`] : [`At **$${oil}** there is no extra cost: oil is not above the plan.`, `عند **$${oil}** لا توجد تكلفة إضافية: النفط لا يتجاوز الخطة.`]}
      rows={[85, 102, 120].map((p) => [[`Oil at $${p}`, `النفط عند $${p}`], egpRange(at(p)!)] as [B, B]).concat(c ? [[[`Your case, $${oil}`, `حالتك، $${oil}`], egpRange(c)]] : [])}
      ev={<><Ev id="oilRange" /><Ev id="gapOil" /><span className="src">{L('Our range, before any response.', 'نطاقنا، قبل أي استجابة.')}</span></>}
      side={<div className="underplot"><input type="range" min={60} max={150} step={1} value={oil} aria-label={L('Oil price, $ a barrel', 'سعر النفط، دولار للبرميل')} aria-valuetext={`$${oil}`} onChange={(e) => setWhatIf({ oil: +e.target.value })} style={{ '--p': `${((oil - 60) / 90) * 100}%` } as CSSProperties} />
        <div className="spread"><span className="lbl">{L('Move the price. How long does it last?', 'حرّك السعر. كم يستمر؟')}</span><Seg small label={L('For how long', 'لأي مدة')} value={months} options={[3, 6, 9, 12]} onChange={(v) => setWhatIf({ months: v })} show={(v) => <R>{v === 12 ? L('1 year', 'عام') : L(`${v} months`, `${v} أشهر`)}</R>} /></div></div>}>
      <Plot h={400} x={[60, 150]} y={[0, 320]} yt={[0, 100, 200, 300]} fy={(v) => String(v)} xt={[60, 75, 90, 105, 120, 135, 150].map((v) => ({ at: v, n: <R>{`$${v}`}</R> }))} label={L('Extra cost in EGP billion against the oil price', 'التكلفة الإضافية بالمليار جنيه مقابل سعر النفط')}
        shapes={(X, Y) => <>
          <path className="band" d={`M${X(75)} ${Y(0)} L${X(150)} ${Y(300 * k)} L${X(150)} ${Y(187.5 * k)} Z`} />
          <path className="ln thin" d={`M${X(75)} ${Y(0)} L${X(150)} ${Y(300 * k)} M${X(75)} ${Y(0)} L${X(150)} ${Y(187.5 * k)}`} />
          <path className="ln ref" d={`M${X(75)} ${Y(0)} V0`} />
        </>}>
        {(X, Y) => <>
          <Lab x={X(75)} y={4} pos="st" cls="sm flagl"><R>{L('Plan $75', 'الخطة $75')}</R></Lab>
          {cases.map((p) => { const r = at(p)!; return <span key={p} className="cap" tabIndex={0} role="img" aria-label={`$${p}: ${T(egpRange(r))}`} data-tip={L(`**Oil at $${p}** EGP ${r[0]}–${r[1]} bn extra`, `**النفط عند $${p}** ${r[0]} إلى ${r[1]} مليار جنيه إضافية`)} style={{ insetInlineStart: `${X(p)}%`, top: `${Y(r[1])}%`, height: `${Y(r[0]) - Y(r[1])}%` }} />; })}
          {c && <span className="cap you" tabIndex={0} role="img" aria-label={T(egpRange(c))} data-tip={L(`**Your case, $${oil}** EGP ${c[0]}–${c[1]} bn extra`, `**حالتك، $${oil}** ${c[0]} إلى ${c[1]} مليار جنيه إضافية`)} style={{ insetInlineStart: `${X(oil)}%`, top: `${Y(c[1])}%`, height: `${Y(c[0]) - Y(c[1])}%` }} />}
          {c && <Lab x={X(oil)} y={Y(c[1])} pos="st" big><Tx b={egpRange(c)} /></Lab>}
        </>}
      </Plot>
      <p className="unit">{L('Extra cost, EGP billion', 'التكلفة الإضافية، مليار جنيه')}</p>
    </ChartCard>
  );
}

export function OilScale({ span }: { span: Span }) {
  const { L, openEv } = useStore(); const c = oilCost(OIL_AVG)!; const v = (b: B) => <span dir="auto"><Tx b={b} /></span>;
  return (
    <ChartCard span={span} title={['How big is that cost?', 'ما حجم هذه التكلفة؟']} so={['The top of our range is close to the lower figure for the whole fuel subsidy.', 'الحد الأعلى لنطاقنا قريب من الرقم الأقل لدعم الوقود كله.']}
      rows={[[['Extra cost if $102 lasts a full year', 'التكلفة الإضافية إذا استمر $102 عامًا'], egpRange(c)], [['Fuel subsidy 2026/27, pricing committee, December', 'دعم الوقود 2026/27، لجنة التسعير، ديسمبر'], egp(115)], [['Fuel subsidy 2026/27, Finance Minister, April', 'دعم الوقود 2026/27، وزير المالية، أبريل'], egp(160)]]}
      ev={<><button className="btn sm" onClick={() => openEv(['subApr', 'subDec'])}>{L('Two sources disagree: compare', 'مصدران مختلفان: قارن')}</button><Ev id="oilRange" /></>}>
      <div className="bars">
        <div data-tip={L('**Extra oil cost** EGP 68–108 bn if $102 lasts a full year, before any response', '**تكلفة النفط الإضافية** 68 إلى 108 مليار جنيه إذا استمر $102 عامًا، قبل أي استجابة')} tabIndex={0}><Bar name={L('Extra oil cost', 'تكلفة النفط الإضافية')} sub={<R>{L('$102 for a full year', '$102 لعام كامل')}</R>} low={c[0]} value={c[1]} max={235} tone="teal" label={v(egpRange(c))} /></div>
        <div data-tip={L('**Fuel pricing committee**, December, press: EGP 115 bn', '**لجنة تسعير الوقود**، ديسمبر، صحافة: 115 مليار جنيه')} tabIndex={0}><Bar name={L('Fuel subsidy', 'دعم الوقود')} sub={L('Pricing committee', 'لجنة التسعير')} value={115} max={235} label={v(egp(115))} /></div>
        <div data-tip={L('**Finance Minister**, April, press: EGP 160 bn', '**وزير المالية**، أبريل، صحافة: 160 مليار جنيه')} tabIndex={0}><Bar name={L('Fuel subsidy', 'دعم الوقود')} sub={L('Finance Minister', 'وزير المالية')} value={160} max={235} tone="soft" label={v(egp(160))} /></div>
      </div>
      <p className="unit">{L('For scale only. Do not add them: they may overlap.', 'للمقارنة فقط. لا تجمعها لأنها قد تتداخل.')}</p>
    </ChartCard>
  );
}
export function OilImports({ span }: { span: Span }) {
  return (
    <ChartCard span={span} title={['Will Egypt need more dollars for fuel?', 'هل تحتاج مصر دولارات أكثر للوقود؟']} so={['Yes. The IMF raised its import forecast by **$7.4 bn**.', 'نعم. رفع صندوق النقد توقعه للواردات بـ **7.4 مليار دولار**.']}
      rows={[[['Previous IMF review', 'مراجعة الصندوق السابقة'], usd(18.6)], [['August 2026 review', 'مراجعة أغسطس 2026'], usd(26)]]} ev={<Ev id="oilImports" />}>
      <Columns h={176} max={32} label={['IMF forecast of oil and gas imports in 2026/27', 'توقع صندوق النقد لواردات النفط والغاز في 2026/27']} items={[
        { n: ['Previous review', 'المراجعة السابقة'], v: 18.6, t: usd(18.6), tone: 'soft', tip: ['**Previous IMF review** $18.6 bn of oil and gas imports in 2026/27', '**مراجعة الصندوق السابقة** 18.6 مليار دولار واردات نفط وغاز في 2026/27'] },
        { n: ['August 2026', 'أغسطس 2026'], v: 26, t: usd(26), tip: ['**IMF, August 2026** $26.0 bn of oil and gas imports in 2026/27', '**صندوق النقد، أغسطس 2026** 26.0 مليار دولار واردات نفط وغاز في 2026/27'] }]} />
    </ChartCard>
  );
}

/* ================= rates and debt ================= */
/** Five signs as a ring: on, or unknown because the data is missing. */
export function SignsRing() {
  const { L } = useStore(); const seg = (i: number) => { const a = (i * 72 - 90 + 4) * (Math.PI / 180); const b = (i * 72 - 90 + 68) * (Math.PI / 180); return `M${100 + Math.cos(a) * 78} ${100 + Math.sin(a) * 78} A78 78 0 0 1 ${100 + Math.cos(b) * 78} ${100 + Math.sin(b) * 78}`; };
  return <div className="ringbox"><svg className="ring5" viewBox="0 0 200 200" role="img" aria-label={L('3 of 5 warning signs are on, 2 are unknown', '3 من 5 إشارات نشطة، و2 غير معروفتين')}>{SIGNS.map((s, i) => <path key={s.s} d={seg(i)} className={s.on ? 'on' : 'unk'} />)}</svg><div className="rin"><b><R>{L('3 of 5', '3 من 5')}</R></b><span>{L('signs on', 'إشارات نشطة')}</span></div></div>;
}
export function BorrowPlan({ span }: { span: Span }) {
  const { L } = useStore();
  return (
    <ChartCard span={span} title={['Is borrowing on plan?', 'هل الاقتراض وفق الخطة؟']} so={['Both rates we can see are **above** the 18% the budget counts on.', 'السعران المتاحان لنا **أعلى** من 18% التي تعتمد عليها الموازنة.']}
      rows={[[['Last year\'s budget, average', 'موازنة العام السابق، متوسط'], pct(22)], [['This year\'s budget, average', 'موازنة هذا العام، متوسط'], pct(18)], [['Central bank deposit rate, 29 Oct 2026', 'سعر الإيداع لدى المركزي، 29 أكتوبر 2026'], pct(20)], [['91-day Treasury bill, May 2026', 'أذون 91 يومًا، مايو 2026'], pct(24.03)]]}
      ev={<><Evs ids={['budRate', 'tbill', 'cbe']} /><span className="src">{L('Measured differently: a reason to look closer, not a cost.', 'تُقاس بطرق مختلفة: سبب للتدقيق وليست تكلفة.')}</span></>}>
      <Columns h={210} max={29} refLine={{ v: 18, n: ['18% plan', 'الخطة 18%'] }} label={['Interest rates against the 18% plan', 'أسعار الفائدة مقابل خطة 18%']} items={[
        { n: ['Last budget', 'الموازنة السابقة'], sub: ['average', 'متوسط'], v: 22, t: pct(22), tone: 'soft', tip: ['**Budget the year before** assumed 22% on average', '**موازنة العام السابق** افترضت 22% في المتوسط'] },
        { n: ['This budget', 'هذه الموازنة'], sub: ['average', 'متوسط'], v: 18, t: pct(18), tone: 'soft', tip: ['**Budget 2026/27** assumes about 18% on average, all bills and bonds', '**موازنة 2026/27** تفترض نحو 18% في المتوسط لكل الأذون والسندات'] },
        { n: ['Central bank', 'البنك المركزي'], sub: ['Oct 2026', 'أكتوبر 2026'], v: 20, t: pct(20), tip: ['**Central bank deposit rate** 19% to 20% on 29 October 2026', '**سعر الإيداع لدى المركزي** من 19% إلى 20% في 29 أكتوبر 2026'] },
        { n: ['91-day bill', 'أذون 91 يومًا'], sub: ['May 2026', 'مايو 2026'], v: 24.03, t: pct(24.03), tip: ['**91-day Treasury bill** 24.03% in May 2026, the latest we have', '**أذون الخزانة 91 يومًا** 24.03% في مايو 2026، أحدث ما لدينا'] }]} />
    </ChartCard>
  );
}
export function PointCost({ span }: { span: Span }) {
  const { L, whatIf, setWhatIf } = useStore(); const p = whatIf.pts; const names: B[] = [['On plan', 'وفق الخطة'], ['+1 point', '+1 نقطة'], ['+2 points', '+2 نقطة']];
  const col = (k: 'cost' | 'def') => [0, 1, 2].map((n) => ({ n: names[n], v: k === 'cost' ? rateCost(n) : DEFICIT[n], t: (k === 'cost' ? [String(rateCost(n)), String(rateCost(n))] : pct(DEFICIT[n])) as B, tone: n === p ? 'teal' : 'soft', on: n === p, pick: () => setWhatIf({ pts: n }),
    tip: (n ? [`**Rates ${names[n][0]}** EGP ${rateCost(n)} bn more interest a year, deficit ${DEFICIT[n]}% of GDP`, `**الفائدة ${names[n][1]}** ${rateCost(n)} مليار جنيه فوائد إضافية سنويًا، وعجز ${DEFICIT[n]}% من الناتج`] : ['**On plan** Deficit 4.9% of GDP', '**وفق الخطة** عجز 4.9% من الناتج']) as B }));
  return (
    <ChartCard span={span} title={['What do 1 or 2 extra points cost?', 'كم تكلف 1 أو 2 نقطة إضافية؟']} so={p ? [`**+${p} ${p > 1 ? 'points' : 'point'}** for a year: **EGP ${rateCost(p)} bn** more interest, deficit ${DEFICIT[p]}% of GDP instead of 4.9%.`, `**+${p} نقطة** لمدة عام: **${rateCost(p)} مليار جنيه** فوائد إضافية، وعجز ${DEFICIT[p]}% من الناتج بدلًا من 4.9%.`] : ['On plan there is no extra interest. Select a column to test a rise.', 'وفق الخطة لا توجد فوائد إضافية. اختر عمودًا لتجربة ارتفاع.']}
      rows={[0, 1, 2].flatMap((n) => [[[`${names[n][0]}: extra interest a year`, `${names[n][1]}: فوائد إضافية سنويًا`], n ? egp(rateCost(n)) : ['None', 'لا شيء']], [[`${names[n][0]}: deficit, % of GDP`, `${names[n][1]}: العجز، % من الناتج`], pct(DEFICIT[n])]] as [B, B][])}
      ev={<><Ev id="budSens" page /><span className="src">{L('Official rule. Per year only. Select a column.', 'قاعدة رسمية. سنويًا فقط. اختر عمودًا.')}</span></>}>
      <div className="twocol"><div><h3>{L('Extra interest a year, EGP bn', 'فوائد إضافية سنويًا، مليار جنيه')}</h3><Columns h={160} max={290} items={col('cost')} label={['Extra interest a year', 'فوائد إضافية سنويًا']} /></div><div><h3>{L('Deficit, share of GDP', 'العجز من الناتج')}</h3><Columns h={160} max={6.6} items={col('def')} label={['Deficit as a share of GDP', 'العجز من الناتج']} /></div></div>
    </ChartCard>
  );
}
export function GlobalSlope({ span }: { span: Span }) {
  const { L, T } = useStore(); const f = (v: number) => `${v.toFixed(2)}%`;
  return (
    <ChartCard span={span} title={['Are global rates pushing up?', 'هل ترتفع الفائدة العالمية؟']} so={['Yes, all three rose in a year. Investors can now earn more elsewhere.', 'نعم، ارتفعت الثلاثة خلال عام. ويجد المستثمرون الآن عائدًا أعلى في الخارج.']}
      rows={GLOBAL.map((g) => [g.n, [`${f(g.was)} to ${f(g.now)}`, `${f(g.was)} إلى ${f(g.now)}`]] as [B, B])}
      ev={<><Evs ids={['fed', 'us10', 'ecb']} /><Ev id="gapUS" /><span className="src">{L('Effect on Egypt: direction known, size not measured.', 'الأثر على مصر: الاتجاه معروف والمقدار غير مقاس.')}</span></>}>
      <div className="slope"><Plot h={230} x={[0, 1]} y={[1.5, 5.4]} xt={[{ at: 0, n: L('A year ago', 'قبل عام') }, { at: 1, n: L('Dec 2026', 'ديسمبر 2026') }]} label={L('US main rate, US 10-year rate and European Central Bank rate, a year ago and now', 'الفائدة الأمريكية الرئيسية وعائد 10 سنوات وفائدة المركزي الأوروبي، قبل عام والآن')}
        shapes={(X, Y) => <><path className="ln ax" d="M0 0 V100 M100 0 V100" />{GLOBAL.map((g) => <path key={g.s} className="ln" d={`M${X(0)} ${Y(g.was)} L${X(1)} ${Y(g.now)}`} />)}</>}>
        {(_X, Y) => GLOBAL.map((g) => { const tip = L(`**${g.n[0]}** ${f(g.was)} to ${f(g.now)}, ${g.when[0]}`, `**${g.n[1]}** ${f(g.was)} إلى ${f(g.now)}، ${g.when[1]}`); const s: Record<string, B> = { fed: ['US main rate', 'الأمريكية الرئيسية'], us10: ['US 10-year', 'أمريكا 10 سنوات'], ecb: ['European Central Bank', 'المركزي الأوروبي'] }; return <span key={g.s}><Pt x={0} y={Y(g.was)} tip={tip} open /><Pt x={100} y={Y(g.now)} tip={tip} /><Lab x={0} y={Y(g.was)} pos="st"><R>{f(g.was)}</R></Lab><Lab x={100} y={Y(g.now)} pos="en"><b><R>{f(g.now)}</R></b></Lab><Lab x={50} y={Y((g.was + g.now) / 2)} cls="sm"><R>{T(s[g.s])}</R></Lab></span>; })}
      </Plot></div>
    </ChartCard>
  );
}
export function InterestShare({ span }: { span: Span }) {
  const { L } = useStore();
  return (
    <ChartCard span={span} title={['Where does the interest go?', 'إلى أين تذهب الفوائد؟']} so={['**91 of every 100** pounds of interest are on domestic debt, so domestic rates matter most.', '**91 من كل 100** جنيه فوائد على الدين المحلي، لذا فالفائدة المحلية هي الأهم.']}
      rows={[[['Budgeted interest 2026/27', 'الفوائد المقدرة 2026/27'], ['EGP 2,419.8 bn', '2,419.8 مليار جنيه']], [['On domestic debt', 'على الدين المحلي'], ['EGP 2,204.1 bn', '2,204.1 مليار جنيه']], [['On foreign debt', 'على الدين الخارجي'], ['EGP 215.7 bn', '215.7 مليار جنيه']]]} ev={<Ev id="budSens" page />}>
      <div className="wrow"><Waffle v={91} label={['91 of 100 squares are domestic interest, 9 are foreign', '91 من 100 مربع فوائد محلية، و9 خارجية']} tip={['**Domestic** EGP 2,204.1 bn. **Foreign** EGP 215.7 bn.', '**محلية** 2,204.1 مليار جنيه. **خارجية** 215.7 مليار جنيه.']} />
        <ul className="key"><li><i className="k1" /><span>{L('Domestic', 'محلية')}<b><R>{L('EGP 2,204.1 bn', '2,204.1 مليار جنيه')}</R></b></span></li><li><i className="k2" /><span>{L('Foreign', 'خارجية')}<b><R>{L('EGP 215.7 bn', '215.7 مليار جنيه')}</R></b></span></li></ul></div>
      <p className="unit">{L('1 square is 1% of budgeted interest.', 'كل 1 مربع يساوي 1% من الفوائد المقدرة.')}</p>
    </ChartCard>
  );
}

/* ================= external debt ================= */
const R2 = MEASURES[1], R4 = MEASURES[3], PAY = MEASURES[2], STOCK = MEASURES[0];
export function TwoViews() {
  const { L, T } = useStore();
  const line = (m: typeof R2, Y: (v: number) => number, X: (v: number) => number) => m.v.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ');
  return <Plot h={290} x={[-0.14, 2.2]} y={[25, 82]} yt={[30, 50, 70]} fy={(v) => `${v}%`} xt={YEARS.map((y, i) => ({ at: i, n: <Tx b={y} /> }))} label={L('Debt as a share of GDP fell from 44.2% to 37.2% while payments as a share of exports rose from 53.6% to 72.1%', 'انخفض الدين من الناتج من 44.2% إلى 37.2% بينما ارتفعت المدفوعات من الصادرات من 53.6% إلى 72.1%')}
    shapes={(X, Y) => <><path className="ln hot" d={line(R4, Y, X)} /><path className="ln good" d={line(R2, Y, X)} /></>}>
    {(X, Y) => <>{[R4, R2].map((m, k) => m.v.map((v, i) => <span key={`${k}${i}`}><Pt x={X(i)} y={Y(v)} tone={k ? 'good' : 'hot'} tip={`**${T(YEARS[i])}** ${T(m.n)}: ${v.toFixed(1)}%`} /><Lab x={X(i)} y={Y(v)} pos={k ? 'dn' : 'up'}><b><R>{`${v.toFixed(1)}%`}</R></b></Lab></span>))}
      <Lab x={X(1.5)} y={Y(70.5)} pos="dn" cls="hi"><R>{L('Payments, share of exports', 'المدفوعات من الصادرات')}</R></Lab><Lab x={X(1.5)} y={Y(37.8)} cls="gd"><R>{L('Debt, share of GDP', 'الدين من الناتج')}</R></Lab></>}
  </Plot>;
}
export function ExportShare({ span }: { span: Span }) {
  const { L } = useStore();
  return (
    <ChartCard span={span} title={['How much export income goes to debt?', 'كم من دخل الصادرات يذهب للدين؟']} so={['In 2026/27, about **$72 of every $100** earned abroad.', 'في 2026/27، نحو **$72 من كل $100** تكسبها مصر من الخارج.']}
      rows={YEARS.map((y, i) => [y, pct(R4.v[i])] as [B, B])} ev={<><Ev id="ext" page /><span className="src">{L('Exports include tourism and the Suez Canal.', 'تشمل الصادرات السياحة وقناة السويس.')}</span></>}>
      <div className="w3">{YEARS.map((y, i) => <div key={y[0]}><Waffle size="sm" tone={i === 2 ? 'hot' : ''} v={R4.v[i]} label={[`${y[0]}: ${R4.v[i].toFixed(1)}%`, `${y[1]}: ${R4.v[i].toFixed(1)}%`]} tip={[`**${y[0]}** ${R4.v[i].toFixed(1)}% of export income goes to debt payments`, `**${y[1]}** ${R4.v[i].toFixed(1)}% من دخل الصادرات يذهب لمدفوعات الدين`]} /><b><R>{`${R4.v[i].toFixed(1)}%`}</R></b><span><Tx b={y} /></span></div>)}</div>
      <p className="unit">{L('1 square is 1% of export income.', 'كل 1 مربع يساوي 1% من دخل الصادرات.')}</p>
    </ChartCard>
  );
}
export function Amounts({ span }: { span: Span }) {
  const { L } = useStore(); const col = (m: typeof PAY) => YEARS.map((y, i) => ({ n: [y[0].slice(0, 7), y[1].slice(0, 7)] as B, sub: ([['actual', 'فعلي'], ['estimate', 'تقدير'], ['forecast', 'توقع']] as B[])[i], v: m.v[i], t: [`$${m.v[i].toFixed(1)}`, `$${m.v[i].toFixed(1)}`] as B, tone: i === 2 ? '' : 'soft', tip: [`**${y[0]}** ${m.n[0]}: ${m.f(m.v[i])[0]}`, `**${y[1]}** ${m.n[1]}: ${m.f(m.v[i])[1]}`] as B }));
  return (
    <ChartCard span={span} title={['What is growing faster, the debt or the payments?', 'أيهما ينمو أسرع، الدين أم المدفوعات؟']} so={['The payments: from $38.7 bn to $59.2 bn a year.', 'المدفوعات: من 38.7 إلى 59.2 مليار دولار سنويًا.']}
      rows={[STOCK, PAY].flatMap((m) => YEARS.map((y, i) => [[`${m.n[0]}, ${y[0]}`, `${m.n[1]}، ${y[1]}`], m.f(m.v[i])] as [B, B]))} ev={<Ev id="ext" page />}>
      <div className="twocol"><div><h3>{L('Foreign debt, $ bn', 'الدين الخارجي، مليار دولار')}</h3><Columns h={160} max={215} items={col(STOCK)} label={STOCK.n} /></div><div><h3>{L('Yearly payments, $ bn', 'المدفوعات السنوية، مليار دولار')}</h3><Columns h={160} max={72} items={col(PAY)} label={PAY.n} /></div></div>
      <p className="unit">{L('Each chart has its own scale.', 'لكل رسم مقياسه الخاص.')}</p>
    </ChartCard>
  );
}
export function DueSplit({ span, reserves }: { span: Span; reserves?: boolean }) {
  const { L } = useStore(); const max = 60.9;
  const parts = DUE.map((d) => ({ n: d.n, v: d.v, t: [`$${d.v} bn`, `${d.v} مليار دولار`] as B }));
  return (
    <ChartCard span={span} title={['Who must repay by June 2027?', 'من عليه السداد حتى يونيو 2027؟']} so={reserves ? ['**$60.9 bn** falls due. The central bank owes the most. Reserves stand at $57.5 bn.', 'يستحق **60.9 مليار دولار**، وأكبرها على البنك المركزي. ويبلغ الاحتياطي 57.5 مليار دولار.'] : ['**$60.9 bn** falls due. The government itself owes $10.3 bn.', 'يستحق **60.9 مليار دولار**. وعلى الحكومة نفسها 10.3 مليار دولار.']}
      rows={[...parts.map((p) => [p.n, p.t] as [B, B]), [['Total due', 'إجمالي المستحق'], usd(60.9)] as [B, B], ...(reserves ? [[['Reserves, October 2026', 'الاحتياطي، أكتوبر 2026'], usd(57.5)] as [B, B]] : [])]}
      ev={<><Ev id="due" />{reserves && <Ev id="res" />}<span className="src">{L('Part is short-term and often renewed, so not all of it leaves.', 'جزء منه قصير الأجل ويُجدَّد غالبًا، فلا يخرج كله.')}</span></>}>
      <Split parts={parts} max={max} total={['Due July 2026 to June 2027: $60.9 bn', 'مستحق من يوليو 2026 إلى يونيو 2027: 60.9 مليار دولار']} label={['Foreign debt due, by who owes it, $ bn', 'الدين الخارجي المستحق حسب المدين، مليار دولار']} />
      {reserves && <Split parts={[{ n: ['Central bank reserves', 'احتياطي البنك المركزي'], v: 57.5, t: usd(57.5), tone: 'teal' }]} max={max} total={['Reserves, October 2026: $57.5 bn', 'الاحتياطي، أكتوبر 2026: 57.5 مليار دولار']} label={['Central bank reserves', 'احتياطي البنك المركزي']} />}
    </ChartCard>
  );
}
export function ImfMove({ span }: { span: Span }) {
  const { L } = useStore();
  return (
    <ChartCard span={span} title={['Did the IMF change its forecast?', 'هل غيّر صندوق النقد توقعه؟']} so={['Yes. It now expects **$4.2 bn less** in payments for 2026/27.', 'نعم. يتوقع الآن مدفوعات **أقل بـ 4.2 مليار دولار** في 2026/27.']}
      rows={[[['Previous IMF review', 'مراجعة الصندوق السابقة'], usd(63.4)], [['August 2026 review', 'مراجعة أغسطس 2026'], usd(59.2)]]} ev={<><Ev id="imfPay" page /><span className="src">{L('Counted differently from the World Bank\'s $60.9 bn.', 'محسوب بطريقة مختلفة عن رقم البنك الدولي.')}</span></>}>
      <Columns h={176} max={78} label={['IMF forecast of 2026/27 payments', 'توقع صندوق النقد لمدفوعات 2026/27']} items={[
        { n: ['Previous review', 'المراجعة السابقة'], v: 63.4, t: usd(63.4), tone: 'soft', tip: ['**Previous IMF review** $63.4 bn of payments in 2026/27', '**مراجعة الصندوق السابقة** 63.4 مليار دولار مدفوعات في 2026/27'] },
        { n: ['August 2026', 'أغسطس 2026'], v: 59.2, t: usd(59.2), tip: ['**IMF, August 2026** $59.2 bn of payments in 2026/27', '**صندوق النقد، أغسطس 2026** 59.2 مليار دولار مدفوعات في 2026/27'] }]} />
    </ChartCard>
  );
}
export function SuezTwo({ span }: { span: Span }) {
  const { L, whatIf, setWhatIf } = useStore(); const s = whatIf.suez;
  return (
    <ChartCard span={span} title={['What if Suez income falls again?', 'ماذا لو انخفض دخل السويس مجددًا؟']} so={s ? [`Fees down **${s}%** means **EGP ${SUEZ[s]} bn** less Treasury income a year.`, `انخفاض الرسوم **${s}%** يعني نقص إيرادات الخزانة **${SUEZ[s]} مليار جنيه** سنويًا.`] : ['Receipts already fell from $8.8 bn to $3.6 bn. Select a column to test another fall.', 'انخفضت الإيرادات بالفعل من 8.8 إلى 3.6 مليار دولار. اختر عمودًا لتجربة انخفاض آخر.']}
      rows={[[['Suez receipts, 2022/23', 'إيرادات السويس، 2022/23'], usd(8.8)], [['Suez receipts, 2024/25', 'إيرادات السويس، 2024/25'], usd(3.6)], ...[10, 15, 20].map((p) => [[`Fees down ${p}%: less income a year`, `الرسوم أقل بـ ${p}%: نقص الإيراد سنويًا`], egp(SUEZ[p])] as [B, B])]} ev={<><Ev id="suezRec" page /><Ev id="suezRule" page /></>}>
      <div className="twocol"><div><h3>{L('What happened: receipts, $ bn', 'ما حدث: الإيرادات، مليار دولار')}</h3><Columns h={150} max={11} label={['Suez receipts', 'إيرادات السويس']} items={[{ n: ['2022/23', '2022/23'], v: 8.8, t: ['$8.8', '$8.8'], tone: 'soft', tip: ['**2022/23** Suez receipts $8.8 bn', '**2022/23** إيرادات السويس 8.8 مليار دولار'] }, { n: ['2024/25', '2024/25'], v: 3.6, t: ['$3.6', '$3.6'], tip: ['**2024/25** Suez receipts $3.6 bn', '**2024/25** إيرادات السويس 3.6 مليار دولار'] }]} /></div>
        <div><h3>{L('What if: income lost, EGP bn', 'ماذا لو: الإيراد المفقود، مليار جنيه')}</h3><Columns h={150} max={43} label={['Income lost if fees fall', 'الإيراد المفقود إذا انخفضت الرسوم']} items={[10, 15, 20].map((p) => ({ n: [`−${p}%`, `−${p}%`] as B, v: SUEZ[p], t: [String(SUEZ[p]), String(SUEZ[p])] as B, tone: p === s ? 'teal' : 'soft', on: p === s, pick: () => setWhatIf({ suez: p === s ? 0 : p }), tip: [`**Fees down ${p}%** EGP ${SUEZ[p]} bn less a year`, `**الرسوم أقل بـ ${p}%** نقص ${SUEZ[p]} مليار جنيه سنويًا`] as B }))} /></div></div>
    </ChartCard>
  );
}

/* ================= alerts ================= */
const LV = (oil: boolean) => [{ l: 'ok', n: ['Normal', 'طبيعي'] as B, from: (oil ? ['up to $75', 'حتى $75'] : ['0 signs', '0 إشارة']) as B }, { l: 'watch', n: ['Watch', 'مراقبة'] as B, from: (oil ? ['$75–90', '$75 إلى $90'] : ['1 or 2', '1 أو 2']) as B }, { l: 'high', n: ['High', 'مرتفع'] as B, from: (oil ? ['$90–105', '$90 إلى $105'] : ['3 signs', '3 إشارات']) as B }, { l: 'sev', n: ['Severe', 'حرج'] as B, from: (oil ? ['above $105', 'فوق $105'] : ['4 or 5', '4 أو 5']) as B }];
export function LevelCard() {
  const { L } = useStore();
  return <section className="card chart mt-l"><h2>{L('How close are we to the next level?', 'كم نبعد عن المستوى التالي؟')}</h2><div className="twocol wide">
    <LevelTrack name={['Oil, average since July', 'النفط، المتوسط منذ يوليو']} now={['$102', '$102']} at={(2 + (OIL_AVG - 90) / 15) / 4} bands={LV(true)} note={['More than $3 higher and the average becomes Severe.', 'إذا زاد المتوسط أكثر من $3 يصبح حرجًا.']} />
    <LevelTrack name={['Rates and debt, signs on', 'الفائدة والدين، الإشارات النشطة']} now={['3 of 5', '3 من 5']} at={2.5 / 4} bands={LV(false)} note={['1 more sign makes it Severe. 2 signs are unknown: we lack the data.', '1 إشارة أخرى تجعله حرجًا. و2 غير معروفتين لنقص البيانات.']} />
  </div><div className="foot"><Evs ids={['oilAvg', 'tbill', 'cbe', 'due']} /><span className="src">{L('These limits are our proposal.', 'هذه الحدود اقتراحنا.')}</span></div></section>;
}

/* ================= crisis: then and now ================= */
export function ThenNow() {
  const { L, T } = useStore(); const H = [39.1, 22.2, 36.4];
  const hn: B[] = [['Before', 'قبل'], ['Low point', 'أدنى نقطة'], ['24 June', '24 يونيو']];
  return <Tips3>
    <div><h3>{L('Oil jumped in both', 'قفز النفط في الحالتين')}</h3><Moves max={135} label={['Oil price before and at the peak', 'سعر النفط قبل الأزمة وعند الذروة']} rows={[
      { n: ['2022', '2022'], a: 74, b: 123, t: ['$74 to $123', '$74 إلى $123'], tone: 'was', tip: ['**Ukraine war** $74 in December 2021, $123 in June 2022', '**حرب أوكرانيا** $74 في ديسمبر 2021، و$123 في يونيو 2022'] },
      { n: ['2026', '2026'], a: 71, b: 117, t: ['$71 to $117', '$71 إلى $117'], tip: ['**Middle East war** $71 in February, $117 in April 2026', '**حرب الشرق الأوسط** $71 في فبراير، و$117 في أبريل 2026'] }]} /></div>
    <div><h3>{L('The pound fell by a similar share', 'تراجع الجنيه بنسبة متقاربة')}</h3><Columns h={140} max={22} label={['Fall in the pound', 'تراجع الجنيه']} items={[
      { n: ['2022', '2022'], sub: ['first fall', 'أول تراجع'], v: 15, t: pct(15), tone: 'soft', tip: ['**2022** The pound first fell about 15%', '**2022** تراجع الجنيه في البداية نحو 15%'] },
      { n: ['2026', '2026'], sub: ['at the peak', 'عند الذروة'], v: 17, t: pct(17), tip: ['**2026** Close to 17% at the peak', '**2026** قرابة 17% عند الذروة'] },
      { n: ['Aug 2026', 'أغسطس 2026'], sub: ['still weaker by', 'ما زال أضعف بـ'], v: 2.5, t: pct(2.5), tone: 'teal', tip: ['**August 2026** About 2.5% weaker than before the war', '**أغسطس 2026** أضعف بنحو 2.5% مما قبل الحرب'] }]} /></div>
    <div><h3>{L('2026: investors left, then mostly came back', '2026: خرج المستثمرون ثم عاد معظمهم')}</h3><Plot h={150} x={[-0.2, 2.2]} y={[10, 48]} xt={hn.map((n, i) => ({ at: i, n: <Tx b={n} /> }))} label={L('Foreign holdings of government debt in 2026: $39.1 bn, then $22.2 bn, then $36.4 bn', 'حيازات الأجانب من الدين الحكومي في 2026: 39.1 ثم 22.2 ثم 36.4 مليار دولار')}
      shapes={(X, Y) => <path className="ln" d={H.map((v, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(v)}`).join(' ')} />}>{(X, Y) => H.map((v, i) => <span key={i}><Pt x={X(i)} y={Y(v)} tip={`**${T(hn[i])}** ${T(['Foreign holdings of government debt', 'حيازات الأجانب من الدين الحكومي'])}: ${T(usd(v))}`} /><Lab x={X(i)} y={Y(v)} pos={i === 1 ? 'dn' : 'up'}><b><R>{`$${v}`}</R></b></Lab></span>)}</Plot><p className="unit">{L('Foreign holdings of government debt, $ bn', 'حيازات الأجانب من الدين الحكومي، مليار دولار')}</p></div>
  </Tips3>;
}
const Tips3 = ({ children }: { children: ReactNode }) => <Tips><div className="three">{children}</div></Tips>;
