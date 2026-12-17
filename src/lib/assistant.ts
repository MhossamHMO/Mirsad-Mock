// Matches a question, in Arabic or English, to a scripted answer. Deterministic, no AI.
// 1. normalise both languages to one form  2. find concepts (one concept, two languages)
// 3. score every answer  4. fall back honestly when nothing fits.
import { ANSWERS, PAGE_QUESTIONS, type APara, type Answer, type Ctx, type PageId, type Topic } from '../data/answers';
import { GLOSSARY, src } from '../data/sources';
import type { B, Inputs, Lang } from '../data/types';
import { isArabic, normalise } from './text';

/** One concept, its words in both languages. "=" means whole word only. */
const WORDS: Record<string, string> = {
  oil: 'oil|brent|barrel|crude|petroleum|نفط|برنت|برميل|بترول|خام',
  fuel: 'fuel|petrol|gasoline|diesel|pump price|وقود|بنزين|سولار',
  price: 'price|سعر|اسعار', cost: 'cost|expens|much would|تكلف|يكلف|كلفه|ثمن',
  rate: 'interest|rates|=rate|yield|فائده|الفوائد|فوايد|عائد|عوائد', interest: 'interest|فوائد|فوايد|الفائده',
  debt: 'debt|borrow|loan|دين|ديون|اقتراض|قروض', borrow: 'borrow|lend|اقتراض|نقترض',
  external: 'external debt|foreign debt|debt abroad|owe abroad|external|abroad|دين خارجي|الدين الخارجي|ديننا الخارجي|ديون خارجيه|الخارجي|للخارج',
  extdef: 'external deficit|current account|العجز الخارجي|الحساب الجاري|عجز خارجي',
  budget: 'budget|deficit|موازنه|الموازنه|عجز', point: 'point|=pp|percent higher|نقطه|نقطتين|نقاط',
  tbill: 't-bill|tbill|treasury bill|bill rate|=bill|24.03|اذون|الاذون|اذن خزانه', cbe: 'central bank|=cbe|deposit rate|البنك المركزي|سعر المركزي|المركزي',
  us: '=us|=u.s|america|=fed|federal reserve|امريك|الفيدرالي', global: 'global|world|international rates|عالمي|العالم',
  due: '=due|falls due|fall due|repay|maturit|مستحق|يستحق|استحقاق|سداد', reserves: 'reserve|احتياطي|الاحتياطي',
  inflation: 'inflation|cpi|تضخم', fx: 'dollar rate|exchange rate|=dollar|=pound|currency|devalu|دولار|جنيه يضعف|الجنيه|سعر الصرف', weak: 'weak|fall|drop|devalu|ضعف|يضعف|تراجع|انخف',
  imf: '=imf|monetary fund|صندوق النقد|الصندوق', forecast: 'forecast|expect|projection|توقع', import: 'import|واردات|استيراد|نستورد', view: 'view|opinion|review|رويه|راي|مراجعه',
  suez: 'suez|canal|red sea|سويس|القناه|البحر الاحمر', crisis: 'crisis|crises|=war|=wars|conflict|shock|ازمه|ازمات|حرب|صدمه',
  investors: 'investor|hot money|pull out|outflow|capital flight|foreign holdings|مستثمر|حيازات|الاموال الساخنه',
  y2022: '2022|ukraine|last time|previous crisis|اوكرانيا|المره السابقه|المره الماضيه', activity: 'econom.{0,12}slow|slowdown|recession|growth|tax revenue|economic activity|تباط|ركود|نمو|النشاط الاقتصادي|ضرائب|الضريبيه',
  subsidy: 'subsid|دعم', hedge: 'hedg|price protection|تحوط', scenario: 'scenario|stress|bad case|سيناريو', bad: '=bad|worst|سيي|اسوا',
  alert: 'alert|warning|notification|تنبيه|انذار|تحذير', level: 'level|=high|severe|threshold|limits|red line|مستوي|مستويات|مرتفع|حرج|حدود', sign: '=sign|signs|signal|اشاره|اشارات',
  report: 'report|brief|memo|half a page|document for|تقرير|تقارير|موجز|مذكره', create: 'create|write|draft|prepare|generate|make me|اكتب|انشي|انشاء|اعد لي|جهز', minister: 'minister|parliament|للوزير|البرلمان',
  section: 'section|eleven|=11|اقسام|قسم', edit: 'edit|change a section|redo|regenerat|lock|rephrase|shorten|تحرير|تعديل|قفل|اعاده صياغه|اختصار', export: 'export|download|=pdf|=word|print|تصدير|تحميل|طباعه',
  source: 'source|evidence|reference|citation|come from|where did|مصدر|مصادر|دليل|ادله|مرجع', label: 'label|official mean|expert report mean|تصنيف|علامات', trust: 'trust|reliab|accurate|confiden|believe|ثقه|موثوق|دقه|دقيق',
  doc: 'document|file|وثيقه|وثائق|ملف', language: 'language|bilingual|arabic|english|translat|لغه|لغتين|اللغات|عربي|انجليزي|ترجم',
  same: 'same|match|identical|consisten|يتطابق|تطابق|نفس|متطابق', check: 'check|verify|فحص|تحقق', gap: '=gap|gaps|missing|don.?t you know|do not know|you lack|limitation|not available|فجو|ينقص|ناقص|لا تعرف|غير متاح',
  live: '=live|real time|real-time|update automatically|up to date|=news|مباشر|اخبار|الاخبار|تلقائي', invent: 'invent|make up|made up|hallucinat|calculate by ai|تخترع|يخترع|يختلق|تاليف', ai: '=ai|artificial|chatbot|ذكاء اصطناعي|الذكاء الاصطناعي',
  disagree: 'disagree|conflict between|contradict|تعارض|اختلاف', sustain: 'sustainab|can .{0,20}keep paying|afford the debt|مستدام|استدام|قادره علي السداد',
  risk: 'risk|danger|dangerous|خطر|خطوره|مخاطر', better: 'better|worse|improv|افضل|اسوا|يتحسن|تحسن', safe: '=safe|امن', compare: 'compar|differen|versus|=vs|قارن|مقارنه|الفرق|فرق|يختلف',
  why: '=why|reason|what caused|because|لماذا|ليه|سبب', how: '=how|كيف|ازاي', what: '=what|which|=ما|ماذا|ايه|ما هي|ما هو', when: '=when|متي|امتي', howmuch: 'how much|how bad|how many|how large|how big|=size|=كم|حجم|مقدار|يبلغ',
  whatif: 'what if|=if|suppose|goes to|rises to|falls to|reach|stays|hits|what happens|ماذا لو|=لو|اذا|وصل|ارتفع الي|انخفض الي|ماذا يحدث', effect: 'effect|affect|impact|mean for|hurt|اثر|يوثر|تاثير|تعني|يعني',
  decide: 'should we|should i|what do we do|what can we do|=do about|recommend|advice|advise|decide|respond|react|ماذا نفعل|هل نرفع|ننصح|توصي|توصيات|نتصرف|نستجيب|ماذا يمكن', options: 'option|alternative|choice|solution|خيار|خيارات|بدائل|بديل|حلول', first: '=first|priority|اولا|البدايه', raise: 'raise|increase the price|نرفع|رفع اسعار', absorb: 'absorb|subsidise more|hold prices|نتحمل|تحمل التكلفه',
  calc: 'calculat|formula|=rule|comput|worked out|حسب|حساب|معادله|قاعده', rule: '=rule|rules|قاعده|قواعد', total: 'add up|add the|add them|=total|=sum|combined|together cost|تجمع|اجمالي|مجموع', change: 'change|moved|went up|go up|different now|تغير|ارتفع|زاد',
  link: 'link|connect|chain|علاقه|سلسله|يربط', most: 'most|biggest|largest|اكثر|اكبر|اهم', egypt: 'egypt|=us here|مصر',
  today: 'today|=now|right now|اليوم|=الان|حاليا', attention: 'attention|urgent|important|focus|انتباه|عاجل|اهم', summary: 'summar|overview|brief me|ملخص|لخص',
  page: 'this page|this screen|this dashboard|=here|am i looking|this chart|explain this|what does .{0,30}(show|page|mode)|on the .{0,12}page|هذه الصفحه|هذه الشاشه|هذه اللوحه|=هنا|تعرض|يعرض|اشرح هذا|في صفحه',
  help: 'what can i ask|what can you|can you help|help me|=help|who do you|ماذا يمكنني ان اسال|ماذا يمكنك|ساعدني|مساعده|ماذا تستطيع', mirsad: 'mirsad|who are you|what are you|about this (app|system)|مرصاد|من انت',
  predict: 'predict|will there be|will oil|will the war|will rates|going to happen|future|foresee|تنبا|التنبو|هل سيرتفع|هل ستقع|المستقبل|ماذا سيحدث|بما سيحدث',
  thanks: 'thank|=thx|شكرا|متشكر', hello: '=hello|=hi|=hey|good morning|good evening|مرحبا|السلام عليكم|اهلا|صباح الخير|مساء الخير', define: 'what is |what are |what does .* mean|define|meaning of|ما هو|ما هي|ما معني|=معني|تعريف',
};
const COMPILED = Object.entries(WORDS).map(([id, w]) => ({
  id,
  res: w.split('|').reduce<string[]>((acc, part) => { // keep "(a|b)" groups together
    const last = acc[acc.length - 1];
    if (last !== undefined && (last.split('(').length > last.split(')').length)) acc[acc.length - 1] = `${last}|${part}`; else acc.push(part);
    return acc;
  }, []).map((raw) => {
    const whole = raw.startsWith('='); const t = whole ? raw.slice(1) : raw;
    if (isArabic(t)) { const n = /\s$/.test(t) ? `${normalise(t)} ` : normalise(t); return new RegExp(whole ? `(^| )${n}( |$)` : n); }
    return new RegExp(`(^|[^a-z0-9])${t}${whole ? '([^a-z0-9]|$)' : ''}`);
  }),
}));
export const concepts = (q: string) => { const n = ` ${normalise(q)} `; return new Set(COMPILED.filter((c) => c.res.some((r) => r.test(n))).map((c) => c.id)); };

