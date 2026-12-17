import { useStore } from '../app/store';
import { Controls, ReportButton } from '../components/blocks';
import { Balance, ChartCard, Panel, Tips } from '../components/charts';
import { BorrowPlan, DueSplit, GlobalSlope, InterestShare, PointCost, SignsRing } from '../components/dashcharts';
import { Card, Ev, Lvl, PageHead, R, Tx } from '../components/ui';
import { DEBT_OPTIONS, SIGNS } from '../data/facts';
import type { B } from '../data/types';
import { usdCost } from '../lib/rules';
import { egp } from '../lib/text';

export function DebtDash() {
  const { L, T, whatIf, setWhatIf } = useStore(); const { pts, usd } = whatIf; const pound = egp(usdCost(usd));
  return (
    <div className="slab">
      <PageHead title={['Rates and debt service', 'الفائدة وخدمة الدين']} crumbs={[['Dashboards', 'لوحات المتابعة'], ['Rates and debt service', 'الفائدة وخدمة الدين']]} dash="/dashboards/debt"
        purpose={{
          decision: ['How and when to borrow while rates are above the budget\'s plan?', 'كيف ومتى نقترض بينما الفائدة أعلى من افتراض الموازنة؟'],
          why: ['Interest is the budget\'s biggest item, and domestic rates are its biggest measured sensitivity: EGP 120 bn for 1 point.', 'الفوائد أكبر بنود الموازنة، والفائدة المحلية أكبر حساسية مقاسة: 120 مليار جنيه لكل 1 نقطة.'],
          shows: ['It shows whether rates are moving away from the plan, what 1 or 2 extra points cost, and how much foreign debt falls due.', 'تعرض هل تبتعد الفائدة عن الخطة، وكم تكلف 1 أو 2 نقطة إضافية، وكم يستحق من الدين الخارجي.'],
          read: ['Start with the ring: how many signs are on. Then compare rates with the 18% line. Select a column to test 1 or 2 extra points.', 'ابدأ بالحلقة: كم إشارة نشطة. ثم قارن الفائدة بخط 18%. واختر عمودًا لتجربة 1 أو 2 نقطة إضافية.'],
        }} />
      <div className="grid">
        <Card span={12} className="focus">
          <div className="ringrow"><SignsRing />
            <div><Lvl l="high" /><p className="headline">{L('Borrowing is under pressure.', 'الاقتراض تحت ضغط.')}</p><p className="read">{L('Three or more signs mean High. We do not count the two we cannot see.', 'ثلاث إشارات أو أكثر تعني مرتفع. ولا نحتسب الإشارتين غير المتاحتين.')}</p>
              <Tips><ul className="signchips">{SIGNS.map((s) => <li key={s.s} className={s.on ? 'on' : 'unk'} tabIndex={0} data-tip={T(s.d)}><i role="img" aria-label={s.on ? L('On', 'نشطة') : L('Unknown', 'غير معروفة')}>{s.on ? '!' : '?'}</i><span><Tx b={s.t} /></span><Ev id={s.s} /></li>)}</ul></Tips>
              <div className="foot"><ReportButton id="debt" inputs={whatIf} /></div></div></div>
        </Card>
        <BorrowPlan span={6} /><PointCost span={6} />
        <GlobalSlope span={7} /><InterestShare span={5} />
        <DueSplit span={12} />
        <ChartCard span={12} list={['As a list', 'كقائمة']} title={['What can the Ministry do about it?', 'ماذا يمكن للوزارة أن تفعل؟']} so={['Three options. They can be combined, and the official decides.', 'ثلاثة خيارات. يمكن الجمع بينها، والقرار للمسؤول.']} rows={DEBT_OPTIONS.flatMap((o): [B, B][] => [[[`${o.n[0]}: gain`, `${o.n[1]}: المكسب`], o.gain], [[`${o.n[0]}: cost`, `${o.n[1]}: التكلفة`], o.risk]])}><Balance rows={DEBT_OPTIONS} /></ChartCard>
        <section className="card c12 folds">
          <Panel label={['Add a weaker pound', 'أضف ضعف الجنيه']}><div className="pfold"><Controls keys={['usd']} value={whatIf} onChange={setWhatIf} /><p className="read lg" aria-live="polite"><R>{usd ? L(`**${pound[0]}** more interest on foreign debt a year. Shown on its own, never added.`, `**${pound[1]}** فوائد إضافية على الدين الخارجي سنويًا. تُعرض وحدها ولا تُجمع.`) : L('At EGP 49 there is no extra interest. Move the slider to test a weaker pound.', 'عند 49 جنيهًا لا توجد فوائد إضافية. حرّك المؤشر لتجربة جنيه أضعف.')}</R></p></div></Panel>
          <Panel label={['How we calculate', 'كيف نحسب']}><div className="formula"><R>{L(`${pts} × EGP 120 bn   |   ${usd} × EGP 5 bn`, `${pts} × 120 مليار جنيه   |   ${usd} × 5 مليارات جنيه`)}</R></div><p className="read">{L('Both rules are official. We do not know when domestic debt falls due, so costs are per year, never per month.', 'القاعدتان رسميتان. ولا نعرف مواعيد استحقاق الدين المحلي، لذا فالتكلفة سنوية وليست شهرية.')}</p><div className="sources-row"><Ev id="budSens" page /><Ev id="gapDom" /></div></Panel>
          <Panel label={['How global rates reach Egypt', 'كيف تصل الفائدة العالمية إلى مصر']}><p className="read">{L('Investors can earn more elsewhere. They ask Egypt for higher returns, or leave. The pound weakens and borrowing costs more. We know the direction, not the size.', 'يجد المستثمرون عائدًا أعلى في الخارج، فيطلبون من مصر عائدًا أعلى أو يخرجون، فيضعف الجنيه وترتفع تكلفة الاقتراض. نعرف الاتجاه وليس المقدار.')}</p><div className="sources-row"><Ev id="gapUS" /></div></Panel>
        </section>
      </div>
    </div>
  );
}
