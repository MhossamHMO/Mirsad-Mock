import { useStore } from '../app/store';
import { Measures, ReportButton } from '../components/blocks';
import { Panel, Tips } from '../components/charts';
import { Amounts, DueSplit, ExportShare, ImfMove, SuezTwo, TwoViews } from '../components/dashcharts';
import { Card, Ev, PageHead, R } from '../components/ui';

export function ExternalDash() {
  const { L, whatIf } = useStore();
  return (
    <div className="slab">
      <PageHead title={['External debt measures', 'مؤشرات الدين الخارجي']} crumbs={[['Dashboards', 'لوحات المتابعة'], ['External debt measures', 'مؤشرات الدين الخارجي']]} dash="/dashboards/external"
        purpose={{
          decision: ['Is foreign debt safe enough, or should repayments be spread out?', 'هل الدين الخارجي آمن بما يكفي، أم ينبغي توزيع السداد؟'],
          why: ['Looking only at the size of the debt hides the real pressure, which is in the yearly payments.', 'النظر إلى حجم الدين وحده يخفي الضغط الحقيقي، وهو في المدفوعات السنوية.'],
          shows: ['It shows size against payments, how much export income goes to debt, who must repay, and what another fall in Suez income would do.', 'تعرض الحجم مقابل المدفوعات، وكم من دخل الصادرات يذهب للدين، ومن عليه السداد، وأثر انخفاض آخر في دخل السويس.'],
          read: ['Follow the two lines first. They move apart: the size eases while the payments get harder. The other charts explain why.', 'تابع الخطين أولًا. يتباعدان: الحجم يتحسن بينما تزداد المدفوعات صعوبة. وتشرح بقية الرسوم السبب.'],
        }} />
      <div className="grid">
        <Card span={12} className="focus">
          <div className="fgrid herochart">
            <div><span className="lvl high">{L('Payments getting harder', 'المدفوعات تزداد صعوبة')}</span><p className="headline"><R>{L('The pressure is in the **payments**, not in the size of the debt.', 'الضغط في **المدفوعات** وليس في حجم الدين.')}</R></p>
              <p className="read">{L('Next to the economy, debt is easing. Next to export income, the yearly payments take more each year.', 'مقارنة بالاقتصاد يتحسن الدين. ومقارنة بدخل الصادرات، تأخذ المدفوعات نصيبًا أكبر كل عام.')}</p>
              <div className="foot"><ReportButton id="external" inputs={whatIf} /><Ev id="ext" /></div></div>
            <Tips><TwoViews /></Tips>
          </div>
        </Card>
        <ExportShare span={6} /><Amounts span={6} />
        <DueSplit span={12} reserves />
        <SuezTwo span={7} /><ImfMove span={5} />
        <section className="card c12 folds"><Panel label={['All four measures, year by year', 'المؤشرات الأربعة، عامًا بعد عام']}><Measures /><div className="sources-row"><Ev id="ext" page /></div></Panel>
          <Panel label={['What the IMF says about all public debt', 'ما يقوله صندوق النقد عن الدين العام كله']}><p className="read">{L('Sustainable, but not with high probability. This covers domestic and foreign debt together, not foreign debt alone.', 'مستدام، ولكن ليس باحتمال مرتفع. ويشمل ذلك الدين المحلي والخارجي معًا، وليس الخارجي وحده.')}</p><div className="sources-row"><Ev id="imfSust" page /></div></Panel></section>
      </div>
    </div>
  );
}
