// Shared figures used by dashboards, reports, crisis mode and the assistant. From Use-cases.md.
import type { Level } from '../lib/rules';
import type { B } from './types';

export const LEVEL: Record<Level | 'na', B> = { ok: ['Normal', 'طبيعي'], watch: ['Watch', 'مراقبة'], high: ['High', 'مرتفع'], sev: ['Severe', 'حرج'], na: ['Not available', 'غير متاح'] };

export const SIGNS: { on: boolean; t: B; d: B; s: string }[] = [
  { on: true, t: ['Borrowing rate above the 18% plan', 'سعر الاقتراض أعلى من افتراض 18%'], d: ['91-day bill 24.03% in May 2026. Not directly comparable: a reason to look closer.', 'أذون 91 يومًا 24.03% في مايو 2026. غير قابل للمقارنة المباشرة: سبب للتدقيق.'], s: 'tbill' },
  { on: true, t: ['Central bank rate rise', 'رفع البنك المركزي للفائدة'], d: ['Deposit rate 19% to 20% on 29 Oct 2026.', 'سعر الإيداع من 19% إلى 20% في 29 أكتوبر 2026.'], s: 'cbe' },
  { on: true, t: ['Large foreign repayment due', 'سداد خارجي كبير مستحق'], d: ['$60.9 bn due Jul 2026 to Jun 2027.', '60.9 مليار دولار مستحقة من يوليو 2026 إلى يونيو 2027.'], s: 'due' },
  { on: false, t: ['Inflation moving up', 'ارتفاع التضخم'], d: ['Not in our data yet, so not counted.', 'غير موجود في بياناتنا بعد، لذا لا يُحتسب.'], s: 'gapInfl' },
  { on: false, t: ['Pound weaker than EGP 49', 'الجنيه أضعف من 49'], d: ['Daily rates start 14 Dec 2026, so not counted yet.', 'الأسعار اليومية تبدأ 14 ديسمبر 2026، لذا لا تُحتسب بعد.'], s: 'gapFx' },
];