const num = (m: RegExpMatchArray | null) => { const v = m?.slice(1).find((g) => g !== undefined); return v === undefined ? undefined : +v; };
/** Read the user's own numbers: oil price, months, points, pounds on the dollar, percent. */
export function readNumbers(q: string): Pick<Ctx, 'price' | 'months' | 'pts' | 'egpUp' | 'pct'> {
  const n = normalise(q);
  const price = num(n.match(/\$ ?(\d{2,3}(?:\.\d+)?)(?! ?(?:bn|billion|مليار))|(\d{2,3}(?:\.\d+)?) ?(?:\$|dollars?|usd|دولار)(?! ?(?:bn|billion|مليار))/))
    ?? num(n.match(/(?:oil|brent|barrel|نفط|برنت|البترول)[^0-9]{0,24}(\d{2,3}(?:\.\d+)?)(?! ?(?:%|month|شهر|اشهر))(?!\d)/));
  const months = num(n.match(/(\d{1,2}) ?(?:-)?(?:months?|شهور|اشهر|شهر|شهرا)/));
  const pts = /نقطتين/.test(n) || /two (?:percentage )?points/.test(n) ? 2 : num(n.match(/(\d(?:\.\d+)?) ?(?:percentage )?(?:points?|pp|نقطه|نقاط)/)) ?? (/(?:one|a|an extra) point|نقطه واحده/.test(n) ? 1 : undefined);
  const egpUp = num(n.match(/(?:egp|le) ?(\d{1,2})(?!\d| ?bn)|(\d{1,2}) ?(?:pounds?|egp|جنيهات|جنيه)(?! ?bn)/));
  const pct = num(n.match(/(\d{1,2}) ?(?:%|percent|في الميه|بالميه)/));
  return { price: price && price >= 20 && price <= 300 ? price : undefined, months: months && months <= 12 ? months : undefined, pts, egpUp: egpUp && egpUp <= 20 ? egpUp : undefined, pct };
}

