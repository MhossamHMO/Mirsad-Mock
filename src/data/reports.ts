// Three reports with the 11 fixed sections, and the 7-part crisis brief.
// Illustrative drafts: every figure comes from Use-cases.md or lib/rules.ts.
import { DEFICIT, oilCost, rateCost, suezCost, usdCost, ACTIVITY } from '../lib/rules';
import { egp, egpRange } from '../lib/text';
import { DEFAULT_INPUTS, type B, type DocDef, type Inputs, type Para, type SectionDef } from './types';

const p = (en: string, ar: string, ...s: string[]): Para => ({ t: () => [en, ar], s });
const f = (t: (i: Inputs) => B, ...s: string[]): Para => ({ t, s });

const T: B[] = [
  ['Title', 'العنوان'], ['Executive summary', 'الملخص التنفيذي'], ['New developments', 'المستجدات'],
  ['What earlier studies said', 'ما ذكرته الدراسات السابقة'], ['Comparison of estimates', 'مقارنة التقديرات'],
  ['Effects on Egypt\'s economy and public finances', 'الأثر على الاقتصاد المصري والمالية العامة'], ['Scenarios', 'السيناريوهات'],
  ['Risks and opportunities', 'المخاطر والفرص'], ['Knowledge gaps', 'الفجوات المعرفية'],
  ['Recommendations and alternatives', 'التوصيات والبدائل'], ['Sources with page numbers', 'المصادر وأرقام الصفحات'],
];
export const ELEVEN = T;
const sec = (n: number, base: Para[], alt: Para[], extra: Partial<SectionDef> = {}): SectionDef => ({ n, title: T[n - 1], base, alt, ...extra });
const SOURCES11 = sec(11,
  [p('Every source used in this report, with its original language and page. Select one to open its evidence.', 'كل مصدر استُخدم في هذا التقرير، مع لغته الأصلية وصفحته. اختر مصدرًا لفتح دليله.')],
  [p('The documents and data files behind this report. Each opens its evidence, in its original language.', 'الوثائق وملفات البيانات وراء هذا التقرير. يفتح كل منها دليله بلغته الأصلية.')], { block: 'sources' });

const none: B = ['no extra cost', 'لا تكلفة إضافية'];
const oilText = (i: Inputs): B => { const r = oilCost(i.oil, i.months); return r ? egpRange(r) : none; };
const monthsText = (i: Inputs): B => (i.months === 12 ? ['a full year', 'عام كامل'] : [`${i.months} months`, `${i.months} أشهر`]);
const gap = (i: Inputs): B => (i.oil > 75 ? [`$${i.oil - 75} above`, `أعلى بـ $${i.oil - 75} من`] : i.oil === 75 ? ['level with', 'مساوٍ لـ'] : [`$${75 - i.oil} below`, `أقل بـ $${75 - i.oil} من`]);

