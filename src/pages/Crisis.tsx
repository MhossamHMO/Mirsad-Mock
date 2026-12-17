import { useState } from 'react';
import { useStore } from '../app/store';
import { ThenNow } from '../components/dashcharts';
import { Controls, Effects, Past, ReportButton, Steps } from '../components/blocks';
import { Globe, PLACES, type PlaceId } from '../components/Globe';
import { Card, Evs, Go, Icon, More, PageHead, R, Seg, Tx } from '../components/ui';
import { DEFAULT_INPUTS, type B, type Inputs } from '../data/types';

const OFF: Inputs = { ...DEFAULT_INPUTS, oil: 75, usd: 0, pts: 0, suez: 0, act: 0, months: 12 };
const KINDS: { id: 'war' | 'inv' | 'suez'; n: B; s: B; set: Partial<Inputs>; routes: string[] }[] = [
  { id: 'war', n: ['Regional war', 'حرب إقليمية'], s: ['Oil, the pound and Suez together', 'النفط والجنيه والسويس معًا'], set: { oil: 120, usd: 3, suez: 20 }, routes: ['oil', 'money', 'suez', 'wheat'] },
  { id: 'inv', n: ['Investors leave', 'خروج المستثمرين'], s: ['Weaker pound, higher rates', 'جنيه أضعف وفائدة أعلى'], set: { usd: 3, pts: 1 }, routes: ['money'] },
  { id: 'suez', n: ['Suez traffic drops', 'تراجع حركة السويس'], s: ['Less income for the Treasury', 'دخل أقل للخزانة'], set: { suez: 20 }, routes: ['suez'] },
];
/** Each route: where to look, and how close. */
const FOCUS: Record<string, { at: [number, number]; z: number }> = { all: { at: [38, 24], z: 1 }, oil: { at: [42, 28], z: 2.2 }, money: { at: [12, 40], z: 1.5 }, suez: { at: [36, 24], z: 1.9 }, wheat: { at: [33, 38], z: 2 } };
const ROUTE: Record<string, B> = { all: ['Whole world', 'العالم كله'], oil: ['Oil', 'النفط'], money: ['Money leaving', 'خروج الأموال'], suez: ['Suez route', 'طريق السويس'], wheat: ['Wheat', 'القمح'] };
const STOPS: { id: string; y: '2022' | '2026'; n: B; t: B; s: string[] }[] = [
  { id: 'a', y: '2022', n: ['Dec 2021', 'ديسمبر 2021'], t: ['Before the war in Ukraine. Oil averaged $74.', 'قبل حرب أوكرانيا. بلغ متوسط النفط $74.'], s: ['oilMonths'] },
  { id: 'b', y: '2022', n: ['Jun 2022', 'يونيو 2022'], t: ['Oil averaged $123. The central bank had sold over $30 bn and raised rates 1 point in March and 2 in May.', 'بلغ متوسط النفط $123. وكان البنك المركزي قد باع أكثر من 30 مليار دولار ورفع الفائدة 1 نقطة في مارس و2 في مايو.'], s: ['oilMonths', 'c2022'] },
  { id: 'c', y: '2022', n: ['Nov 2022', 'نوفمبر 2022'], t: ['Reserves had dropped by $12.4 bn to $36.9 bn. The oil average for this month is not in our notes.', 'كان الاحتياطي قد انخفض بمقدار 12.4 مليار دولار إلى 36.9 مليار دولار. ومتوسط النفط لهذا الشهر غير موجود في ملاحظاتنا.'], s: ['c2022'] },
  { id: 'd', y: '2026', n: ['Feb', 'فبراير'], t: ['Before the war in Iran. Oil averaged $71 and foreigners held $39.1 bn of government debt.', 'قبل الحرب في إيران. بلغ متوسط النفط $71 وحاز الأجانب 39.1 مليار دولار من الدين الحكومي.'], s: ['oilMonths', 'c2026'] },
  { id: 'e', y: '2026', n: ['Peak', 'الذروة'], t: ['Oil averaged $117 in April. Foreign holdings fell to $22.2 bn and the pound fell close to 17%.', 'بلغ متوسط النفط $117 في أبريل. وانخفضت حيازات الأجانب إلى 22.2 مليار دولار وتراجع الجنيه قرابة 17%.'], s: ['oilMonths', 'c2026'] },
  { id: 'f', y: '2026', n: ['24 Jun', '24 يونيو'], t: ['Foreign holdings were back to $36.4 bn.', 'عادت حيازات الأجانب إلى 36.4 مليار دولار.'], s: ['c2026'] },
  { id: 'g', y: '2026', n: ['Jul–Dec', 'يوليو–ديسمبر'], t: ['Oil has averaged about $102. By August the pound was about 2.5% weaker than before the war.', 'بلغ متوسط النفط نحو $102. وبحلول أغسطس كان الجنيه أضعف بنحو 2.5% مما قبل الحرب.'], s: ['oilAvg', 'c2026imf'] },
];
const BRIEF: Record<PlaceId, { what: B; how: B; s: string[]; go?: { to: string; n: B } }> = {
  egypt: { what: ['Three routes end here: oil, money and Suez traffic.', 'تنتهي هنا ثلاثة مسارات: النفط والأموال وحركة السويس.'], how: ['The Ministry feels them as a higher oil bill, dearer debt and less canal income.', 'تشعر بها الوزارة كفاتورة نفط أعلى ودين أغلى ودخل أقل من القناة.'], s: ['budSens', 'oilRange', 'suezRule'] },
  suez: { what: ['Ships that avoid the Red Sea do not pay Suez fees. Receipts fell from $8.8 bn (2022/23) to $3.6 bn (2024/25).', 'السفن التي تتجنب البحر الأحمر لا تدفع رسوم السويس. انخفضت الإيرادات من 8.8 مليار دولار (2022/23) إلى 3.6 مليار دولار (2024/25).'], how: ['Fees down 20% means EGP 34 bn less income a year.', 'انخفاض الرسوم 20% يعني نقص الدخل 34 مليار جنيه سنويًا.'], s: ['suezRec', 'suezRule'], go: { to: '/dashboards/external', n: ['Open external debt', 'فتح الدين الخارجي'] } },
  me: { what: ['The 2026/27 budget statement lists geopolitical risk first and names the war in Iran.', 'يضع البيان المالي 2026/27 المخاطر الجيوسياسية أولًا ويذكر الحرب في إيران.'], how: ['Oil averaged $117 in April. Foreign holdings of debt fell from $39.1 bn to $22.2 bn in under two months.', 'بلغ متوسط النفط $117 في أبريل. وانخفضت حيازات الأجانب من الدين من 39.1 مليار دولار إلى 22.2 مليار دولار في أقل من شهرين.'], s: ['geo', 'c2026', 'oilMonths'] },
  ua: { what: ['Investors\' money left quickly. Wheat and tourism were hit.', 'خرجت أموال المستثمرين سريعًا، وتأثر القمح والسياحة.'], how: ['Oil went from $74 to $123. Reserves dropped by $12.4 bn to $36.9 bn.', 'ارتفع النفط من $74 إلى $123. وانخفض الاحتياطي بمقدار 12.4 مليار دولار إلى 36.9 مليار دولار.'], s: ['c2022', 'oilMonths'] },
  bab: { what: ['The southern gate of the Red Sea, on the way to the Suez Canal.', 'البوابة الجنوبية للبحر الأحمر على الطريق إلى قناة السويس.'], how: ['If ships avoid it, Suez traffic drops.', 'إذا تجنبتها السفن تتراجع حركة السويس.'], s: ['suezRec'] },
  hormuz: { what: ['The sea route for Gulf oil.', 'المسار البحري لنفط الخليج.'], how: ['Trouble here can push oil prices up. Each $1 costs Egypt\'s budget about EGP 2.5–4 bn a year.', 'الاضطراب هنا قد يرفع أسعار النفط. وكل $1 يكلف موازنة مصر نحو 2.5 إلى 4 مليار جنيه سنويًا.'], s: ['oilRange'], go: { to: '/dashboards/oil', n: ['Open oil dashboard', 'فتح لوحة النفط'] } },
  markets: { what: ['Foreign investors hold part of Egypt\'s government debt.', 'يحوز المستثمرون الأجانب جزءًا من الدين الحكومي لمصر.'], how: ['When they leave, the pound weakens. A dollar EGP 1 higher adds EGP 5 bn of interest on foreign debt.', 'عندما يخرجون يضعف الجنيه. وارتفاع الدولار 1 جنيه يضيف 5 مليارات جنيه فوائد على الدين الخارجي.'], s: ['c2026', 'budSens'], go: { to: '/dashboards/debt', n: ['Open debt dashboard', 'فتح لوحة الدين'] } },
};