export const OPTIONS: { n: B; gain: B; risk: B; past: B }[] = [
  { n: ['Raise fuel prices', 'رفع أسعار الوقود'], gain: ['Protects the budget', 'يحمي الموازنة'], risk: ['Pushes up inflation', 'يرفع التضخم'], past: ['March 2026 (EGP 3 a litre); 10 Dec 2026 (9.1–19.2%)', 'مارس 2026 (3 جنيهات للتر)؛ 10 ديسمبر 2026 (9.1% إلى 19.2%)'] },
  { n: ['Absorb the cost', 'تحمّل التكلفة'], gain: ['Protects households', 'يحمي الأسر'], risk: ['The deficit grows', 'يزيد العجز'], past: ['Prices held March to December 2026', 'ثبات الأسعار من مارس إلى ديسمبر 2026'] },
  { n: ['Price protection (hedging)', 'التحوط السعري'], gain: ['Limits sudden rises', 'يحد من القفزات المفاجئة'], risk: ['Has a cost; covers only part', 'له تكلفة ويغطي جزءًا فقط'], past: ['About 50% of state oil purchases, $76.5–96.5, until June 2026', 'نحو 50% من مشتريات الدولة، $76.5 إلى $96.5، حتى يونيو 2026'] },
  { n: ['Cut energy use', 'خفض استهلاك الطاقة'], gain: ['Quick', 'سريع'], risk: ['Small effect, some disruption', 'أثر صغير وبعض الإرباك'], past: ['Remote work on Sundays, dimmer street lights, 30% less fuel for government cars', 'العمل عن بُعد أيام الأحد، وخفض الإنارة، و30% وقود أقل لسيارات الحكومة'] },
  { n: ['Use reserves set aside', 'استخدام الاحتياطي المجنّب'], gain: ['Already planned for', 'مخطط له مسبقًا'], risk: ['Can be used only once', 'يُستخدم مرة واحدة'], past: ['Equal to 5% of spending limits', 'يعادل 5% من سقوف الإنفاق'] },
];
export const DEBT_OPTIONS: { n: B; gain: B; risk: B }[] = [
  { n: ['Borrow for longer', 'الاقتراض لآجال أطول'], gain: ['Less debt to renew while rates are high', 'دين أقل يُجدَّد أثناء ارتفاع الفائدة'], risk: ['Today\'s high rate is locked in for longer', 'تثبيت سعر اليوم المرتفع لمدة أطول'] },
  { n: ['Spread out repayments', 'توزيع السداد'], gain: ['Avoids one very heavy year', 'يتجنب عامًا واحدًا ثقيلًا جدًا'], risk: ['Lenders must agree; may cost more in total', 'يحتاج موافقة الدائنين وقد يزيد التكلفة الكلية'] },
  { n: ['Keep more reserves', 'الاحتفاظ باحتياطي أكبر'], gain: ['A buffer if investors leave', 'حماية إذا خرج المستثمرون'], risk: ['Money held back cannot be used elsewhere', 'أموال مجنبة لا تُستخدم في أمور أخرى'] },
];
export const DUE: { n: B; v: number }[] = [
  { n: ['Central bank', 'البنك المركزي'], v: 21.6 }, { n: ['Banks', 'البنوك'], v: 16.1 }, { n: ['Government', 'الحكومة'], v: 10.3 }, { n: ['Others', 'آخرون'], v: 12.9 },
];
export const GLOBAL: { n: B; was: number; now: number; when: B; s: string }[] = [
  { n: ['US main rate', 'الفائدة الأمريكية الرئيسية'], was: 3.75, now: 4.25, when: ['Dec 2025 to Dec 2026', 'ديسمبر 2025 إلى ديسمبر 2026'], s: 'fed' },
  { n: ['US 10-year rate', 'عائد السندات الأمريكية 10 سنوات'], was: 4.19, now: 4.93, when: ['12 Dec 2025 to 10 Dec 2026', '12 ديسمبر 2025 إلى 10 ديسمبر 2026'], s: 'us10' },
  { n: ['European Central Bank rate', 'فائدة البنك المركزي الأوروبي'], was: 2, now: 2.5, when: ['Dec 2025 to Dec 2026', 'ديسمبر 2025 إلى ديسمبر 2026'], s: 'ecb' },
];
export const YEARS: B[] = [['2024/25', '2024/25'], ['2025/26 estimate', '2025/26 تقدير'], ['2026/27 forecast', '2026/27 توقع']];
export const MEASURES: { n: B; q: B; v: number[]; f: (v: number) => B; max: number; good: boolean | null }[] = [
  { n: ['Foreign debt', 'الدين الخارجي'], q: ['How much is owed?', 'كم المستحق؟'], v: [161.2, 163, 177.2], f: (v) => [`$${v.toFixed(1)} bn`, `${v.toFixed(1)} مليار دولار`], max: 240, good: null },
  { n: ['Debt as % of GDP', 'الدين % من الناتج'], q: ['How big is it next to the economy?', 'ما حجمه مقارنة بالاقتصاد؟'], v: [44.2, 37.4, 37.2], f: (v) => [`${v.toFixed(1)}%`, `${v.toFixed(1)}%`], max: 56, good: true },
  { n: ['Yearly payments', 'المدفوعات السنوية'], q: ['How much must be paid?', 'كم يجب سداده؟'], v: [38.7, 54.1, 59.2], f: (v) => [`$${v.toFixed(1)} bn`, `${v.toFixed(1)} مليار دولار`], max: 80, good: false },
  { n: ['Payments as % of exports', 'المدفوعات % من الصادرات'], q: ['How much export income goes to debt?', 'كم من دخل الصادرات يذهب للدين؟'], v: [53.6, 70, 72.1], f: (v) => [`${v.toFixed(1)}%`, `${v.toFixed(1)}%`], max: 90, good: false },
];
export const CHAIN: B[] = [['Oil rises', 'يرتفع النفط'], ['Fuel prices rise', 'ترتفع أسعار الوقود'], ['Inflation rises', 'يرتفع التضخم'], ['Central bank keeps rates high', 'يُبقي المركزي الفائدة مرتفعة'], ['Debt costs more', 'ترتفع تكلفة الدين']];