/* ---------------- Use case 1: oil ---------------- */
const oil: DocDef = {
  id: 'oil', uc: ['Use case 1', 'حالة الاستخدام 1'], name: ['Oil and the budget', 'النفط والموازنة'], dash: '/dashboards/oil',
  question: ['Oil may stay above $100. Raise fuel prices again, or absorb the cost?', 'قد يبقى النفط فوق $100. هل نرفع أسعار الوقود مجددًا أم نتحمل التكلفة؟'],
  controls: ['oil', 'months', 'usd'], defaults: { ...DEFAULT_INPUTS },
  sections: [
    sec(1, [p('**Oil above the budget\'s plan: cost and options for 2026/27**', '**النفط فوق افتراض الموازنة: التكلفة والخيارات لعام 2026/27**')],
      [p('**What higher oil means for the 2026/27 budget, and what can be done**', '**ماذا يعني ارتفاع النفط لموازنة 2026/27، وما الذي يمكن فعله**')]),
    sec(2, [
      f((i) => [`The budget assumes oil at $75. At **$${i.oil}** for ${monthsText(i)[0]}, the extra cost would be about **${oilText(i)[0]}**, before any response.`, `تفترض الموازنة سعر النفط $75. عند **$${i.oil}** لمدة ${monthsText(i)[1]} تكون التكلفة الإضافية نحو **${oilText(i)[1]}**، قبل أي استجابة.`], 'oilPlan', 'oilRange'),
      p('Oil has averaged about $102 since July. Fuel prices were raised 9.1–19.2% on 10 December, which should reduce the cost.', 'بلغ متوسط النفط نحو $102 منذ يوليو. ورُفعت أسعار الوقود بنسبة 9.1% إلى 19.2% في 10 ديسمبر، ويُتوقع أن يخفض ذلك التكلفة.', 'oilAvg', 'fuel'),
      p('Five options have been used before. Each protects something and costs something. The decision stays with the Ministry.', 'استُخدمت خمسة خيارات من قبل، لكل منها مكسب وتكلفة. والقرار للوزارة.', 'decisions'),
    ], [
      f((i) => [`At **$${i.oil}** a barrel for ${monthsText(i)[0]}, against the $75 in the budget, we estimate an extra cost of **${oilText(i)[0]}** if nothing else changes.`, `عند **$${i.oil}** للبرميل لمدة ${monthsText(i)[1]}، مقابل $75 في الموازنة، نقدّر التكلفة الإضافية بـ **${oilText(i)[1]}** إذا لم يتغير شيء آخر.`], 'oilPlan', 'oilRange'),
      p('The December fuel price rise of 9.1–19.2% should offset part of this. How much is not yet measured.', 'يُتوقع أن يعوّض رفع أسعار الوقود في ديسمبر بنسبة 9.1% إلى 19.2% جزءًا من ذلك، ولم يُقَس مقداره بعد.', 'fuel'),
    ], { uses: ['oil', 'months'], more: [p('An oil shock can also raise the debt warning: dearer fuel pushes up inflation, which keeps interest rates high.', 'قد ترفع صدمة النفط إنذار الدين أيضًا: فالوقود الأغلى يرفع التضخم، وهذا يُبقي الفائدة مرتفعة.', 'budSens')] }),
    sec(3, [
      p('Oil has averaged about **$102** since the financial year began in July, **$27** above the plan. The warning level is High.', 'بلغ متوسط النفط نحو **$102** منذ بداية العام المالي في يوليو، أي أعلى بـ **$27** من الافتراض. ومستوى الإنذار مرتفع.', 'oilAvg', 'oilPlan'),
      p('On 10 December 2026 fuel prices rose by 9.1–19.2%, the first change since March.', 'في 10 ديسمبر 2026 ارتفعت أسعار الوقود بنسبة 9.1% إلى 19.2%، وهو أول تغيير منذ مارس.', 'fuel'),
      p('The IMF raised its forecast of Egypt\'s 2026/27 oil and gas imports from $18.6 bn to $26.0 bn.', 'رفع صندوق النقد توقعه لواردات مصر من النفط والغاز في 2026/27 من 18.6 مليار دولار إلى 26.0 مليار دولار.', 'oilImports'),
    ], [
      p('Two things changed. Oil averaged about **$102** since July instead of $75, and fuel prices rose by 9.1–19.2% on 10 December.', 'تغيّر أمران: بلغ متوسط النفط نحو **$102** منذ يوليو بدلًا من $75، وارتفعت أسعار الوقود بنسبة 9.1% إلى 19.2% في 10 ديسمبر.', 'oilAvg', 'oilPlan', 'fuel'),
      p('The IMF now expects $26.0 bn of oil and gas imports this year, up from $18.6 bn.', 'يتوقع صندوق النقد الآن واردات نفط وغاز بقيمة 26.0 مليار دولار هذا العام، ارتفاعًا من 18.6 مليار دولار.', 'oilImports'),
    ]),
    sec(4, [
      p('The last official figure, in the Arabic budget statement for 2022/23, was more than EGP 1 bn for each $1 on oil.', 'آخر رقم رسمي، في البيان المالي لموازنة 2022/23 بالعربية، كان أكثر من 1 مليار جنيه لكل $1 في سعر النفط.', 'oilOld'),
      p('The IMF, writing in English in August 2026, says oil up $10 widens the external deficit by 0.3% of GDP. It also tested oil at $103 as a bad case, with growth of 3.0% instead of 4.4%.', 'يذكر صندوق النقد، بالإنجليزية في أغسطس 2026، أن ارتفاع النفط $10 يزيد العجز الخارجي 0.3% من الناتج. واختبر أيضًا النفط عند $103 كحالة سيئة، مع نمو 3.0% بدلًا من 4.4%.', 'oilExt', 'imfTest'),
    ], [
      p('Two earlier views matter. The Ministry\'s 2022/23 budget statement (Arabic) put each $1 at more than EGP 1 bn.', 'هناك رأيان سابقان مهمان. قدّر البيان المالي للوزارة لعام 2022/23 (بالعربية) كل $1 بأكثر من 1 مليار جنيه.', 'oilOld'),
      p('The IMF\'s August 2026 report (English) links a $10 rise to a wider external deficit, by 0.3% of GDP.', 'ويربط تقرير صندوق النقد لأغسطس 2026 (بالإنجليزية) ارتفاع $10 بزيادة العجز الخارجي 0.3% من الناتج.', 'oilExt'),
    ], { more: [p('The IMF bad case also assumed weaker tourism and investors leaving, so it has not come true as a whole.', 'افترضت الحالة السيئة لدى الصندوق أيضًا ضعف السياحة وخروج المستثمرين، فلم تتحقق بالكامل.', 'imfTest')] }),
    sec(5, [
      p('Estimates for each $1 on oil differ. We use **EGP 2.5–4 bn**, and show where it comes from.', 'تختلف التقديرات لكل $1 في سعر النفط. نستخدم **2.5 إلى 4 مليار جنيه**، ونوضح مصدره.', 'oilRange'),
      p('Fuel subsidies in the 2026/27 budget are also reported differently: EGP 160 bn (April) and EGP 115 bn (December). Please check which to use.', 'كما يختلف المنشور عن دعم الوقود في موازنة 2026/27: 160 مليار جنيه (أبريل) و115 مليار جنيه (ديسمبر). يرجى التحقق من الرقم المعتمد.', 'subApr', 'subDec'),
    ], [
      p('No two sources give the same cost for each $1 on oil. Our working range is **EGP 2.5–4 bn**.', 'لا يتفق مصدران على تكلفة كل $1 في سعر النفط. ونطاق عملنا **2.5 إلى 4 مليار جنيه**.', 'oilRange'),
      p('Two press figures for fuel subsidies, EGP 160 bn and EGP 115 bn, also disagree and need checking.', 'كما يتعارض رقمان صحفيان لدعم الوقود، 160 مليار جنيه و115 مليار جنيه، ويحتاجان إلى تحقق.', 'subApr', 'subDec'),
    ], { block: 'oilCompare' }),
    sec(6, [
      f((i) => [`At $${i.oil} for ${monthsText(i)[0]}, oil is ${gap(i)[0]} the $75 plan. Extra budget cost: **${oilText(i)[0]}**.`, `عند $${i.oil} لمدة ${monthsText(i)[1]}، النفط ${gap(i)[1]} افتراض $75. التكلفة الإضافية على الموازنة: **${oilText(i)[1]}**.`], 'oilRange'),
      f((i) => (i.usd ? [`Separately, a dollar EGP ${i.usd} above the plan of 49 adds **${egp(usdCost(i.usd, i.months))[0]}** of interest on foreign debt. The two are not added up, because a weaker pound also makes oil dearer.`, `وبشكل منفصل، ارتفاع الدولار ${i.usd} جنيه فوق افتراض 49 يضيف **${egp(usdCost(i.usd, i.months))[1]}** فوائد على الدين الخارجي. ولا يُجمع الأثران لأن ضعف الجنيه يرفع تكلفة النفط أيضًا.`] : ['A weaker pound would add to this. Each EGP 1 on the dollar adds EGP 5 bn of interest on foreign debt.', 'ضعف الجنيه يزيد ذلك. كل 1 جنيه في سعر الدولار يضيف 5 مليارات جنيه فوائد على الدين الخارجي.']), 'budSens'),
      p('Knock-on effects: fuel prices feed inflation, inflation keeps rates high, and high rates make debt dearer. We know the direction of the first step, not its size.', 'الآثار التالية: أسعار الوقود ترفع التضخم، والتضخم يُبقي الفائدة مرتفعة، والفائدة المرتفعة تزيد تكلفة الدين. نعرف اتجاه الخطوة الأولى وليس حجمها.', 'gapFuelInfl'),
    ], [
      f((i) => [`The direct effect on the budget is **${oilText(i)[0]}** for ${monthsText(i)[0]} at $${i.oil}, compared with the $75 plan.`, `الأثر المباشر على الموازنة **${oilText(i)[1]}** لمدة ${monthsText(i)[1]} عند $${i.oil}، مقارنة بافتراض $75.`], 'oilRange'),
      p('The indirect path runs through inflation and interest rates. Its size is not measured in our sources.', 'المسار غير المباشر يمر عبر التضخم والفائدة، وحجمه غير مقاس في مصادرنا.', 'gapFuelInfl'),
    ], { uses: ['oil', 'months', 'usd'] }),
    sec(7, [
      p('Three oil prices over a full year, before any response. The rule is ($ price − $75) × EGP 2.5–4 bn.', 'ثلاثة أسعار للنفط خلال عام كامل، قبل أي استجابة. القاعدة: (السعر − $75) × 2.5 إلى 4 مليار جنيه.', 'oilRange'),
      f((i) => [`Your own case, $${i.oil} for ${monthsText(i)[0]}, is marked in the chart.`, `حالتك، $${i.oil} لمدة ${monthsText(i)[1]}، مميزة في الرسم.`]),
    ], [
      p('We tested three prices for a full year with one visible rule: every $1 above $75 costs EGP 2.5–4 bn.', 'اختبرنا ثلاثة أسعار لعام كامل بقاعدة واحدة ظاهرة: كل $1 فوق $75 يكلف 2.5 إلى 4 مليار جنيه.', 'oilRange'),
    ], { uses: ['oil', 'months'], block: 'oilScen', more: [p('The rule treats every $1 the same. Far above today\'s prices this may not hold.', 'تعامل القاعدة كل $1 بالمثل، وقد لا يصح ذلك عند أسعار أعلى كثيرًا من اليوم.', 'oilRange')] }),
    sec(8, [
      p('**Risks:** oil stays high for longer, the pound weakens at the same time, and inflation keeps interest rates high.', '**المخاطر:** بقاء النفط مرتفعًا لفترة أطول، وضعف الجنيه في الوقت نفسه، وتضخم يُبقي الفائدة مرتفعة.', 'budSens'),
      p('**Opportunities:** the December price rise already reduces the cost, and reserves equal to 5% of spending limits were set aside.', '**الفرص:** رفع الأسعار في ديسمبر يخفض التكلفة بالفعل، وجُنّبت احتياطيات تعادل 5% من سقوف الإنفاق.', 'fuel', 'c2026'),
    ], [
      p('The main risk is several shocks together: high oil, a weaker pound and high rates feed each other.', 'الخطر الرئيسي هو اجتماع عدة صدمات: نفط مرتفع وجنيه أضعف وفائدة مرتفعة يغذي بعضها بعضًا.', 'budSens'),
      p('In our favour: fuel prices have already moved, and reserves equal to 5% of spending limits exist.', 'في صالحنا: تحركت أسعار الوقود بالفعل، وتوجد احتياطيات تعادل 5% من سقوف الإنفاق.', 'fuel', 'c2026'),
    ]),
    sec(9, [
      p('There is **no current official cost** for a $10 rise in oil in 2026/27. We use our own labelled range.', '**لا توجد تكلفة رسمية حالية** لارتفاع النفط $10 في 2026/27. نستخدم نطاقنا المصنّف.', 'gapOil'),
      p('We also have no figure for how much fuel prices add to inflation, and no dollar average yet to compare with EGP 49.', 'وليس لدينا رقم لمقدار ما تضيفه أسعار الوقود إلى التضخم، ولا متوسط للدولار بعد لمقارنته بـ 49 جنيهًا.', 'gapFuelInfl', 'gapFx'),
    ], [
      p('What we looked for and did not find: a current official cost for oil up $10, the link from fuel prices to inflation, and a dollar average to compare with EGP 49.', 'ما بحثنا عنه ولم نجده: تكلفة رسمية حالية لارتفاع النفط $10، وأثر أسعار الوقود على التضخم، ومتوسط للدولار لمقارنته بـ 49 جنيهًا.', 'gapOil', 'gapFuelInfl', 'gapFx'),
    ]),
    sec(10, [
      p('Five options, all used by Egypt before. They can be combined. Mirsad compares them; the official decides.', 'خمسة خيارات استخدمتها مصر كلها من قبل، ويمكن الجمع بينها. مرصاد يقارن والقرار للمسؤول.', 'decisions', 'fuel'),
      p('If quick action is needed, energy saving and the reserves set aside can start first. Fuel prices have the largest effect, and the largest side effect.', 'إذا لزم تحرك سريع، يمكن البدء بترشيد الطاقة والاحتياطي المجنّب. أما أسعار الوقود فأثرها الأكبر وأثرها الجانبي الأكبر.', 'decisions'),
    ], [
      p('The choice is between protecting the budget and protecting households. These 5 options sit at different points between the two.', 'الاختيار بين حماية الموازنة وحماية الأسر. وهذه الخيارات الـ 5 تقع في نقاط مختلفة بينهما.', 'decisions', 'fuel'),
    ], { block: 'oilOptions' }),
    SOURCES11,
  ],
};

