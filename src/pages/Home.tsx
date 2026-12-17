// Home (new identity, 17 Dec 2026): a deep-teal hero with the one key action, then the two warnings first, then what changed, then where to go. Nothing else.
import { useStore } from '../app/store';
import { Bar, Card, Ev, Go, Icon, Lvl, R, Stamp, Star, Tx } from '../components/ui';
import { PAGE_QUESTIONS } from '../data/answers';
import { ALERTS } from '../data/facts';
import type { B } from '../data/types';
import { byId } from '../lib/assistant';
import { Link } from 'react-router-dom';

const START: { to: string; q: B; s: B }[] = [
  { to: '/dashboards/oil', q: ['Oil may stay above $100. What does it cost?', 'قد يبقى النفط فوق $100. كم يكلف ذلك؟'], s: ['Oil dashboard and report', 'لوحة النفط وتقريره'] },
  { to: '/dashboards/debt', q: ['What do higher rates mean for debt service?', 'ماذا يعني ارتفاع الفائدة لخدمة الدين؟'], s: ['Rates dashboard and report', 'لوحة الفائدة وتقريرها'] },
  { to: '/dashboards/external', q: ['Is our foreign debt more or less risky?', 'هل ديننا الخارجي أكثر أم أقل خطورة؟'], s: ['External debt dashboard and report', 'لوحة الدين الخارجي وتقريره'] },
  { to: '/crisis', q: ['A crisis has started. What do we do first?', 'بدأت أزمة. ماذا نفعل أولًا؟'], s: ['Crisis mode with the globe', 'وضع الأزمات مع الكرة الأرضية'] },
];

export function Home() {
  const { L, T, setAsk, send } = useStore();
  return (
    <div className="slab home">
      <section className="hero" aria-labelledby="home-title">
        <Star size={420} mono className="emblem" />
        <div>
          <p className="kicker">{L('Mirsad · Public finance signals', 'مرصاد · مؤشرات المالية العامة')}</p>
          <h1 id="home-title">{L('Two warnings need your attention', 'إنذاران يحتاجان انتباهك')}</h1>
          <p className="lead">{L('We watch the signals. You make the call.', 'نرصد المؤشرات، والقرار لكم.')}</p>
          <Stamp />
        </div>
        <div className="acts">
          <Go to="/dashboards/debt" keyAction>{L('Start with rates and debt', 'ابدأ بالفائدة والدين')}</Go>
          <span className="src">{L('Where the walk-through starts', 'من هنا تبدأ الجولة')}</span>
        </div>
      </section>
      <div className="grid">
        <Card span={6} className="focus warn">
          <div className="status">
            <div className="spread" style={{ width: '100%' }}><h2>{L('Oil and the budget', 'النفط والموازنة')}</h2><Lvl l="high" /></div>
            <div className="big xl"><R>{L('$102', '$102')}</R></div>
            <p className="read lg"><R>{L('Average since July, **$27 above** the budget\'s plan.', 'المتوسط منذ يوليو، **أعلى بـ $27** من افتراض الموازنة.')}</R></p>
          </div>
          <div className="bars"><Bar name={L('Budget plan', 'افتراض الموازنة')} value={75} max={130} tone="soft" label={L('$75', '$75')} /><Bar name={L('Since July', 'منذ يوليو')} value={102} max={130} label={L('$102', '$102')} /></div>
          <div className="foot"><Go to="/dashboards/oil">{L('See the oil dashboard', 'عرض لوحة النفط')}</Go><Ev id="oilAvg" with={['oilPlan']} /></div>
        </Card>
        <Card span={6} className="focus warn">
          <div className="status">
            <div className="spread" style={{ width: '100%' }}><h2>{L('Rates and debt service', 'الفائدة وخدمة الدين')}</h2><Lvl l="high" /></div>
            <div className="big xl"><R>{L('3 of 5', '3 من 5')}</R></div>
            <p className="read lg"><R>{L('Warning signs are on. **1 extra point** on rates costs **EGP 120 bn** a year.', 'إشارات تحذير نشطة. كل **1 نقطة** إضافية في الفائدة تكلف **120 مليار جنيه** سنويًا.')}</R></p>
          </div>
          <div className="bars"><Bar name={L('Budget plan', 'افتراض الموازنة')} value={18} max={26} tone="soft" label="18%" /><Bar name={L('Central bank rate', 'سعر البنك المركزي')} value={20} max={26} label="20%" /></div>
          <div className="foot"><Go to="/dashboards/debt">{L('See the rates dashboard', 'عرض لوحة الفائدة')}</Go><Ev id="budSens" with={['budRate', 'cbe']} /></div>
        </Card>

        <Card span={7} title={['What changed', 'ما الذي تغيّر']} foot={<Go to="/alerts">{L('See all 5 alerts', 'عرض كل التنبيهات الخمسة')}</Go>}>
          <ul className="alerts">{ALERTS.filter((a) => ['fuel', 'subsidy', 'gap'].includes(a.id)).map((a) => <li key={a.id}><span className={`aico ${a.lv}`}><Icon name={a.icon} /></span><div><div className="k"><Tx b={a.kind} /> · <Tx b={a.date} /></div><p className="t"><Tx b={a.t} /></p></div></li>)}</ul>
        </Card>
        <Card span={5} title={['Ask Mirsad', 'اسأل مرصاد']} sub={['In Arabic or English. Every number shows its source.', 'بالعربية أو الإنجليزية. ولكل رقم مصدره.']} foot={<button className="btn" onClick={() => setAsk({ open: true })}><Icon name="chat" size={16} />{L('Ask your own question', 'اطرح سؤالك')}</button>}>
          <div className="sugs mt">{PAGE_QUESTIONS.home.slice(1).map((id) => <button key={id} onClick={() => { setAsk({ open: true }); send(T(byId(id).q), 'home', id); }}><Tx b={byId(id).q} /></button>)}</div>
        </Card>

        <Card span={12} title={['Start from a question', 'ابدأ من سؤال']}>
          <div className="minis" style={{ gap: 12 }}>{START.map((s) => <Link key={s.to} to={s.to} className="mini spread" style={{ textDecoration: 'none', color: 'inherit', flexWrap: 'nowrap' }}><span><b><Tx b={s.q} /></b><br /><span className="src"><Tx b={s.s} /></span></span><Icon name="arrow" flip /></Link>)}</div>
        </Card>
      </div>
    </div>
  );
}