export function Crisis() {
  const { L, T, crisis, setCrisis } = useStore();
  const [kind, setKind] = useState<'war' | 'inv' | 'suez' | null>('war'); const [stop, setStop] = useState('g'); const [place, setPlace] = useState<PlaceId | null>(null);
  const [flat, setFlat] = useState(false); const [zoom, setZoom] = useState(1); const [goTo, setGoTo] = useState<{ at: [number, number]; k: number } | null>(null);
  const [foc, setFoc] = useState('all'); const focus = (r: string) => { setFoc(r); setPlace(null); setZoom(FOCUS[r].z); setGoTo({ at: FOCUS[r].at, k: Date.now() }); };
  const st = STOPS.find((s) => s.id === stop)!; const routes = KINDS.find((k) => k.id === kind)?.routes ?? [crisis.oil > 75 && 'oil', (crisis.usd > 0 || crisis.pts > 0) && 'money', crisis.suez > 0 && 'suez'].filter(Boolean) as string[];
  const b = place && BRIEF[place]; const open = (p: PlaceId, fly = false) => { setPlace(p); const at = PLACES.find((x) => x.id === p)!; if (at.y) setStop(at.y === '2022' ? 'b' : 'e'); if (fly) { setGoTo({ at: at.at, k: Date.now() }); setZoom(Math.max(1.6, zoom)); } };
  return (
    <div className="slab">
      <PageHead title={['Crisis mode', 'وضع الأزمات']} lead={['See where a crisis starts, how it reaches Egypt, and what each effect costs. Mirsad does not predict wars. It helps you respond faster.', 'اعرف أين تبدأ الأزمة وكيف تصل إلى مصر وكم يكلف كل أثر. مرصاد لا يتنبأ بالحروب، بل يساعدك على الاستجابة أسرع.']} />
      <div className="crisis gap-top">
          <section className="card globe-card gcol">
            <div className="gtools"><Seg small label={L('Map type', 'نوع الخريطة')} value={flat ? 'flat' : 'globe'} options={['globe', 'flat']} onChange={(v) => { setFlat(v === 'flat'); focus('all'); }} show={(v) => (v === 'globe' ? L('Globe', 'كرة أرضية') : L('Flat map', 'خريطة مسطحة'))} />
              <div className="row"><button className="btn round" aria-label={L('Zoom out', 'تصغير')} disabled={zoom <= 1} onClick={() => setZoom(Math.max(1, zoom - 0.3))}>−</button><button className="btn round" aria-label={L('Zoom in', 'تكبير')} disabled={zoom >= 2.8} onClick={() => setZoom(Math.min(2.8, zoom + 0.3))}>+</button></div></div>
            <div className="globe-wrap"><Globe flat={flat} zoom={zoom} year={st.y} routes={routes} place={place} onPlace={(p) => open(p)} goTo={goTo} /></div>
            <div className="gkey" role="group" aria-label={L('Look closer at one route', 'التركيز على مسار واحد')}>{['all', 'oil', 'money', 'suez', ...(st.y === '2022' ? ['wheat'] : [])].map((r) => <button key={r} aria-pressed={foc === r} onClick={() => focus(r)}>{r !== 'all' && <i className={r} />}<Tx b={ROUTE[r]} /></button>)}</div>
            {b && <div className="teaser" role="region" aria-label={T(PLACES.find((p) => p.id === place)!.n)}><button className="btn round close" aria-label={L('Close', 'إغلاق')} onClick={() => setPlace(null)}><Icon name="close" /></button><h3><Tx b={PLACES.find((p) => p.id === place)!.n} /></h3><dl><div><dt>{L('What', 'ماذا')}</dt><dd><Tx b={b.what} /></dd></div><div><dt>{L('How it reaches Egypt', 'كيف يصل إلى مصر')}</dt><dd><Tx b={b.how} /></dd></div></dl><div className="sources-row"><Evs ids={b.s} /></div>{b.go && <div className="foot"><Go to={b.go.to}><Tx b={b.go.n} /></Go></div>}</div>}
            <More label={['List of places', 'قائمة الأماكن']}><ul className="places">{PLACES.map((p) => <li key={p.id}><button onClick={() => open(p.id, true)}><Tx b={p.n} /></button></li>)}</ul></More>
          </section>
        <div className="stack ctlcol">
          <section className="card"><h2>{L('1. Pick a crisis', '1. اختر أزمة')}</h2><div className="picker">{KINDS.map((k) => <button key={k.id} aria-pressed={kind === k.id} onClick={() => { setKind(k.id); setCrisis({ ...OFF, ...k.set }); }}><span className={`sw ${k.id}`} /><span><b><Tx b={k.n} /></b><small><Tx b={k.s} /></small></span></button>)}</div></section>
          <section className="card tight"><h2>{L('2. Adjust it', '2. عدّلها')}</h2><Controls keys={['oil', 'usd', 'pts', 'suez', 'act', 'months']} value={crisis} onChange={(p) => { setKind(null); setCrisis(p); }} /></section>
        </div>
        <section className="card"><h2>{L('3. Read each effect', '3. اقرأ كل أثر')}</h2><Effects i={crisis} /><div className="foot"><ReportButton id="crisis" inputs={crisis} label={['Create the crisis brief', 'إنشاء موجز الأزمة']} /></div></section>
      </div>
      <div className="grid gap-top">
        <section className="card c7"><h2>{L('Two past crises', 'أزمتان سابقتان')}</h2><div className="tl">{(['2022', '2026'] as const).map((y) => <div className="yr" key={y}><b>{y}</b><div className="stops">{STOPS.filter((s) => s.y === y).map((s) => <button key={s.id} aria-pressed={stop === s.id} aria-label={`${y}: ${T(s.n)}`} onClick={() => setStop(s.id)}><span dir="auto"><R>{T(s.n)}</R></span></button>)}</div></div>)}</div>
            <p className="read lg" aria-live="polite"><Tx b={st.t} /></p><div className="sources-row"><Evs ids={st.s} /></div></section>
        <Card span={5} title={['What to do first', 'ماذا نفعل أولًا']} sub={['Options from past responses. The official decides.', 'خيارات من استجابات سابقة. والقرار للمسؤول.']}><div className="mt"><Steps /></div></Card>
        <Card span={12} title={['What happened last time?', 'ماذا حدث في المرة السابقة؟']}><ThenNow /><div className="sources-row"><Evs ids={['c2022', 'c2026', 'c2026imf']} /></div><More label={['What Egypt did, side by side', 'ما فعلته مصر، جنبًا إلى جنب']}><Past /></More><p className="read mt">{L('Two cases are evidence, not proof that one response was better.', 'حالتان دليل وليستا برهانًا على أن إحدى الاستجابتين أفضل.')}</p></Card>
      </div>
    </div>
  );
}
