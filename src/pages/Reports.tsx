import { useNavigate } from 'react-router-dom';
import { useStore } from '../app/store';
import { Icon, More, PageHead, R, Tx } from '../components/ui';
import { DOCS, ELEVEN, REPORT_IDS } from '../data/reports';
import { languageCheck } from '../lib/reportModel';

export function Reports() {
  const { L, docs } = useStore(); const nav = useNavigate();
  return (
    <div className="slab">
      <PageHead title={['Reports', 'التقارير']} lead={['Choose a question. Mirsad drafts the report in Arabic and English, with a source for every figure.', 'اختر سؤالًا. يكتب مرصاد مسودة التقرير بالعربية والإنجليزية، مع مصدر لكل رقم.']} />
      <div className="rlist">{[...REPORT_IDS, 'crisis'].map((id) => { const d = DOCS[id]; const b = docs[id]; const bad = languageCheck(d, b.doc).length; return (
        <section className="card" key={id} style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="spread"><span className="lbl"><Tx b={d.uc} /></span>{b.ready && <span className={`lvl ${b.doc.status === 'approved' ? 'ok' : 'na'}`}>{b.doc.status === 'approved' ? L('Approved', 'معتمد') : L('Draft', 'مسودة')}</span>}</div>
          <h2 style={{ marginTop: 8 }}><Tx b={d.question} /></h2>
          <p className="read" style={{ paddingBottom: 14 }}><R>{L(`${d.sections.length} ${id === 'crisis' ? 'parts, for quick reading' : 'sections, in the Ministry\'s preferred order'}`, `${d.sections.length} ${id === 'crisis' ? 'أجزاء للقراءة السريعة' : 'قسمًا، بالترتيب الذي تفضله الوزارة'}`)}</R>{b.ready && bad > 0 && <span className="bad-t"> · {L('Language check found a difference', 'وجد فحص اللغة اختلافًا')}</span>}</p>
          <div className="foot" style={{ marginTop: 'auto' }}><button className={`btn${id === 'debt' ? ' cta' : ''}`} onClick={() => nav(`/reports/${id}`)}><Icon name="file" size={16} />{b.ready ? L('Open', 'فتح') : L('Create', 'إنشاء')}</button></div>
        </section>); })}</div>
      <section className="card mt-l"><h2>{L('How a report stays under your control', 'كيف يبقى التقرير تحت تحكمك')}</h2><p className="read lg">{L('Change one section at a time. The others never move. Lock a section and nothing can change it.', 'غيّر قسمًا واحدًا في كل مرة، ولا تتأثر بقية الأقسام. وإذا قفلت قسمًا فلن يغيره شيء.')}</p>
        <More label={['The 11 sections', 'الأقسام الـ 11']}><ol className="hist" style={{ columns: 2 }}>{ELEVEN.map((t) => <li key={t[0]}><Tx b={t} /></li>)}</ol></More></section>
    </div>
  );
}