export const LINKS: { from: B; to: B; size: B; s: string }[] = [
  { from: ['Oil price up', 'ارتفاع النفط'], to: ['Budget cost up', 'ارتفاع تكلفة الموازنة'], size: ['+$10 = EGP 25–40 bn', '+$10 = 25 إلى 40 مليار جنيه'], s: 'oilRange' },
  { from: ['Oil price up', 'ارتفاع النفط'], to: ['External deficit up', 'ارتفاع العجز الخارجي'], size: ['+$10 = 0.3% of GDP', '+$10 = 0.3% من الناتج'], s: 'oilExt' },
  { from: ['Domestic rates up', 'ارتفاع الفائدة المحلية'], to: ['Interest payments up', 'ارتفاع مدفوعات الفوائد'], size: ['+1 point = EGP 120 bn', '+1 نقطة = 120 مليار جنيه'], s: 'budSens' },
  { from: ['Dollar up against the pound', 'ارتفاع الدولار أمام الجنيه'], to: ['Foreign debt interest up', 'ارتفاع فوائد الدين الخارجي'], size: ['+EGP 1 = EGP 5 bn', '+1 جنيه = 5 مليارات جنيه'], s: 'budSens' },
  { from: ['Suez fees down', 'انخفاض رسوم السويس'], to: ['Treasury income down', 'انخفاض إيرادات الخزانة'], size: ['−10% = EGP 17 bn less', '−10% = نقص 17 مليار جنيه'], s: 'suezRule' },
  { from: ['Economic activity down', 'تراجع النشاط الاقتصادي'], to: ['Tax revenue down', 'انخفاض الإيرادات الضريبية'], size: ['−1% = 14.4% to 13.8% of GDP', '−1% = من 14.4% إلى 13.8% من الناتج'], s: 'actRule' },
  { from: ['Fuel prices up', 'ارتفاع أسعار الوقود'], to: ['Inflation up', 'ارتفاع التضخم'], size: ['Direction only, not measured', 'الاتجاه فقط، غير مقاس'], s: 'gapFuelInfl' },
  { from: ['US rates up', 'ارتفاع الفائدة الأمريكية'], to: ['Egypt\'s borrowing cost up', 'ارتفاع تكلفة اقتراض مصر'], size: ['Direction only, not measured', 'الاتجاه فقط، غير مقاس'], s: 'gapUS' },
];
export const LEDGER: { what: B; was: B; now: B; change: B; who: B; s: string }[] = [
  { what: ['Oil and gas imports, 2026/27', 'واردات النفط والغاز، 2026/27'], was: ['$18.6 bn', '18.6 مليار دولار'], now: ['$26.0 bn', '26.0 مليار دولار'], change: ['Up $7.4 bn', 'أعلى بـ 7.4 مليار دولار'], who: ['IMF', 'صندوق النقد'], s: 'oilImports' },
  { what: ['External debt payments, 2026/27', 'مدفوعات الدين الخارجي، 2026/27'], was: ['$63.4 bn', '63.4 مليار دولار'], now: ['$59.2 bn', '59.2 مليار دولار'], change: ['Down $4.2 bn', 'أقل بـ 4.2 مليار دولار'], who: ['IMF', 'صندوق النقد'], s: 'imfPay' },
  { what: ['Average borrowing rate in the budget', 'متوسط سعر الاقتراض في الموازنة'], was: ['22% the year before', '22% في العام السابق'], now: ['18% in 2026/27', '18% في 2026/27'], change: ['Down 4 points', 'أقل بـ 4 نقاط'], who: ['Ministry of Finance', 'وزارة المالية'], s: 'budRate' },
];

