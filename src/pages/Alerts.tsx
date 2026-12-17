import { useState } from 'react';
import { useStore } from '../app/store';
import { Evs, Go, Icon, Lvl, More, PageHead, Tx } from '../components/ui';
import { ALERTS, LEVEL } from '../data/facts';
import { DEFAULT_INPUTS, type B } from '../data/types';
import { ReportButton } from '../components/blocks';
import { LevelCard } from '../components/dashcharts';

const F: { id: string; n: B; of: string[] }[] = [
  { id: 'high', n: ['Warnings', 'إنذارات'], of: ['oil', 'debt'] }, { id: 'new', n: ['New decisions', 'قرارات جديدة'], of: ['fuel'] },
  { id: 'split', n: ['Sources disagree', 'تعارض المصادر'], of: ['subsidy'] }, { id: 'gap', n: ['Knowledge gaps', 'فجوات معرفية'], of: ['gap'] },
];
export function Alerts() {
  const { L, seen, markSeen, muted, toggleMute, openEv } = useStore(); const [f, setF] = useState<string | null>(null);
  const list = ALERTS.filter((a) => !f || F.find((x) => x.id === f)!.of.includes(a.id));
  return (
    <div className="slab">
      <PageHead title={['Alerts', 'التنبيهات']} lead={['Fixed rules compare our figures with limits. Nothing here is a prediction.', 'تقارن قواعد ثابتة أرقامنا بحدود معينة. ولا شيء هنا تنبؤ.']} />
      <div className="counts">{F.map((x) => <button key={x.id} aria-pressed={f === x.id} onClick={() => setF(f === x.id ? null : x.id)}><b>{x.of.length}</b><span><Tx b={x.n} /></span></button>)}</div>
      {f && <button className="btn sm mt" onClick={() => setF(null)}>{L('Show all 5', 'عرض التنبيهات الخمسة')}</button>}
      <LevelCard />
      <ul className="alerts main">
        {list.map((a) => { const off = muted.includes(a.id); const s = seen.includes(a.id); return (
          <li key={a.id} className={s || off ? 'seen' : ''}>
            <span className={`aico ${a.lv}`}><Icon name={a.icon} /></span>
            <div>
              <div className="row">{a.lv === 'high' && <Lvl l="high" />}<span className="k"><Tx b={a.kind} /> · <Tx b={a.date} /></span>{off && <span className="lang">{L('Muted', 'مكتوم')}</span>}</div>
              <p className="t" style={{ fontSize: 18 }}><Tx b={a.t} /></p>
              {!off && <><p className="why"><Tx b={a.why} /></p><div className="row">
                {a.act.map((x, i) => x.to?.startsWith('/reports/') ? <ReportButton key={i} id={x.to.split('/')[2]} inputs={DEFAULT_INPUTS} label={x.label} pri={a.lv === 'high'} /> : x.to ? <Go key={i} to={x.to}><Tx b={x.label} /></Go> : <button key={i} className="btn" onClick={() => openEv(x.ev!)}><Tx b={x.label} /></button>)}<Evs ids={a.s} /></div>
                <More label={['History and settings', 'السجل والإعدادات']}><ul className="hist">{a.history.map((h) => <li key={h[0]}><Tx b={h} /></li>)}</ul><div className="row mt"><button className="btn sm quiet" aria-pressed={s} onClick={() => markSeen(a.id)}>{s ? L('Mark as not seen', 'وضع علامة غير مقروء') : L('Mark as seen', 'وضع علامة مقروء')}</button><button className="btn sm quiet" aria-pressed={off} onClick={() => toggleMute(a.id)}>{off ? L('Unmute', 'إلغاء الكتم') : L('Mute', 'كتم')}</button></div></More></>}
              {off && <div className="row mt"><button className="btn sm quiet" aria-pressed={s} onClick={() => markSeen(a.id)}>{s ? L('Mark as not seen', 'وضع علامة غير مقروء') : L('Mark as seen', 'وضع علامة مقروء')}</button><button className="btn sm quiet" aria-pressed={off} onClick={() => toggleMute(a.id)}>{off ? L('Unmute', 'إلغاء الكتم') : L('Mute', 'كتم')}</button></div>}
            </div>
          </li>); })}
      </ul>
      <section className="card folds mt-l"><More label={['How a warning level is set', 'كيف يُحدد مستوى الإنذار']}>
        <div className="scroll mt"><table className="flush"><thead><tr><th>{L('Level', 'المستوى')}</th><th>{L('Oil, average since July', 'النفط، المتوسط منذ يوليو')}</th><th>{L('Rates and debt, signs on', 'الفائدة والدين، الإشارات النشطة')}</th></tr></thead><tbody>
          {([['ok', ['$75 or less', '$75 أو أقل'], ['0', '0']], ['watch', ['$75 to $90', 'من $75 إلى $90'], ['1 or 2', '1 أو 2']], ['high', ['$90 to $105', 'من $90 إلى $105'], ['3', '3']], ['sev', ['Above $105', 'أعلى من $105'], ['4 or 5', '4 أو 5']]] as [keyof typeof LEVEL, B, B][]).map(([l, o, n]) => <tr key={l}><td><Lvl l={l} /></td><td><Tx b={o} /></td><td><Tx b={n} /></td></tr>)}
        </tbody></table></div><p className="read mt">{L('These limits are our proposal and need the team\'s agreement. Email alerts and live news are planned, not built.', 'هذه الحدود اقتراحنا وتحتاج موافقة الفريق. وتنبيهات البريد والأخبار المباشرة مخطط لها ولم تُبنَ بعد.')}</p></More></section>
    </div>
  );
}