const PAGE_TOPIC: Partial<Record<PageId, Topic>> = { oil: 'oil', debt: 'debt', external: 'external', crisis: 'crisis', alerts: 'alerts', reports: 'reports', trust: 'trust' };
const FOLLOW: Partial<Record<Topic, Record<string, string>>> = {
  oil: { why: 'oilWhy', how: 'oilRule', calc: 'oilRule', decide: 'oilOptions', options: 'oilOptions', cost: 'oilWhatIf', whatif: 'oilWhatIf', level: 'oilWhy' },
  debt: { why: 'debtWhy', how: 'usEffect', calc: 'rateWhatIf', decide: 'debtOptions', options: 'debtOptions', cost: 'rateWhatIf', whatif: 'rateWhatIf', level: 'debtWhy' },
  external: { why: 'extRisk', how: 'extRisk', decide: 'debtOptions', options: 'debtOptions', whatif: 'suezDrop', cost: 'extMeasures', level: 'extRisk', risk: 'extRisk' },
  crisis: { why: 'p-crisis', how: 'p-crisis', decide: 'crisisFirst', options: 'crisisFirst', cost: 'crisisSize', risk: 'crisisSize', howmuch: 'crisisSize', compare: 'vs2022' },
  alerts: { why: 'alertsNow', how: 'p-alerts', level: 'oilLevels', decide: 'alertsNow' },
  reports: { how: 'p-reports', why: 'p-reports', decide: 'makeReport' },
  trust: { why: 'labels', how: 'bilingual' },
};
const SUBJECT = ['oil', 'fuel', 'rate', 'debt', 'external', 'extdef', 'tbill', 'cbe', 'us', 'global', 'due', 'reserves', 'inflation', 'fx', 'imf', 'import', 'suez', 'crisis', 'investors', 'y2022', 'activity', 'subsidy', 'hedge', 'alert', 'report', 'section', 'export', 'source', 'label', 'trust', 'language', 'gap', 'live', 'invent', 'sustain', 'predict', 'interest', 'budget', 'point', 'absorb'];