export interface AlertDef { id: string; kind: B; lv: Level | 'na'; icon: 'up' | 'stack' | 'check' | 'split' | 'gap'; date: B; t: B; why: B; s: string[]; act: { label: B; to?: string; ev?: string[] }[]; history: B[] }
export const ALERTS: AlertDef[] = [
  { id: 'oil', kind: ['Level change', 'تغيّر المستوى'], lv: 'high', icon: 'up', date: ['8 Dec 2026', '8 ديسمبر 2026'],
    t: ['**Oil: High.** Averaged $102 since July, $27 above the $75 plan.', '**النفط: مرتفع.** المتوسط $102 منذ يوليو، أعلى بـ $27 من افتراض $75.'],
    why: ['The average since July is past $90, the line between Watch and High in our proposed levels.', 'تجاوز المتوسط منذ يوليو $90، وهو الحد بين المراقبة والمرتفع في المستويات المقترحة.'],
    s: ['oilAvg', 'oilPlan'], act: [{ label: ['Create oil report', 'إنشاء تقرير النفط'], to: '/reports/oil' }, { label: ['Open oil dashboard', 'فتح لوحة النفط'], to: '/dashboards/oil' }],
    history: [['Feb 2026: oil averaged $71', 'فبراير 2026: متوسط النفط $71'], ['Apr 2026: oil averaged $117', 'أبريل 2026: متوسط النفط $117'], ['Jul to 8 Dec 2026: average about $102', 'يوليو إلى 8 ديسمبر 2026: المتوسط نحو $102']] },
  { id: 'debt', kind: ['Several signs together', 'عدة إشارات معًا'], lv: 'high', icon: 'stack', date: ['29 Oct 2026', '29 أكتوبر 2026'],
    t: ['**Rates and debt: 3 of 5 signs on.**', '**الفائدة والدين: 3 من 5 إشارات نشطة.**'],
    why: ['The bill rate was 24.03% against the 18% plan, the central bank rate rose to 20%, and $60.9 bn of foreign debt is due by June 2027.', 'سعر الأذون 24.03% مقابل افتراض 18%، وارتفع سعر المركزي إلى 20%، و60.9 مليار دولار دين خارجي مستحق حتى يونيو 2027.'],
    s: ['tbill', 'cbe', 'due'], act: [{ label: ['Create debt report', 'إنشاء تقرير الدين'], to: '/reports/debt' }, { label: ['Open debt dashboard', 'فتح لوحة الدين'], to: '/dashboards/debt' }],
    history: [['May 2026: bill rate 24.03%, the latest we have', 'مايو 2026: سعر الأذون 24.03%، أحدث ما لدينا'], ['29 Oct 2026: central bank rate 19% to 20%', '29 أكتوبر 2026: سعر المركزي من 19% إلى 20%']] },
  { id: 'fuel', kind: ['New decision', 'قرار جديد'], lv: 'ok', icon: 'check', date: ['10 Dec 2026', '10 ديسمبر 2026'],
    t: ['**Fuel prices raised 9.1–19.2%** on 10 Dec 2026.', '**رفع أسعار الوقود بنسبة 9.1% إلى 19.2%** في 10 ديسمبر 2026.'],
    why: ['This should reduce the oil cost to the budget. The warning stays High until the average falls.', 'يُتوقع أن يخفض تكلفة النفط على الموازنة. ويبقى الإنذار مرتفعًا حتى ينخفض المتوسط.'],
    s: ['fuel'], act: [{ label: ['See the oil dashboard', 'عرض لوحة النفط'], to: '/dashboards/oil' }],
    history: [['Mar 2026: up EGP 3 a litre', 'مارس 2026: زيادة 3 جنيهات للتر'], ['10 Dec 2026: up 9.1–19.2%', '10 ديسمبر 2026: زيادة بنسبة 9.1% إلى 19.2%']] },
  { id: 'subsidy', kind: ['Sources disagree', 'تعارض المصادر'], lv: 'watch', icon: 'split', date: ['Dec 2026', 'ديسمبر 2026'],
    t: ['**Fuel subsidies 2026/27:** EGP 160 bn or EGP 115 bn?', '**دعم الوقود 2026/27:** 160 مليار جنيه أم 115 مليار جنيه؟'],
    why: ['The Finance Minister (April, press) and the fuel pricing committee (December, press) give different figures. Please check which one to use.', 'يذكر وزير المالية (أبريل، صحافة) ولجنة تسعير الوقود (ديسمبر، صحافة) رقمين مختلفين. يرجى التحقق من الرقم المعتمد.'],
    s: ['subApr', 'subDec'], act: [{ label: ['Compare the two sources', 'مقارنة المصدرين'], ev: ['subApr', 'subDec'] }],
    history: [['Apr 2026: EGP 160 bn', 'أبريل 2026: 160 مليار جنيه'], ['Dec 2026: EGP 115 bn', 'ديسمبر 2026: 115 مليار جنيه']] },
  { id: 'gap', kind: ['Knowledge gap', 'فجوة معرفية'], lv: 'na', icon: 'gap', date: ['Open', 'مفتوحة'],
    t: ['**No current official cost** of a $10 oil rise in 2026/27.', '**لا توجد تكلفة رسمية حالية** لارتفاع النفط $10 في 2026/27.'],
    why: ['We show our own labelled range, EGP 25–40 bn, and say how we built it.', 'نعرض نطاقنا المصنّف 25 إلى 40 مليار جنيه ونوضح كيف بنيناه.'],
    s: ['gapOil'], act: [{ label: ['See how the range is built', 'كيف بُني النطاق'], ev: ['gapOil', 'oilRange', 'oilOld'] }],
    history: [['2022/23: last official figure, more than EGP 1 bn per $1', '2022/23: آخر رقم رسمي، أكثر من 1 مليار جنيه لكل $1']] },
];

