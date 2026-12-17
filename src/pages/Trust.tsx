import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../app/store';
import { SourceList } from '../components/blocks';
import { TermPair } from '../components/Evidence';
import { Card, Ev, EvTag, PageHead, R, Seg, Tx } from '../components/ui';
import { LEDGER, LINKS } from '../data/facts';
import { GLOSSARY, SOURCES } from '../data/sources';
import type { B, DocLang } from '../data/types';
import { docLanguages } from '../lib/assistant';
import { normalise } from '../lib/text';

const TABS: { id: string; n: B }[] = [
  { id: '', n: ['Sources', 'المصادر'] }, { id: 'languages', n: ['Two languages', 'اللغتان'] }, { id: 'forecasts', n: ['Changed forecasts', 'توقعات تغيّرت'] },
  { id: 'links', n: ['What affects what', 'ما يؤثر في ماذا'] }, { id: 'gaps', n: ['Known gaps', 'الفجوات المعروفة'] }, { id: 'log', n: ['Activity log', 'سجل النشاط'] },
];
const ALL = Object.keys(SOURCES).filter((id) => SOURCES[id].k !== 'na'); const GAPS = Object.keys(SOURCES).filter((id) => SOURCES[id].k === 'na');

function Sources() {
  const { L } = useStore(); const [f, setF] = useState<'all' | DocLang>('all');
  return <><Card title={['What the labels mean', 'ماذا تعني التصنيفات']}><dl className="meta mt" style={{ gap: '10px 16px', alignItems: 'center' }}>
    {([['off', ['From the Ministry, the central bank or another official body', 'من الوزارة أو البنك المركزي أو جهة رسمية أخرى']], ['exp', ['From an institution such as the IMF or World Bank', 'من مؤسسة مثل صندوق النقد أو البنك الدولي']], ['calc', ['Worked out by a fixed rule you can see', 'محسوب بقاعدة ثابتة يمكنك رؤيتها']], ['press', ['Our weakest label. Check before using', 'أضعف تصنيفاتنا. تحقق قبل الاستخدام']], ['na', ['We looked and did not find it', 'بحثنا ولم نجده']]] as ['off' | 'exp' | 'calc' | 'press' | 'na', B][]).map(([k, t]) => [<dt key={k}><EvTag k={k} /></dt>, <dd key={`${k}d`}><Tx b={t} /></dd>])}</dl></Card>
    <Card><div className="spread"><h2><R>{L(`${ALL.length} evidence records`, `${ALL.length} سجل أدلة`)}</R></h2><Seg small label={L('Original language', 'اللغة الأصلية')} value={f} options={['all', 'ar', 'en', 'data', 'unknown']} onChange={setF} show={(v) => ({ all: L('All', 'الكل'), ar: L('Arabic', 'العربية'), en: L('English', 'الإنجليزية'), data: L('Data files', 'ملفات بيانات'), unknown: L('Not recorded', 'غير مسجلة') })[v]} /></div><SourceList ids={ALL.filter((id) => f === 'all' || SOURCES[id].lang === f)} /></Card></>;
}
function Languages() {
  const { L, T, openEv } = useStore(); const [q, setQ] = useState(''); const n = normalise(q); const d = docLanguages(ALL);
  const hits = GLOSSARY.filter((g) => !n || [g.en, g.ar, ...g.also].some((x) => normalise(x).includes(n)));
  const steps: [B, B][] = [
    [['Ask', 'اسأل'], ['In Arabic or English.', 'بالعربية أو الإنجليزية.']], [['Match terms', 'طابق المصطلحات'], ['The glossary turns each term into both names.', 'يحوّل القاموس كل مصطلح إلى اسميه باللغتين.']],
    [['Search both', 'ابحث في الاثنين'], ['Arabic and English documents together.', 'الوثائق العربية والإنجليزية معًا.']], [['Write once', 'اكتب مرة'], ['One list of facts gives both versions. Neither is translated from the other.', 'قائمة حقائق واحدة تنتج النسختين، ولا تُترجم إحداهما من الأخرى.']], [['Check', 'تحقق'], ['Every figure must match in both languages.', 'يجب أن يتطابق كل رقم في اللغتين.']],
  ];
  return <><Card title={['One answer from documents in two languages', 'إجابة واحدة من وثائق بلغتين']} sub={[`Our evidence today, by original language. Arabic: ${d.ar}. English: ${d.en}. Data files: ${d.data}.`, `أدلتنا اليوم حسب اللغة الأصلية. العربية: ${d.ar}. الإنجليزية: ${d.en}. ملفات بيانات: ${d.data}.`]}><div className="flow">{steps.map(([a, b]) => <div key={a[0]}><b><Tx b={a} /></b><Tx b={b} /></div>)}</div></Card>
    <Card span={5} title={['An example', 'مثال']} sub={['The budget plan for oil is in an English IMF report. The cost of higher rates is in the Ministry\'s Arabic statement. Both serve one answer.', 'افتراض الموازنة للنفط في تقرير إنجليزي لصندوق النقد، وتكلفة ارتفاع الفائدة في بيان الوزارة بالعربية. وكلاهما يخدم إجابة واحدة.']}>
      <dl className="kf"><div><dt>{L('Oil in the budget', 'النفط في الموازنة')}<small>{L('English original', 'الأصل بالإنجليزية')}</small></dt><dd><R>{L('$75', '$75')}</R> <Ev id="oilPlan" /></dd></div><div><dt>{L('Cost of 1 extra point', 'تكلفة 1 نقطة إضافية')}<small>{L('Arabic original', 'الأصل بالعربية')}</small></dt><dd><R>{L('EGP 120 bn', '120 مليار جنيه')}</R> <Ev id="budSens" /></dd></div></dl>
      <div className="foot"><button className="btn" onClick={() => openEv(['oilPlan', 'budSens'])}>{L('Open both originals side by side', 'فتح الدليلين معًا')}</button></div></Card>
    <Card span={7} title={['Glossary', 'القاموس']} sub={['Type in either language. The same term is found.', 'اكتب بأي لغة، وستجد المصطلح نفسه.']}>
      <div className="composer" style={{ border: 0, padding: '10px 0', background: 'none' }}><form onSubmit={(e) => e.preventDefault()}><input dir="auto" value={q} onChange={(e) => setQ(e.target.value)} aria-label={L('Search the glossary', 'بحث في القاموس')} placeholder={L('Try "debt" or «الدين»', 'جرّب «الدين» أو "debt"')} /></form></div>
      <div className="terms" style={{ maxHeight: 420, overflowY: 'auto' }}>{hits.map((g) => <div key={g.id}><TermPair en={g.en} ar={g.ar} /><p className="src" style={{ padding: '2px 12px 6px' }}>{T(g.plain)}</p></div>)}{!hits.length && <p className="read">{L('Not in the glossary yet.', 'غير موجود في القاموس بعد.')}</p>}</div></Card></>;
}
export function Trust() {
  const { tab = '' } = useParams(); const { L, log } = useStore();
  return (
    <div className="slab">
      <PageHead title={['Trust', 'الثقة والمصادر']} lead={['Where every figure comes from, and what we do not know.', 'من أين يأتي كل رقم، وما الذي لا نعرفه.']} />
      <nav className="subtabs" aria-label={L('Trust pages', 'صفحات الثقة')}>{TABS.map((t) => <Link key={t.id} to={`/trust${t.id ? `/${t.id}` : ''}`} className={t.id === tab ? 'on' : ''} aria-current={t.id === tab ? 'page' : undefined}><Tx b={t.n} /></Link>)}</nav>
      <div className="grid gap-top">
        {tab === '' && <Sources />}{tab === 'languages' && <Languages />}
        {tab === 'forecasts' && <Card title={['Forecasts that changed', 'توقعات تغيّرت']} sub={['What was expected before, and what is expected now.', 'ما كان متوقعًا من قبل وما هو متوقع الآن.']}><div className="scroll mt"><table><thead><tr><th>{L('Forecast', 'التوقع')}</th><th>{L('Before', 'من قبل')}</th><th>{L('Now', 'الآن')}</th><th>{L('Change', 'التغيير')}</th><th>{L('Who', 'الجهة')}</th><th>{L('Evidence', 'الدليل')}</th></tr></thead><tbody>{LEDGER.map((r) => <tr key={r.what[0]}><th><Tx b={r.what} /></th><td><Tx b={r.was} /></td><td><b><Tx b={r.now} /></b></td><td><Tx b={r.change} /></td><td><Tx b={r.who} /></td><td><Ev id={r.s} page /></td></tr>)}</tbody></table></div></Card>}
        {tab === 'links' && <Card title={['What affects what', 'ما يؤثر في ماذا']} sub={['Measured links show a size. For the others we know only the direction, and we say so.', 'الروابط المقاسة تُظهر الحجم. أما غيرها فنعرف اتجاهه فقط ونصرّح بذلك.']}><div className="scroll mt"><table><thead><tr><th>{L('When this happens', 'عندما يحدث هذا')}</th><th>{L('This follows', 'يتبعه هذا')}</th><th>{L('Size', 'الحجم')}</th><th>{L('Evidence', 'الدليل')}</th></tr></thead><tbody>{LINKS.map((r) => <tr key={r.from[0] + r.to[0]}><th><Tx b={r.from} /></th><td><Tx b={r.to} /></td><td><b><Tx b={r.size} /></b></td><td><Ev id={r.s} page /></td></tr>)}</tbody></table></div></Card>}
        {tab === 'gaps' && <Card title={['What we do not know', 'ما الذي لا نعرفه']} sub={['Missing evidence is shown, never filled with a guess.', 'الدليل الناقص يُعرض ولا يُملأ بالتخمين.']}><SourceList ids={GAPS} /></Card>}
        {tab === 'log' && <Card title={['Activity log', 'سجل النشاط']} sub={['What was asked, changed, locked, exported or approved in this visit. It clears when the page reloads.', 'ما سُئل أو تغيّر أو قُفل أو صُدّر أو اعتُمد في هذه الزيارة. ويُمسح عند إعادة تحميل الصفحة.']}>{log.length ? <div className="scroll mt"><table><thead><tr><th>{L('Time', 'الوقت')}</th><th>{L('What', 'الإجراء')}</th><th>{L('Where', 'الموضع')}</th></tr></thead><tbody>{log.map((e) => <tr key={e.id}><td><R>{e.at}</R></td><td><Tx b={e.what} /></td><td><Tx b={e.target} /></td></tr>)}</tbody></table></div> : <p className="read mt">{L('Nothing yet. Ask a question or change a report section and it appears here.', 'لا شيء بعد. اسأل سؤالًا أو غيّر قسمًا في تقرير وسيظهر هنا.')}</p>}</Card>}
      </div>
    </div>
  );
}