/* ---------------- Use case 3: rates and debt service ---------------- */
const pt = (n: number): B => [`${n} ${n === 1 ? 'point' : 'points'}`, `${n} نقطة`];
const debt: DocDef = {
  id: 'debt', uc: ['Use case 3', 'حالة الاستخدام 3'], name: ['Global interest rates and debt service', 'الفائدة العالمية وخدمة الدين'], dash: '/dashboards/debt',
  question: ['What do higher global interest rates mean for Egypt\'s debt service?', 'ماذا يعني ارتفاع الفائدة العالمية لخدمة الدين في مصر؟'],
  controls: ['pts', 'usd'], defaults: { ...DEFAULT_INPUTS },
  sections: [
    sec(1, [p('**Higher global interest rates and Egypt\'s debt service in 2026/27**', '**ارتفاع الفائدة العالمية وخدمة الدين في مصر خلال 2026/27**')],
      [p('**What rising rates cost the 2026/27 budget, and how to respond**', '**تكلفة ارتفاع الفائدة على موازنة 2026/27 وكيفية الاستجابة**')]),
    sec(2, [
      f((i) => (i.pts ? [`If domestic rates stay **${pt(i.pts)[0]}** above plan, interest rises by about **${egp(rateCost(i.pts))[0]}** a year and the deficit reaches **${DEFICIT[i.pts]}% of GDP** instead of 4.9%.`, `إذا بقيت الفائدة المحلية أعلى من الخطة بـ **${pt(i.pts)[1]}**، ترتفع الفوائد نحو **${egp(rateCost(i.pts))[1]}** سنويًا ويصل العجز إلى **${DEFICIT[i.pts]}% من الناتج** بدلًا من 4.9%.`] : ['If domestic rates follow the plan, interest stays at the budgeted EGP 2,419.8 bn and the deficit at 4.9% of GDP.', 'إذا سارت الفائدة المحلية وفق الخطة، تبقى الفوائد عند 2,419.8 مليار جنيه المقدرة والعجز عند 4.9% من الناتج.']), 'budSens'),
      p('Global rates are higher than a year ago, and 3 of our 5 warning signs are on.', 'الفائدة العالمية أعلى مما كانت قبل عام، و3 من 5 إشارات تحذير نشطة.', 'fed', 'us10', 'cbe', 'tbill', 'due'),
      p('We can measure the Egyptian part. We cannot measure how much US rates add to it, and we say so.', 'نستطيع قياس الجزء المصري، ولا نستطيع قياس ما تضيفه الفائدة الأمريكية إليه، ونصرّح بذلك.', 'gapUS'),
    ], [
      f((i) => (i.pts ? [`Rates ${pt(i.pts)[0]} above plan would cost about **${egp(rateCost(i.pts))[0]}** more a year, taking the deficit from 4.9% to **${DEFICIT[i.pts]}%** of GDP.`, `بقاء الفائدة أعلى من الخطة بـ ${pt(i.pts)[1]} يكلف نحو **${egp(rateCost(i.pts))[1]}** إضافية سنويًا، ويرفع العجز من 4.9% إلى **${DEFICIT[i.pts]}%** من الناتج.`] : ['On plan, budgeted interest is EGP 2,419.8 bn and the deficit 4.9% of GDP.', 'وفق الخطة تبلغ الفوائد المقدرة 2,419.8 مليار جنيه والعجز 4.9% من الناتج.']), 'budSens'),
      p('The main pressure points are domestic rates and $60.9 bn of foreign debt due by June 2027.', 'نقاط الضغط الرئيسية هي الفائدة المحلية و60.9 مليار دولار دين خارجي مستحق حتى يونيو 2027.', 'due', 'cbe'),
    ], { uses: ['pts'], more: [p('Interest is the budget\'s biggest item, at about EGP 2,420 bn.', 'الفوائد أكبر بنود الموازنة، عند نحو 2,420 مليار جنيه.', 'budSens')] }),
    sec(3, [
      p('The US main rate is **4.25%**, up from 3.75% a year earlier. The US 10-year rate is **4.93%**, up from 4.19%. The European Central Bank rate is **2.50%**, up from 2.00%.', 'الفائدة الأمريكية الرئيسية **4.25%** ارتفاعًا من 3.75% قبل عام. وعائد السندات الأمريكية لأجل 10 سنوات **4.93%** ارتفاعًا من 4.19%. وفائدة البنك المركزي الأوروبي **2.50%** ارتفاعًا من 2.00%.', 'fed', 'us10', 'ecb'),
      p('In Egypt, the central bank raised its deposit rate from 19% to 20% on 29 October 2026.', 'وفي مصر رفع البنك المركزي سعر الإيداع من 19% إلى 20% في 29 أكتوبر 2026.', 'cbe'),
    ], [
      p('Rates rose in all three markets we follow over the year: US main rate 3.75% to **4.25%**, US 10-year 4.19% to **4.93%**, euro area 2.00% to **2.50%**.', 'ارتفعت الفائدة في الأسواق الثلاثة التي نتابعها خلال العام: الأمريكية الرئيسية من 3.75% إلى **4.25%**، وسندات 10 سنوات من 4.19% إلى **4.93%**، ومنطقة اليورو من 2.00% إلى **2.50%**.', 'fed', 'us10', 'ecb'),
      p('Egypt\'s central bank followed the same direction in October, from 19% to 20%.', 'وسار البنك المركزي المصري في الاتجاه نفسه في أكتوبر، من 19% إلى 20%.', 'cbe'),
    ], { block: 'globalRates' }),
    sec(4, [
      p('The Arabic budget statement assumes average borrowing at about 18% in 2026/27, down from 22% the year before. It expected rates to fall.', 'يفترض البيان المالي للموازنة بالعربية متوسط اقتراض نحو 18% في 2026/27، انخفاضًا من 22% في العام السابق. أي أنه توقع انخفاض الفائدة.', 'budRate'),
      p('The same statement gives the official cost of being wrong: EGP 120 bn for 1 point.', 'ويذكر البيان نفسه التكلفة الرسمية لاختلاف ذلك: 120 مليار جنيه لكل 1 نقطة.', 'budSens'),
    ], [
      p('Earlier planning expected cheaper borrowing: 18% on average in 2026/27 against 22% a year before.', 'توقع التخطيط السابق اقتراضًا أرخص: 18% في المتوسط في 2026/27 مقابل 22% قبل عام.', 'budRate'),
      p('The Ministry\'s own rule says 1 point above that adds EGP 120 bn of interest.', 'وتقول قاعدة الوزارة نفسها إن 1 نقطة فوق ذلك تضيف 120 مليار جنيه فوائد.', 'budSens'),
    ]),
    sec(5, [
      p('The plan is **18%**. The latest 91-day bill rate we have is **24.03%** (May 2026) and the central bank rate is **20%**.', 'الافتراض **18%**. وأحدث سعر لأذون 91 يومًا لدينا **24.03%** (مايو 2026) وسعر البنك المركزي **20%**.', 'budRate', 'tbill', 'cbe'),
      p('These are measured differently: 18% is a yearly average for all bills and bonds, while 24.03% is one bill type in one month. The gap is a reason to look closer. We never multiply it by EGP 120 bn.', 'تُقاس هذه بطرق مختلفة: 18% متوسط سنوي لكل الأذون والسندات، و24.03% نوع واحد في شهر واحد. الفجوة سبب للتدقيق، ولا نضربها أبدًا في 120 مليار جنيه.', 'tbill', 'budRate', 'budSens'),
    ], [
      p('Three rates, three meanings: **18%** is the budget\'s yearly average, **20%** the central bank deposit rate, and **24.03%** one Treasury bill in May 2026.', 'ثلاثة أسعار بثلاثة معانٍ: **18%** متوسط الموازنة السنوي، و**20%** سعر الإيداع لدى المركزي، و**24.03%** لأحد أذون الخزانة في مايو 2026.', 'budRate', 'cbe', 'tbill'),
    ], { block: 'egyptRates' }),
    sec(6, [
      p('How it reaches Egypt: US rates rise, investors can earn more elsewhere, they ask Egypt for higher returns or leave, the pound weakens, and borrowing costs more.', 'كيف يصل الأثر إلى مصر: ترتفع الفائدة الأمريكية، فيجد المستثمرون عائدًا أعلى في الخارج، فيطلبون من مصر عائدًا أعلى أو يغادرون، فيضعف الجنيه وترتفع تكلفة الاقتراض.', 'gapUS'),
      f((i) => (i.pts ? [`On the official rule, ${pt(i.pts)[0]} above plan adds **${egp(rateCost(i.pts))[0]}** of interest a year.`, `وفق القاعدة الرسمية، زيادة ${pt(i.pts)[1]} فوق الخطة تضيف **${egp(rateCost(i.pts))[1]}** فوائد سنويًا.`] : ['On plan, there is no extra interest. Budgeted interest is EGP 2,419.8 bn, of which 2,204.1 is domestic.', 'وفق الخطة لا توجد فوائد إضافية. الفوائد المقدرة 2,419.8 مليار جنيه، منها 2,204.1 محلية.']), 'budSens'),
      f((i) => (i.usd ? [`Shown separately: a dollar EGP ${i.usd} above plan adds **${egp(usdCost(i.usd))[0]}** of interest on foreign debt.`, `ويُعرض منفصلًا: ارتفاع الدولار ${i.usd} جنيه فوق الخطة يضيف **${egp(usdCost(i.usd))[1]}** فوائد على الدين الخارجي.`] : ['A weaker pound is a separate cost: EGP 5 bn of interest on foreign debt for each EGP 1 on the dollar.', 'ضعف الجنيه تكلفة منفصلة: 5 مليارات جنيه فوائد على الدين الخارجي لكل 1 جنيه في سعر الدولار.']), 'budSens'),
    ], [
      f((i) => (i.pts ? [`Measured effect: **${egp(rateCost(i.pts))[0]}** more interest a year at ${pt(i.pts)[0]} above plan.`, `الأثر المقاس: **${egp(rateCost(i.pts))[1]}** فوائد إضافية سنويًا عند زيادة ${pt(i.pts)[1]} فوق الخطة.`] : ['Measured effect on plan: none. Budgeted interest is EGP 2,419.8 bn.', 'الأثر المقاس وفق الخطة: لا شيء. الفوائد المقدرة 2,419.8 مليار جنيه.']), 'budSens'),
      p('Unmeasured effect: how far US rates push up what investors ask of Egypt. We describe the path only.', 'الأثر غير المقاس: مقدار ما ترفعه الفائدة الأمريكية من العائد الذي يطلبه المستثمرون من مصر. نصف المسار فقط.', 'gapUS'),
    ], { uses: ['pts', 'usd'] }),
    sec(7, [
      p('Rates on plan, 1 point above and 2 points above, with and without a weaker pound. The two effects are shown in separate columns and never added.', 'الفائدة وفق الخطة، وأعلى بـ 1 نقطة، وأعلى بـ 2 نقطة، مع ضعف الجنيه وبدونه. ويظهر الأثران في عمودين منفصلين ولا يُجمعان.', 'budSens'),
    ], [
      p('The table tests 1 and 2 points above plan. Read across for the interest cost, then the separate cost of a weaker pound.', 'يختبر الجدول زيادة 1 و2 نقطة فوق الخطة. اقرأ تكلفة الفوائد أولًا، ثم التكلفة المنفصلة لضعف الجنيه.', 'budSens'),
    ], { uses: ['pts', 'usd'], block: 'rateScen', more: [p('The EGP 240 bn for 2 points is our doubling of the official EGP 120 bn. The deficit figures are official.', 'رقم 240 مليار جنيه لزيادة 2 نقطة هو مضاعفتنا للرقم الرسمي 120 مليار جنيه. أما أرقام العجز فرسمية.', 'budSens')] }),
    sec(8, [
      p('**Risks:** a large repayment year ($60.9 bn by June 2027), investors leaving quickly as in 2026, and an oil shock that keeps inflation and rates high.', '**المخاطر:** عام سداد كبير (60.9 مليار دولار حتى يونيو 2027)، وخروج سريع للمستثمرين كما في 2026، وصدمة نفط تُبقي التضخم والفائدة مرتفعين.', 'due', 'c2026'),
      p('**Opportunities:** reserves stood at $57.5 bn in October 2026, and investors came back in part after the 2026 shock.', '**الفرص:** بلغ الاحتياطي 57.5 مليار دولار في أكتوبر 2026، وعاد المستثمرون جزئيًا بعد صدمة 2026.', 'res', 'c2026'),
    ], [
      p('What could make it worse: repayments of $60.9 bn by June 2027 falling in the same months as investors leave.', 'ما قد يزيد الوضع سوءًا: تزامن سداد 60.9 مليار دولار حتى يونيو 2027 مع خروج المستثمرين.', 'due'),
      p('What helps: reserves of $57.5 bn in October 2026.', 'ما يساعد: احتياطي قدره 57.5 مليار دولار في أكتوبر 2026.', 'res'),
    ]),
    sec(9, [
      p('**Not measured:** how much a rise in US rates adds to Egypt\'s costs.', '**غير مقاس:** مقدار ما يضيفه ارتفاع الفائدة الأمريكية إلى تكاليف مصر.', 'gapUS'),
      p('**Missing:** the dates when domestic debt must be repaid, Treasury bill rates after May 2026, and the latest inflation rate. So costs are per year, not per month.', '**ناقص:** مواعيد سداد الدين المحلي، وأسعار أذون الخزانة بعد مايو 2026، وأحدث معدل تضخم. لذلك تُعرض التكاليف سنويًا وليس شهريًا.', 'gapDom', 'gapBill', 'gapInfl'),
    ], [
      p('Four gaps limit this report: the effect of US rates, domestic repayment dates, bill rates after May 2026, and current inflation.', 'أربع فجوات تحد من هذا التقرير: أثر الفائدة الأمريكية، ومواعيد سداد الدين المحلي، وأسعار الأذون بعد مايو 2026، والتضخم الحالي.', 'gapUS', 'gapDom', 'gapBill', 'gapInfl'),
    ]),
    sec(10, [
      p('Three options to compare, each with a gain and a risk. They can be combined. The official decides.', 'ثلاثة خيارات للمقارنة، لكل منها مكسب ومخاطرة، ويمكن الجمع بينها. والقرار للمسؤول.'),
      p('Whatever is chosen, two things are worth watching: the next central bank meeting, and the next large foreign repayment.', 'وأيًا كان الاختيار، هناك أمران يستحقان المتابعة: اجتماع البنك المركزي التالي، والسداد الخارجي الكبير التالي.', 'cbe', 'due'),
    ], [
      p('The options trade cost today against safety later. None is free, and the choice belongs to the Ministry.', 'توازن الخيارات بين تكلفة اليوم وأمان الغد. لا خيار بلا ثمن، والاختيار للوزارة.'),
    ], { block: 'debtOptions' }),
    SOURCES11,
  ],
};