export const PAST: { id: 'y2022' | 'y2026'; n: B; oil: B; happened: B; did: B; followed: B; s: string[] }[] = [
  { id: 'y2022', n: ['Ukraine war, 2022', 'حرب أوكرانيا، 2022'], oil: ['$74 (Dec 2021) to $123 (Jun 2022)', '$74 (ديسمبر 2021) إلى $123 (يونيو 2022)'],
    happened: ['Large amounts of investors\' money left. Wheat and tourism were hit.', 'خرجت أموال كبيرة للمستثمرين، وتأثر القمح والسياحة.'],
    did: ['The central bank sold over $30 bn in Feb–Mar, raised rates 1 point in March and 2 in May, and sought Gulf deposits.', 'باع البنك المركزي أكثر من 30 مليار دولار في فبراير ومارس، ورفع الفائدة 1 نقطة في مارس و2 في مايو، وطلب ودائع خليجية.'],
    followed: ['Reserves dropped by $12.4 bn to $36.9 bn. The pound first fell about 15%.', 'انخفض الاحتياطي بمقدار 12.4 مليار دولار إلى 36.9 مليار دولار، وتراجع الجنيه في البداية نحو 15%.'], s: ['c2022'] },
  { id: 'y2026', n: ['Middle East war, 2026', 'حرب الشرق الأوسط، 2026'], oil: ['$71 (Feb) to $117 (Apr)', '$71 (فبراير) إلى $117 (أبريل)'],
    happened: ['Foreign holdings of government debt fell from $39.1 bn to $22.2 bn in under two months. The pound fell close to 17% at the peak.', 'انخفضت حيازات الأجانب من الدين الحكومي من 39.1 مليار دولار إلى 22.2 مليار دولار في أقل من شهرين، وتراجع الجنيه قرابة 17% في الذروة.'],
    did: ['Let the pound move, raised fuel prices in March, cut energy use, and set aside reserves equal to 5% of spending limits.', 'ترك الجنيه يتحرك، ورفع أسعار الوقود في مارس، وخفض استهلاك الطاقة، وجنّب احتياطيات تعادل 5% من سقوف الإنفاق.'],
    followed: ['Investors returned in part ($36.4 bn by 24 June). By August the pound was about 2.5% weaker than before the war.', 'عاد المستثمرون جزئيًا (36.4 مليار دولار بحلول 24 يونيو). وبحلول أغسطس كان الجنيه أضعف بنحو 2.5% مما قبل الحرب.'], s: ['c2026', 'c2026imf'] },
];