export const byId = (id: string) => ANSWERS.find((a) => a.id === id)!;

function score(a: Answer, have: Set<string>, page: PageId): number {
  if (!a.need.every((g) => g.split('|').some((c) => have.has(c)))) return 0;
  const hit = a.need.flatMap((g) => g.split('|')).filter((c) => have.has(c)).length;
  return a.need.length * 3 + hit + (a.bonus?.filter((c) => have.has(c)).length ?? 0) * 1.2 + (PAGE_TOPIC[page] === a.topic ? 1.1 : 0) + (a.w ?? 0);
}

export interface Reply { id: string | null; paras: APara[]; go: { label: B; to: string }[]; next: string[]; lang: Lang; topic?: Topic }
export const askedIn = (q: string): Lang => (isArabic(q) ? 'ar' : 'en');

export function answer(q: string, page: PageId, now: Inputs, opts: { id?: string; lang?: Lang; last?: Topic } = {}): Reply {
  const lang = opts.lang ?? askedIn(q);
  const have = concepts(q);
  const ctx: Ctx = { page, now, ...readNumbers(q), fx: have.has('fx') };
  const build = (a: Answer): Reply => ({ id: a.id, paras: a.a(ctx), go: a.go ?? [], next: a.next ?? [], lang, topic: a.topic });
  if (opts.id) return build(byId(opts.id));

  // On a topic page, "why did the warning go up?" is about that page's warning.
  const subjects = SUBJECT.filter((s) => have.has(s));
  const pageWhy = PAGE_TOPIC[page] && FOLLOW[PAGE_TOPIC[page]!]?.why;
  if (pageWhy && have.has('why') && subjects.length === 1 && subjects[0] === 'alert') return build(byId(pageWhy));
  const hasSubject = subjects.length > 0;
  // "Explain this page", or "why?" and "what should we do?" with no subject: use the page, then the last topic.
  if (!hasSubject) {
    if (have.has('page')) { const p = ANSWERS.find((a) => a.id === `p-${page === 'ask' ? 'home' : page}`); if (p) return build(p); }
    const t = (opts.last && opts.last !== 'general' ? opts.last : undefined) ?? PAGE_TOPIC[page];
    const f = t && FOLLOW[t]; const k = f && Object.keys(f).find((c) => have.has(c));
    if (f && k && !have.has('help') && !have.has('mirsad')) return build(byId(f[k]));
  }
  // "What is a Treasury bill?" comes from the bilingual glossary.
  const n = ` ${normalise(q)} `;
  if (have.has('define') && !have.has('today') && !have.has('whatif')) {
    const g = GLOSSARY.find((t) => [t.en.replace(/ \(.*/, ''), t.ar, ...t.also].some((w) => new RegExp(`(what is|what are|what does|define|meaning of|ما هو|ما هي|ما معني|معني|تعريف) (a |an |the |ال)?${normalise(w).replace(/[.$+]/g, '\\$&')}s?( mean)? *$`).test(n.trim().replace(/[?؟]/g, ''))));
    if (g) return { id: `g-${g.id}`, lang, topic: 'trust', go: [{ label: ['See the glossary', 'عرض المسرد'], to: '/trust/languages' }], next: PAGE_QUESTIONS[page].slice(0, 2),
      paras: [{ b: [`**${g.en}** (${g.ar}): ${g.plain[0]}.`, `**${g.ar}** (${g.en}): ${g.plain[1]}.`] }, { b: ['Mirsad treats the two names as one term, so it finds documents that use either.', 'يعامل مرصاد الاسمين كمصطلح واحد، فيجد الوثائق التي تستخدم أيًا منهما.'] }] };
  }
  let best: Answer | undefined; let top = 0;
  for (const a of ANSWERS) { const s = score(a, have, page); if (s > top) { top = s; best = a; } }
  if (ctx.price && have.has('oil') && (!best || ['oilWhy', 'oilDebt', 'p-oil', 'oilNow', 'oilRule', 'fuelPrices', 'usdWhatIf'].includes(best.id)) && !have.has('imf')) best = byId('oilWhatIf');
  if (best) return build(best);

  // One clear subject but no exact match: give that subject's main answer instead of nothing.
  const main: [string, string][] = [['external', 'extRisk'], ['suez', 'suezDrop'], ['investors', 'investors'], ['oil', 'oilWhy'], ['fuel', 'fuelPrices'], ['tbill', 'tbillGap'], ['cbe', 'cbeRate'], ['rate', 'rateWhatIf'], ['debt', 'debtWhy'], ['crisis', 'p-crisis'], ['y2022', 'vs2022'], ['fx', 'usdWhatIf'], ['report', 'makeReport'], ['source', 'labels'], ['imf', 'imfCompare']];
  const m = main.find(([c]) => have.has(c));
  if (m) return build(byId(m[1]));
  return {
    id: null, lang, go: [], next: PAGE_QUESTIONS[page],
    paras: [
      { b: ['I can\'t answer that from the documents I have.', 'لا أستطيع الإجابة عن ذلك من الوثائق المتاحة لدي.'] },
      { b: ['I can help with oil and fuel prices, interest rates and debt, external debt, crises and Suez, alerts, reports, and where the numbers come from.', 'يمكنني المساعدة في النفط وأسعار الوقود، والفائدة والدين، والدين الخارجي، والأزمات والسويس، والتنبيهات، والتقارير، ومصادر الأرقام.'] },
    ],
  };
}

/** Original languages of the documents behind an answer. */
export function docLanguages(ids: string[]) {
  const s = [...new Set(ids)].map(src).filter((d) => d.k !== 'na');
  const docs = (l: string) => new Set(s.filter((d) => d.lang === l).map((d) => d.doc[0])).size;
  return { ar: docs('ar'), en: docs('en'), data: docs('data') };
}