/* ---------------- Use case 4: external debt ---------------- */
const suezT = (i: Inputs): B => egp(suezCost(i.suez) ?? 0);
const external: DocDef = {
  id: 'external', uc: ['Use case 4', 'حالة الاستخدام 4'], name: ['External debt sustainability', 'استدامة الدين الخارجي'], dash: '/dashboards/external',
  question: ['Is our foreign debt more or less risky than two years ago?', 'هل أصبح ديننا الخارجي أكثر أم أقل خطورة مما كان قبل عامين؟'],
  controls: ['suez'], defaults: { ...DEFAULT_INPUTS },
  sections: [
    sec(1, [p('**Egypt\'s external debt: smaller next to the economy, harder to pay**', '**الدين الخارجي لمصر: أصغر مقارنة بالاقتصاد وأصعب في السداد**')],
      [p('**Can Egypt keep paying what it owes abroad?**', '**هل تستطيع مصر الاستمرار في سداد ما عليها للخارج؟**')]),
    sec(2, [
      p('Debt next to the economy is **improving**: 44.2% of GDP in 2024/25, 37.2% forecast for 2026/27.', 'الدين مقارنة بالاقتصاد **يتحسن**: 44.2% من الناتج في 2024/25 و37.2% متوقعة في 2026/27.', 'ext'),
      p('Payments next to exports are **getting worse**: 53.6% in 2024/25, 72.1% forecast for 2026/27.', 'والمدفوعات مقارنة بالصادرات **تسوء**: 53.6% في 2024/25 و72.1% متوقعة في 2026/27.', 'ext'),
      p('Both are true. The pressure is in the payments, not the size.', 'الأمران صحيحان. الضغط في المدفوعات وليس في الحجم.', 'ext'),
    ], [
      p('The debt is getting lighter next to the economy (44.2% to 37.2% of GDP) but heavier next to exports (53.6% to 72.1%). The pressure is in the payments.', 'الدين يخف مقارنة بالاقتصاد (من 44.2% إلى 37.2% من الناتج) لكنه يثقل مقارنة بالصادرات (من 53.6% إلى 72.1%). الضغط في المدفوعات.', 'ext'),
    ]),
    sec(3, [
      p('In August 2026 the IMF cut its forecast of 2026/27 debt payments from **$63.4 bn to $59.2 bn**.', 'في أغسطس 2026 خفض صندوق النقد توقعه لمدفوعات الدين في 2026/27 من **63.4 مليار دولار إلى 59.2 مليار دولار**.', 'imfPay'),
      p('Central bank reserves were $57.5 bn in October 2026.', 'وبلغ احتياطي البنك المركزي 57.5 مليار دولار في أكتوبر 2026.', 'res'),
    ], [
      p('The newest change is a lower payment forecast: **$59.2 bn** for 2026/27, down from $63.4 bn in the previous IMF review.', 'أحدث تغيير هو توقع أقل للمدفوعات: **59.2 مليار دولار** في 2026/27، انخفاضًا من 63.4 مليار دولار في المراجعة السابقة للصندوق.', 'imfPay'),
    ]),
    sec(4, [
      p('The IMF judges all public debt, domestic and foreign, to be sustainable but not with high probability. That view is not about foreign debt alone.', 'يرى صندوق النقد أن الدين العام كله، المحلي والخارجي، مستدام ولكن ليس باحتمال مرتفع. ولا يخص هذا الرأي الدين الخارجي وحده.', 'imfSust'),
      p('The Ministry\'s Arabic budget statement puts interest on foreign debt at EGP 215.7 bn in 2026/27.', 'ويقدّر البيان المالي للوزارة بالعربية فوائد الدين الخارجي بـ 215.7 مليار جنيه في 2026/27.', 'budSens'),
    ], [
      p('The IMF (English) calls total public debt sustainable but not with high probability. The Ministry (Arabic) budgets EGP 215.7 bn of interest on foreign debt.', 'يصف صندوق النقد (بالإنجليزية) الدين العام كله بأنه مستدام ولكن ليس باحتمال مرتفع. وتقدّر الوزارة (بالعربية) فوائد الدين الخارجي بـ 215.7 مليار جنيه.', 'imfSust', 'budSens'),
    ]),
    sec(5, [
      p('The IMF\'s previous and latest views of 2026/27 payments, side by side.', 'رؤية صندوق النقد السابقة والأحدث لمدفوعات 2026/27، جنبًا إلى جنب.', 'imfPay'),
      p('The World Bank counts $60.9 bn falling due and the IMF $59.2 bn of payments. They are counted differently, so we never put them in one chart.', 'يحسب البنك الدولي 60.9 مليار دولار مستحقة ويحسب الصندوق 59.2 مليار دولار مدفوعات. الحسابان مختلفان، فلا نضعهما في رسم واحد.', 'due', 'imfPay'),
    ], [
      p('The IMF lowered its estimate between reviews. The World Bank\'s $60.9 bn is a different count from the IMF\'s $59.2 bn and should not be compared directly.', 'خفض الصندوق تقديره بين المراجعتين. ورقم البنك الدولي 60.9 مليار دولار حساب مختلف عن رقم الصندوق 59.2 مليار دولار ولا يقارن به مباشرة.', 'due', 'imfPay'),
    ], { block: 'imfViews' }),
    sec(6, [
      p('Foreign debt is paid in foreign currency, earned from exports, tourism, the Suez Canal and money sent home. The four measures show where the strain is.', 'يُسدد الدين الخارجي بالعملة الأجنبية، من الصادرات والسياحة وقناة السويس وتحويلات المصريين. وتوضح المؤشرات الأربعة موضع الضغط.', 'ext'),
      p('Suez receipts fell from $8.8 bn (2022/23) to $3.6 bn (2024/25), which leaves less to pay with.', 'انخفضت إيرادات السويس من 8.8 مليار دولار (2022/23) إلى 3.6 مليار دولار (2024/25)، فأصبح المتاح للسداد أقل.', 'suezRec'),
    ], [
      p('Repaying needs foreign currency. One source, the Suez Canal, fell from $8.8 bn (2022/23) to $3.6 bn (2024/25).', 'السداد يحتاج عملة أجنبية. وأحد مصادرها، قناة السويس، انخفض من 8.8 مليار دولار (2022/23) إلى 3.6 مليار دولار (2024/25).', 'suezRec', 'ext'),
    ], { block: 'measures' }),
    sec(7, [
      f((i) => (i.suez ? [`If Suez fees fall by **${i.suez}%**, Treasury income drops by **${suezT(i)[0]}** a year, on the official rule.`, `إذا انخفضت رسوم السويس **${i.suez}%**، تنخفض إيرادات الخزانة **${suezT(i)[1]}** سنويًا وفق القاعدة الرسمية.`] : ['Suez fees down 10%, 15% or 20% would cost the Treasury EGP 17, 25 or 34 bn a year, on the official rule.', 'انخفاض رسوم السويس 10% أو 15% أو 20% يكلف الخزانة 17 أو 25 أو 34 مليار جنيه سنويًا وفق القاعدة الرسمية.']), 'suezRule'),
      p('This shows a shock through one measure. It is not a full forecast of the debt.', 'هذا يعرض الصدمة من خلال مؤشر واحد، وليس توقعًا كاملًا للدين.', 'suezRule'),
    ], [
      f((i) => (i.suez ? [`A ${i.suez}% fall in Suez fees means **${suezT(i)[0]}** less income a year.`, `انخفاض رسوم السويس ${i.suez}% يعني نقص الإيراد **${suezT(i)[1]}** سنويًا.`] : ['We can test lower Suez fees: 10%, 15% and 20% mean EGP 17, 25 and 34 bn less income.', 'يمكننا اختبار انخفاض رسوم السويس: 10% و15% و20% تعني نقص الإيراد 17 و25 و34 مليار جنيه.']), 'suezRule'),
    ], { uses: ['suez'], block: 'suezScen' }),
    sec(8, [
      p('**Risks:** a shock to exports, tourism or Suez makes the 72.1% heavier. About $60.9 bn falls due from July 2026 to June 2027.', '**المخاطر:** أي صدمة للصادرات أو السياحة أو السويس تجعل نسبة 72.1% أثقل. ويستحق نحو 60.9 مليار دولار من يوليو 2026 إلى يونيو 2027.', 'ext', 'due'),
      p('**Opportunities:** part of the $60.9 bn is short-term debt that is often renewed, so not all of it is cash leaving.', '**الفرص:** جزء من الـ 60.9 مليار دولار دين قصير الأجل يُجدَّد غالبًا، فليس كله أموالًا تخرج.', 'due'),
    ], [
      p('The main risk is lower foreign currency income in a year when $60.9 bn falls due. Part of that is usually renewed.', 'الخطر الرئيسي هو انخفاض دخل العملة الأجنبية في عام يستحق فيه 60.9 مليار دولار. وجزء من ذلك يُجدَّد عادة.', 'due'),
    ], { block: 'due' }),
    sec(9, [
      p('This report explains the measures. It does not replace a full IMF debt analysis, and it has no complete model of shocks.', 'يشرح هذا التقرير المؤشرات، ولا يحل محل تحليل الصندوق الكامل للدين، وليس فيه نموذج كامل للصدمات.', 'ext'),
      p('We do not know how much of the $60.9 bn will be renewed.', 'ولا نعرف كم سيُجدَّد من الـ 60.9 مليار دولار.', 'due'),
    ], [
      p('Two limits: no complete model of shocks, and no figure for how much of the $60.9 bn will be renewed.', 'حدّان: لا نموذج كامل للصدمات، ولا رقم لما سيُجدَّد من الـ 60.9 مليار دولار.', 'due'),
    ]),
    sec(10, [
      p('The same three debt options apply here. Because the strain is in yearly payments, spreading repayments speaks most directly to it.', 'تنطبق هنا خيارات الدين الثلاثة نفسها. ولأن الضغط في المدفوعات السنوية، فتوزيع السداد هو الأقرب إلى معالجته.', 'ext'),
      p('The official decides, with the gains and risks of each in view.', 'والقرار للمسؤول، مع عرض مكاسب كل خيار ومخاطره.'),
    ], [
      p('The problem is the size of yearly payments, so options that spread them deserve the first look. The decision stays with the official.', 'المشكلة في حجم المدفوعات السنوية، لذا تستحق الخيارات التي توزعها النظر أولًا. والقرار للمسؤول.', 'ext'),
    ], { block: 'debtOptions' }),
    SOURCES11,
  ],
};

