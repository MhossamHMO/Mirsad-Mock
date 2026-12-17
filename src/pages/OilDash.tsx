import { useStore } from '../app/store';
import { Controls, OilCompare, OilGauge, OptionsTable, ReportButton } from '../components/blocks';
import { Balance, ChartCard, Panel } from '../components/charts';
import { OilCurve, OilImports, OilPath, OilScale } from '../components/dashcharts';
import { Card, Ev, Evs, Go, Icon, Lvl, PageHead, R, Tx } from '../components/ui';
import { CHAIN, OPTIONS } from '../data/facts';
import { usdCost } from '../lib/rules';
import { egp } from '../lib/text';

export function OilDash() {
  const { L, whatIf, setWhatIf } = useStore(); const pound = egp(usdCost(whatIf.usd, whatIf.months));
  return (
    <div className="slab">
      <PageHead title={['Oil and the budget', 'النفط والموازنة']} crumbs={[['Dashboards', 'لوحات المتابعة'], ['Oil and the budget', 'النفط والموازنة']]} dash="/dashboards/oil"
        purpose={{
          decision: ['Raise fuel prices again, or absorb the cost?', 'رفع أسعار الوقود مجددًا أم تحمّل التكلفة؟'],
          why: ['The budget assumes $75 a barrel. Every $1 above that costs about EGP 2.5–4 bn a year, so this is the fastest-moving risk we follow.', 'تفترض الموازنة $75 للبرميل. وكل $1 فوق ذلك يكلف نحو 2.5 إلى 4 مليار جنيه سنويًا، لذا فهو أسرع المخاطر التي نتابعها تحركًا.'],
          shows: ['It shows how far oil is from the plan, what that costs, how big that cost is, and what Egypt has done before.', 'تعرض مدى ابتعاد النفط عن الخطة، وتكلفة ذلك، وحجمها، وما فعلته مصر من قبل.'],
          read: ['Read the dial, then the price over the year. Move the slider under the cost chart to test a price. Compare the options last.', 'اقرأ العداد ثم السعر خلال العام. حرّك المؤشر أسفل رسم التكلفة لتجربة سعر، ثم قارن الخيارات.'],
        }} />
      <div className="grid">
        <Card span={5} className="focus lead">
          <Lvl l="high" /><OilGauge />
          <p className="headline"><R>{L('Oil is **$27 above** the plan.', 'النفط **أعلى بـ $27** من الافتراض.')}</R></p>
          <p className="read">{L('Fuel prices rose on 10 December, which should reduce the cost. The level stays High until the average falls.', 'ارتفعت أسعار الوقود في 10 ديسمبر، ويُتوقع أن يخفض ذلك التكلفة. ويبقى المستوى مرتفعًا حتى ينخفض المتوسط.')}</p>
          <div className="foot"><ReportButton id="oil" inputs={whatIf} /><Ev id="oilAvg" /></div>
        </Card>
        <OilPath span={7} />
        <OilCurve span={7} />
        <div className="c5 stack"><OilScale span={12} /><OilImports span={12} /></div>
        <ChartCard span={12} list={['Past use', 'الاستخدام السابق']} title={['What can Egypt do about it?', 'ماذا يمكن لمصر أن تفعل؟']} so={['Five options Egypt has used. They can be combined, and the official decides.', 'خمسة خيارات استخدمتها مصر. يمكن الجمع بينها، والقرار للمسؤول.']} rows={OPTIONS.map((o) => [o.n, o.past])} ev={<><Evs ids={['decisions', 'fuel']} /><span className="src">{L('Point at an option to see when Egypt used it.', 'مرّر على أي خيار لترى متى استخدمته مصر.')}</span></>}><Balance rows={OPTIONS} /></ChartCard>
        <Card span={12} title={['How can oil raise the debt warning too?', 'كيف يمكن للنفط أن يرفع إنذار الدين أيضًا؟']}>
          <ol className="chain">{CHAIN.map((c, i) => <li key={c[0]}><span><Tx b={c} /></span>{i < CHAIN.length - 1 && <Icon name="arrow" flip size={16} />}</li>)}</ol>
          <div className="foot"><Go to="/dashboards/debt">{L('See the rates dashboard', 'عرض لوحة الفائدة')}</Go><Ev id="gapFuelInfl" /><span className="src">{L('We know the direction of each step, not its size.', 'نعرف اتجاه كل خطوة وليس مقدارها.')}</span></div>
        </Card>
        <section className="card c12 folds">
          <Panel label={['Add a weaker pound', 'أضف ضعف الجنيه']}><div className="pfold"><Controls keys={['usd']} value={whatIf} onChange={setWhatIf} /><p className="read lg" aria-live="polite"><R>{whatIf.usd ? L(`**${pound[0]}** more interest on foreign debt. Shown on its own, never added to the oil cost.`, `**${pound[1]}** فوائد إضافية على الدين الخارجي. تُعرض وحدها ولا تُضاف إلى تكلفة النفط.`) : L('At EGP 49 there is no extra interest. Move the slider to test a weaker pound.', 'عند 49 جنيهًا لا توجد فوائد إضافية. حرّك المؤشر لتجربة جنيه أضعف.')}</R></p><div className="sources-row"><Ev id="budSens" page /><Ev id="usdPlan" /></div></div></Panel>
          <Panel label={['How we calculate the cost range', 'كيف نحسب نطاق التكلفة']}><div className="formula"><R>{L(`($${whatIf.oil} − $75) × EGP 2.5–4 bn × ${whatIf.months}/12`, `($${whatIf.oil} − $75) × 2.5 إلى 4 مليار جنيه × ${whatIf.months}/12`)}</R></div><OilCompare /></Panel>
          <Panel label={['Options in full', 'الخيارات بالتفصيل']}><OptionsTable rows={OPTIONS} /></Panel>
        </section>
      </div>
    </div>
  );
}
