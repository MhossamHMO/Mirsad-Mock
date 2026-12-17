// Ask Mirsad: a floating button on every page that grows into a panel. Scripted answers, simulated timing.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ANSWERS, PAGE_QUESTIONS, TOPICS, type PageId } from '../data/answers';
import type { B } from '../data/types';
import { askedIn, byId, docLanguages } from '../lib/assistant';
import { matches } from '../lib/text';
import { trapTab } from '../components/Evidence';
import { Ev, Icon, R, ReadIn, Star, Tx } from '../components/ui';
import { useStore, type Msg } from './store';

export const PAGE_NAME: Record<PageId, B> = {
  home: ['Home', 'الرئيسية'], oil: ['Oil dashboard', 'لوحة النفط'], debt: ['Rates and debt dashboard', 'لوحة الفائدة والدين'], external: ['External debt dashboard', 'لوحة الدين الخارجي'],
  crisis: ['Crisis mode', 'وضع الأزمات'], alerts: ['Alerts', 'التنبيهات'], reports: ['Reports', 'التقارير'], trust: ['Trust', 'الثقة والمصادر'], ask: ['Ask', 'اسأل'],
};
export function pageOf(path: string): PageId {
  if (path.includes('/oil')) return 'oil'; if (path.includes('/debt')) return 'debt'; if (path.includes('/external')) return 'external'; if (path.includes('crisis')) return 'crisis';
  if (path.startsWith('/alerts')) return 'alerts'; if (path.startsWith('/reports')) return 'reports'; if (path.startsWith('/trust')) return 'trust';
  return 'home';
}
export const STEPS: B[] = [['Understand', 'الفهم'], ['Investigate', 'البحث'], ['Connect', 'الربط'], ['Calculate', 'الحساب'], ['Remember', 'التذكر'], ['Challenge', 'المراجعة'], ['Advise', 'العرض']];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Bot({ m }: { m: Msg }) {
  const { settle, openEv, send, setAsk } = useStore();
  const nav = useNavigate(); const page = pageOf(useLocation().pathname);
  const [lang, setLang] = useState(m.lang);
  const [step, setStep] = useState(m.fresh && !still() ? 0 : 99);
  const paras = m.reply.paras; const total = STEPS.length + paras.length;
  useEffect(() => {
    if (step >= total) { if (m.fresh) settle(m.id); return; }
    const t = setTimeout(() => setStep((s) => s + 1), step < STEPS.length ? 150 : 420);
    return () => clearTimeout(t);
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const L = (en: string, ar: string) => (lang === 'ar' ? ar : en); const T = (b: B) => b[lang === 'ar' ? 1 : 0];
  const shown = Math.max(0, step - STEPS.length); const done = step >= total;
  const ids = [...new Set(paras.flatMap((p) => p.s ?? []))]; const d = docLanguages(ids);
  const parts = [d.ar && L(`${d.ar} Arabic`, `${d.ar} بالعربية`), d.en && L(`${d.en} English`, `${d.en} بالإنجليزية`), d.data && L(`${d.data} data`, `${d.data} بيانات`)].filter(Boolean);
  return (
    <ReadIn.Provider value={lang}><div className="bot" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {step < STEPS.length && <div className="steps7" aria-hidden="true">{STEPS.map((s, i) => <span key={i} className={i < step ? 'done' : i === step ? 'now' : ''}>{T(s)}</span>)}</div>}
      <div className="txt">
        {paras.slice(0, shown).map((p, i) => (
          <div className="p" key={i}><R>{T(p.b)}</R>{p.s && p.s.length > 0 && <div className="sources-row">{p.s.map((id) => <Ev key={id} id={id} page />)}</div>}</div>
        ))}
      </div>
      <span className="sr" role="status">{done ? L('Answer ready', 'الإجابة جاهزة') : L('Preparing the answer', 'جارٍ إعداد الإجابة')}</span>
      {done && (
        <>
          <div className="note">
            {parts.length > 0 && <span><R>{L(`Sources: ${parts.join(', ')}`, `المصادر: ${parts.join('، ')}`)}</R></span>}
            {ids.length > 0 && (paras.every((p) => matches(p.b)) ? <span className="ok-t">✓ {L('Figures match in both languages', 'الأرقام متطابقة في اللغتين')}</span> : <span className="bad-t">{L('Figures differ between languages', 'الأرقام تختلف بين اللغتين')}</span>)}
            <span>{L('Simulated timing · Illustrative data', 'توقيت محاكى · بيانات توضيحية')}</span>
          </div>
          <div className="row">
            <button className="btn sm" lang={lang === 'ar' ? 'en' : 'ar'} onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}><Icon name="swap" size={15} />{lang === 'ar' ? 'Answer in English' : 'الإجابة بالعربية'}</button>
            {ids.includes('subApr') && ids.includes('subDec') && <button className="btn sm" onClick={() => openEv(['subApr', 'subDec'])}>{L('Compare the two sources', 'مقارنة المصدرين')}</button>}
            {m.reply.go.map((g) => <button key={g.to} className="btn sm" onClick={() => { nav(g.to); setAsk({ full: false }); }}>{T(g.label)}<Icon name="arrow" size={14} flip /></button>)}
          </div>
          {m.reply.next.length > 0 && <div className="sugs">{m.reply.next.slice(0, 3).map((id) => <button key={id} onClick={() => send(T(byId(id).q), page, id)}>{T(byId(id).q)}</button>)}</div>}
        </>
      )}
    </div></ReadIn.Provider>
  );
}

export function AskDock() {
  const { ask, setAsk, msgs, send, clearChat, L, T, ev } = useStore();
  const path = useLocation().pathname; const page = pageOf(path);
  const [closing, setClosing] = useState(false); const [q, setQ] = useState('');
  const box = useRef<HTMLDivElement>(null); const fab = useRef<HTMLButtonElement>(null); const input = useRef<HTMLInputElement>(null); const end = useRef<HTMLDivElement>(null);
  const close = () => {
    if (closing) return; setClosing(true);
    setTimeout(() => { setClosing(false); setAsk({ open: false, full: false }); fab.current?.focus(); }, still() ? 0 : 330);
  };
  useEffect(() => { if (ask.open) setTimeout(() => input.current?.focus({ preventScroll: true }), still() ? 0 : 380); }, [ask.open]);
  useEffect(() => {
    if (!ask.open || ev) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); else if (ask.full) trapTab(e, box.current); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }); // current close() and ev
  useEffect(() => { // keep the newest question and its growing answer in view
    const el = end.current?.parentElement; if (!el || !ask.open) return;
    const go = () => { const last = [...el.querySelectorAll<HTMLElement>('.turn')].pop(); if (last) el.scrollTo({ top: Math.min(el.scrollHeight, last.offsetTop - el.offsetTop - 12), behavior: still() ? 'auto' : 'smooth' }); };
    const t = setTimeout(go, 60); return () => clearTimeout(t);
  }, [msgs.length, ask.open, ask.full]);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const t = q.trim(); if (!t) return; send(t, page); setQ(''); };
  const typedAr = askedIn(q || '') === 'ar';
  return (
    <>
      <button ref={fab} className={`fab${ask.open ? ' away' : ''}`} aria-label={L('Ask Mirsad', 'اسأل مرصاد')} aria-expanded={ask.open} tabIndex={ask.open ? -1 : 0} onClick={() => setAsk({ open: true })}>
        <Star size={38} mono /><span className="tip" aria-hidden="true">{L('Ask Mirsad', 'اسأل مرصاد')}</span>
      </button>
      {ask.open && ask.full && <div className="scrim" style={{ zIndex: 49 }} onClick={close} />}
      {ask.open && (
        <div ref={box} className={`askp${ask.full ? ' full' : ''}${closing ? ' closing' : ''}`} role="dialog" aria-modal={ask.full} aria-labelledby="ask-t">
          <header>
            <Star size={34} />
            <div style={{ flex: 1 }}><h2 id="ask-t">{L('Ask Mirsad', 'اسأل مرصاد')}</h2><div className="sub">{L('You are on', 'أنت في')} <b>{T(PAGE_NAME[page])}</b>. {L('Ask about it, or any other page.', 'اسأل عنها أو عن أي صفحة أخرى.')}</div></div>
            <button className="btn round expand" aria-label={ask.full ? L('Make smaller', 'تصغير') : L('Make larger', 'تكبير')} onClick={() => setAsk({ full: !ask.full })}><Icon name={ask.full ? 'shrink' : 'expand'} /></button>
            <button className="btn round" aria-label={L('Close', 'إغلاق')} onClick={close}><Icon name="close" /></button>
          </header>
          <div className="ask-main">
            <nav className="ask-side" aria-label={L('Questions by topic', 'أسئلة حسب الموضوع')}>
              {TOPICS.map((t) => <div key={t.id}><h3>{T(t.n)}</h3>{ANSWERS.filter((a) => a.topic === t.id && !a.id.startsWith('p-')).map((a) => <button key={a.id} onClick={() => send(T(a.q), page, a.id)}>{T(a.q)}</button>)}</div>)}
            </nav>
            <div className="thread" tabIndex={-1}>
              {msgs.length === 0 && <p className="read lg" style={{ margin: 0 }}>{L('Ask in Arabic or English. I search documents in both languages and show where every number comes from.', 'اسأل بالعربية أو الإنجليزية. أبحث في وثائق باللغتين وأوضح مصدر كل رقم.')}</p>}
              {msgs.map((m) => <div className="turn" key={m.id} style={{ display: 'grid', gap: 14 }}><div className="me" dir="auto" style={{ justifySelf: 'end' }}><R>{m.q}</R></div><Bot m={m} /></div>)}
              {(msgs.length === 0 || msgs[msgs.length - 1].page !== page) && <div className="sugs"><span className="lbl">{L('About this page', 'عن هذه الصفحة')}</span>{PAGE_QUESTIONS[page].map((id) => <button key={id} onClick={() => send(T(byId(id).q), page, id)}><Tx b={byId(id).q} /></button>)}</div>}
              <div ref={end} />
            </div>
          </div>
          <div className="composer">
            <form onSubmit={submit}>
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} dir={q ? (typedAr ? 'rtl' : 'ltr') : undefined} placeholder={L('Type a question, in Arabic or English', 'اكتب سؤالًا بالعربية أو الإنجليزية')} aria-label={L('Your question', 'سؤالك')} />
              <button className="btn pri round" style={{ width: 48, minHeight: 48 }} aria-label={L('Send', 'إرسال')} disabled={!q.trim()}><Icon name="send" /></button>
            </form>
            <div className="src spread" style={{ flexWrap: 'nowrap' }}><span>{L('Scripted answers in this prototype. The AI explains; rules do the maths.', 'إجابات مكتوبة مسبقًا في هذا النموذج. الذكاء الاصطناعي يشرح والقواعد تحسب.')}</span>{msgs.length > 0 && <button className="btn sm quiet" onClick={clearChat}>{L('Clear', 'مسح')}</button>}</div>
          </div>
        </div>
      )}
    </>
  );
}