/* ---------------- Use case 5: the 7-part crisis brief ---------------- */
const on = (i: Inputs) => [i.oil > 75 && 'oil', i.usd > 0 && 'usd', i.pts > 0 && 'pts', i.suez > 0 && 'suez', i.act > 0 && 'act'].filter(Boolean) as string[];
const shocks = (i: Inputs): B => {
  const en: string[] = []; const ar: string[] = [];
  if (i.oil > 75) { en.push(`oil at $${i.oil}`); ar.push(`النفط عند $${i.oil}`); }
  if (i.usd) { en.push(`the dollar EGP ${i.usd} above plan`); ar.push(`الدولار أعلى من الخطة بـ ${i.usd} جنيه`); }
  if (i.pts) { en.push(`domestic rates ${i.pts} ${i.pts > 1 ? 'points' : 'point'} above plan`); ar.push(`الفائدة المحلية أعلى من الخطة بـ ${i.pts} نقطة`); }
  if (i.suez) { en.push(`Suez fees down ${i.suez}%`); ar.push(`رسوم السويس أقل بـ ${i.suez}%`); }
  if (i.act) { en.push(`economic activity down ${i.act}%`); ar.push(`النشاط الاقتصادي أقل بـ ${i.act}%`); }
  return en.length ? [en.join(', '), ar.join('، ')] : ['no shock selected', 'لم تُختر أي صدمة'];
};
/** Effects in EGP bn, largest first. Shown separately, never summed. */
export function effects(i: Inputs): { id: string; n: B; v: B; mid: number; kind: 'off' | 'calc'; s: string; rule: B }[] {
  const m = i.months; const full = m === 12; const list: ReturnType<typeof effects> = [];
  const o = oilCost(i.oil, m);
  const mo: B = full ? ['', ''] : [` × ${m}/12`, ` × ${m}/12`];
  if (o) list.push({ id: 'oil', n: ['Oil cost to the budget', 'تكلفة النفط على الموازنة'], v: egpRange(o), mid: (o[0] + o[1]) / 2, kind: 'calc', s: 'oilRange', rule: [`($${i.oil} − $75) × EGP 2.5–4 bn${mo[0]}`, `($${i.oil} − $75) × 2.5 إلى 4 مليار جنيه${mo[1]}`] });
  if (i.pts) list.push({ id: 'pts', n: ['More interest on domestic debt', 'فوائد إضافية على الدين المحلي'], v: egp(rateCost(i.pts, m)), mid: rateCost(i.pts, m), kind: i.pts === 1 && full ? 'off' : 'calc', s: 'budSens', rule: [`${i.pts} × EGP 120 bn${mo[0]}`, `${i.pts} × 120 مليار جنيه${mo[1]}`] });
  const sz = suezCost(i.suez, m);
  if (sz) list.push({ id: 'suez', n: ['Less Suez income', 'انخفاض دخل السويس'], v: egp(sz), mid: sz, kind: full ? 'off' : 'calc', s: 'suezRule', rule: [`Official table: −${i.suez}% = EGP ${suezCost(i.suez)} bn${mo[0]}`, `الجدول الرسمي: −${i.suez}% = ${suezCost(i.suez)} مليار جنيه${mo[1]}`] });
  if (i.usd) list.push({ id: 'usd', n: ['More interest on foreign debt', 'فوائد إضافية على الدين الخارجي'], v: egp(usdCost(i.usd, m)), mid: usdCost(i.usd, m), kind: i.usd === 1 && full ? 'off' : 'calc', s: 'budSens', rule: [`${i.usd} × EGP 5 bn${mo[0]}`, `${i.usd} × 5 مليارات جنيه${mo[1]}`] });
  return list.sort((a, b) => b.mid - a.mid);
}
const worst = (i: Inputs): B => { const e = effects(i); return e.length ? [e.map((x) => x.n[0].toLowerCase()).join(', then ').replace('suez', 'Suez'), e.map((x) => x.n[1]).join('، ثم ')] : ['nothing yet', 'لا شيء بعد']; };
const c = (n: number, title: B, base: Para[], alt: Para[], extra: Partial<SectionDef> = {}): SectionDef => ({ n, title, base, alt, ...extra });
const ALL: (keyof Inputs)[] = ['oil', 'months', 'usd', 'pts', 'suez', 'act'];
const crisis: DocDef = {
  id: 'crisis', uc: ['Use case 5', 'حالة الاستخدام 5'], name: ['Crisis brief', 'موجز الأزمة'], dash: '/crisis',
  question: ['The war has spread and Suez traffic has dropped. What do we do first?', 'اتسعت الحرب وانخفضت حركة السويس. ماذا نفعل أولًا؟'],
  controls: ALL, defaults: { oil: 120, usd: 3, pts: 0, suez: 20, act: 0, months: 12 },
  sections: [
    c(1, ['What is happening', 'ما الذي يحدث'], [
      f((i) => [`This brief assumes ${shocks(i)[0]}, for ${monthsText(i)[0]}.`, `يفترض هذا الموجز: ${shocks(i)[1]}، لمدة ${monthsText(i)[1]}.`], 'geo'),
      p('A crisis is several shocks at once. The 2026/27 budget statement lists geopolitical risk first, and names the war in Iran.', 'الأزمة عدة صدمات معًا. ويضع البيان المالي 2026/27 المخاطر الجيوسياسية أولًا ويذكر الحرب في إيران.', 'geo'),
      p('Mirsad does not predict wars. It helps the Ministry respond faster.', 'مرصاد لا يتنبأ بالحروب، بل يساعد الوزارة على الاستجابة أسرع.'),
    ], [f((i) => [`The situation described: ${shocks(i)[0]}, lasting ${monthsText(i)[0]}. We do not predict how it will develop.`, `الوضع الموصوف: ${shocks(i)[1]}، لمدة ${monthsText(i)[1]}. ولا نتنبأ بتطوره.`], 'geo')], { uses: ALL }),
    c(2, ['What is affected, worst first', 'ما الذي يتأثر، الأسوأ أولًا'], [
      f((i) => [`In order of size: ${worst(i)[0]}.`, `حسب الحجم: ${worst(i)[1]}.`], 'oilRange', 'budSens', 'suezRule'),
    ], [f((i) => [`Largest effect first: ${worst(i)[0]}.`, `الأثر الأكبر أولًا: ${worst(i)[1]}.`], 'oilRange', 'budSens', 'suezRule')], { uses: ALL }),
    c(3, ['Size of each effect', 'حجم كل أثر'], [
      p('Each effect is shown on its own, before any response. They overlap, so they must not be added up.', 'يُعرض كل أثر وحده، قبل أي استجابة. وهي متداخلة، لذا لا يجوز جمعها.', 'oilRange', 'budSens', 'suezRule'),
    ], [p('Separate effects, not a total: a weaker pound also makes oil dearer, so a sum would count some costs twice.', 'آثار منفصلة وليست إجماليًا: ضعف الجنيه يرفع تكلفة النفط أيضًا، فالجمع يحسب بعض التكاليف مرتين.', 'oilRange', 'budSens', 'suezRule')], { uses: ALL, block: 'effects' }),
    c(4, ['Last time, and what is different now', 'المرة السابقة، وما المختلف الآن'], [
      p('In 2022 the central bank spent reserves to hold the pound. In 2026 it let the pound move, and reserves held up.', 'في 2022 أنفق البنك المركزي من الاحتياطي للحفاظ على الجنيه. وفي 2026 تركه يتحرك فصمد الاحتياطي.', 'c2022', 'c2026', 'c2026imf'),
      p('The two crises were different, so this alone does not prove one response was better.', 'كانت الأزمتان مختلفتين، لذا لا يثبت هذا وحده أن إحدى الاستجابتين أفضل.', 'c2022', 'c2026'),
    ], [p('Two past cases, 2022 and 2026, show two different responses to pressure on the pound. They are evidence, not proof.', 'حالتان سابقتان، 2022 و2026، تعرضان استجابتين مختلفتين للضغط على الجنيه. وهما دليل وليستا برهانًا.', 'c2022', 'c2026')], { block: 'past' }),
    c(5, ['What to do first, next and later', 'ماذا نفعل أولًا وتاليًا ولاحقًا'], [
      p('Ranked by what can start now. Each was used in Egypt before. These are options; the official decides.', 'مرتبة حسب ما يمكن بدؤه الآن. واستُخدم كل منها في مصر من قبل. وهي خيارات والقرار للمسؤول.', 'decisions', 'c2026', 'fuel'),
    ], [p('What can begin today comes first, what needs a decision comes next, and what takes months comes last. The official decides.', 'ما يمكن بدؤه اليوم أولًا، ثم ما يحتاج قرارًا، ثم ما يستغرق شهورًا. والقرار للمسؤول.', 'decisions', 'c2026', 'fuel')], { block: 'steps' }),
    c(6, ['What to watch', 'ماذا نراقب'], [
      p('Foreign holdings of government debt: in 2026 they fell from $39.1 bn to $22.2 bn in under two months.', 'حيازات الأجانب من الدين الحكومي: انخفضت في 2026 من 39.1 مليار دولار إلى 22.2 مليار دولار في أقل من شهرين.', 'c2026'),
      p('The oil average against $90 and $105, our proposed limits for High and Severe. Central bank reserves, $57.5 bn in October 2026. Suez receipts, $3.6 bn in 2024/25.', 'متوسط النفط مقابل $90 و$105، وهما حدّانا المقترحان للمرتفع والحرج. واحتياطي البنك المركزي، 57.5 مليار دولار في أكتوبر 2026. وإيرادات السويس، 3.6 مليار دولار في 2024/25.', 'oilAvg', 'res', 'suezRec'),
    ], [p('Watch four things: foreign holdings ($39.1 bn to $22.2 bn in 2026), the oil average against $90 and $105, reserves ($57.5 bn in October 2026), and Suez receipts ($3.6 bn in 2024/25).', 'راقب أربعة أشياء: حيازات الأجانب (من 39.1 مليار دولار إلى 22.2 مليار دولار في 2026)، ومتوسط النفط مقابل $90 و$105، والاحتياطي (57.5 مليار دولار في أكتوبر 2026)، وإيرادات السويس (3.6 مليار دولار في 2024/25).', 'c2026', 'oilAvg', 'res', 'suezRec')]),
    c(7, ['Sources and gaps', 'المصادر والفجوات'], [
      p('Live news is not connected, and only two past crises are well documented in our data.', 'الأخبار المباشرة غير متصلة، وليس لدينا سوى أزمتين سابقتين موثقتين جيدًا.', 'gapNews'),
      p('There is no current official cost for oil, so that line is our own range.', 'ولا توجد تكلفة رسمية حالية للنفط، لذا فهذا السطر نطاقنا الخاص.', 'gapOil'),
    ], [p('Known gaps: live news, a current official cost for oil, and more than two well-documented crises.', 'الفجوات المعروفة: الأخبار المباشرة، وتكلفة رسمية حالية للنفط، وأكثر من أزمتين موثقتين.', 'gapNews', 'gapOil')], { block: 'sources' }),
  ],
};
export const effectCount = (i: Inputs) => on(i).length;
export const taxAfter = (i: Inputs) => (i.act ? ACTIVITY[String(i.act)] : null);

export const DOCS: Record<string, DocDef> = { debt, oil, external, crisis };
export const REPORT_IDS = ['debt', 'oil', 'external'] as const;
