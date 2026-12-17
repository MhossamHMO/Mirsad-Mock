// Report studio. Every action goes through lib/reportModel, which changes one section only.
import { useEffect, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { STEPS } from '../app/Ask';
import { useStore } from '../app/store';
import { Block, Controls } from '../components/blocks';
import { Evs, Icon, Illus, PageHead, R, ReadIn, Seg, Star, Tx } from '../components/ui';
import { DOCS } from '../data/reports';
import { src } from '../data/sources';
import type { B, DocDef, Lang, SectionDef } from '../data/types';
import { docLanguages } from '../lib/assistant';
import { languageCheck, paras, sourcesOf, stale, text, type Action } from '../lib/reportModel';
import { mismatch, pick } from '../lib/text';

type View = Lang | 'both';
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Generating({ def, done }: { def: DocDef; done: () => void }) {
  const { L, T } = useStore(); const [k, setK] = useState(0); const d = docLanguages(sourcesOf(def));
  useEffect(() => { if (still()) { done(); return; } const t = setTimeout(() => (k < STEPS.length ? setK(k + 1) : done()), 330); return () => clearTimeout(t); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return <section className="paper gen mt-l" role="status"><Star size={84} className="star" /><h2>{L('Preparing the report', 'جارٍ إعداد التقرير')}</h2><div className="steps7" style={{ justifyContent: 'center' }}>{STEPS.map((s, i) => <span key={i} className={i < k ? 'done' : i === k ? 'now' : ''}>{T(s)}</span>)}</div><p className="read"><R>{L(`Reading sources: ${d.ar} in Arabic, ${d.en} in English, ${d.data} data files`, `قراءة المصادر: ${d.ar} بالعربية، ${d.en} بالإنجليزية، ${d.data} ملفات بيانات`)}</R></p><p className="src">{L('Simulated timing · Illustrative data', 'توقيت محاكى · بيانات توضيحية')}</p></section>;
}

function Prose({ def, id, l }: { def: SectionDef; id: string; l: Lang }) {
  const { docs } = useStore(); const st = docs[id].doc.sections.find((s) => s.n === def.n)!;
  const ps = paras(def, st);
  return <ReadIn.Provider value={l}><div className="prose" lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'}>{st.edited
    ? <>{pick(st.edited, l).split(/\n{2,}/).map((p, i) => <p key={i}><R>{p}</R></p>)}<div className="row"><Evs ids={[...new Set(ps.flatMap((p) => p.s ?? []))]} /></div></>
    : ps.map((p, i) => <p key={i}><R>{pick(p.t(st.inputs), l)}</R>{p.s?.length ? <> <Evs ids={p.s} /></> : null}</p>)}</div></ReadIn.Provider>;
}

function Section({ doc, def, view }: { doc: DocDef; def: SectionDef; view: View }) {
  const { L, T, docs, actOn, undo } = useStore(); const box = docs[doc.id]; const st = box.doc.sections.find((s) => s.n === def.n)!;
  const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false); const [flash, setFlash] = useState(''); const [mode, setMode] = useState<'edit' | 'note' | null>(null);
  const [draft, setDraft] = useState<B>(['', '']); const [note, setNote] = useState('');
  const old = stale(def, st, box.settings); const diff = mismatch(text(def, st)); const bad = [...diff.en, ...diff.ar].length > 0; const hasUndo = box.past.some((p) => p.n === def.n);
  const go = (a: Action, wait = 650) => { setBusy(true); setTimeout(() => { actOn(doc.id, a); setBusy(false); setFlash(L(`Section ${def.n} changed. The other ${doc.sections.length - 1} stayed the same.`, `تغيّر القسم ${def.n}. وبقيت الأقسام الـ ${doc.sections.length - 1} الأخرى كما هي.`)); setTimeout(() => setFlash(''), 4000); }, still() ? 0 : wait); };
  const t = (type: 'rephrase' | 'shorten' | 'expand', en: string, ar: string, off = false) => <button className="btn sm" disabled={st.locked || busy || off} onClick={() => go({ type, n: def.n })}>{L(en, ar)}</button>;
  return (
    <section id={`s${def.n}`} className={`sect${def.n === 1 && doc.sections.length === 11 ? ' title' : ''}${busy ? ' busy' : ''}`} aria-busy={busy}>
      <div className="spread"><h2><span className="sn">{def.n}</span><Tx b={def.title} /></h2>
        <div className="row noprint">{bad && <span className="lvl sev">{L('Figures differ', 'الأرقام تختلف')}</span>}{st.version > 1 && <span className="src"><Tx b={st.last} /></span>}
          <button className="btn sm" aria-pressed={st.locked} onClick={() => { actOn(doc.id, { type: st.locked ? 'unlock' : 'lock', n: def.n }); setMode(null); }}><Icon name={st.locked ? 'lock' : 'unlock'} size={15} />{st.locked ? L('Locked', 'مقفل') : L('Lock', 'قفل')}</button>
          {!st.locked && <button className="btn sm" aria-expanded={open} onClick={() => { setOpen(!open); setMode(null); }}>{L('Change', 'تغيير')}</button>}</div></div>
      {old && <div className="note-box row noprint"><span style={{ flex: 1 }}>{st.locked ? L('The settings changed, but this section is locked and kept its figures.', 'تغيّرت الإعدادات، لكن هذا القسم مقفل واحتفظ بأرقامه.') : L('The settings changed after this was written.', 'تغيّرت الإعدادات بعد كتابة هذا القسم.')}</span>{!st.locked && <button className="btn sm" disabled={busy} onClick={() => go({ type: 'redo', n: def.n, inputs: box.settings }, 900)}>{L('Redo this section only', 'إعادة هذا القسم فقط')}</button>}</div>}
      {open && !st.locked && <div className="toolbar" role="toolbar" aria-label={L(`Change section ${def.n}`, `تغيير القسم ${def.n}`)}>
        {t('shorten', 'Shorten', 'اختصار', st.length === 'short' && !st.edited)}{t('expand', 'Expand', 'توسيع', !st.edited && (st.length === 'long' || (st.length === 'full' && !def.more)))}{t('rephrase', 'Rephrase', 'إعادة صياغة')}
        <button className="btn sm" disabled={busy} onClick={() => { setDraft(text(def, st)); setMode(mode === 'edit' ? null : 'edit'); }}>{L('Edit by hand', 'تعديل يدوي')}</button>
        <button className="btn sm" disabled={busy} onClick={() => { setNote(st.note); setMode(mode === 'note' ? null : 'note'); }}>{L('Add a note', 'إضافة ملاحظة')}</button>
        <button className="btn sm" disabled={busy} onClick={() => go({ type: 'redo', n: def.n, inputs: box.settings }, 900)}>{L('Redo', 'إعادة الإنشاء')}</button>
        {hasUndo && <button className="btn sm quiet" disabled={busy} onClick={() => undo(doc.id, def.n)}><Icon name="undo" size={15} flip />{L('Undo', 'تراجع')}</button>}
      </div>}
      {mode === 'edit' ? <div className="mt" style={{ display: 'grid', gap: 10 }}>
        {(['en', 'ar'] as Lang[]).map((l, k) => <label key={l} className="ctl" style={{ margin: 0 }}><span className="l">{l === 'en' ? 'English' : 'العربية'}</span><textarea lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'} value={draft[k]} onChange={(e) => setDraft(k === 0 ? [e.target.value, draft[1]] : [draft[0], e.target.value])} /></label>)}
        <p className="src">{L('Change both versions. If a figure appears in only one language, the Language check flags it.', 'غيّر النسختين. إذا ظهر رقم في لغة واحدة فقط، فسينبه إليه فحص اللغة.')}</p>
        <div className="row"><button className="btn pri sm" onClick={() => { go({ type: 'edit', n: def.n, text: draft }, 0); setMode(null); }}>{L('Save', 'حفظ')}</button><button className="btn sm" onClick={() => setMode(null)}>{L('Cancel', 'إلغاء')}</button></div></div>
        : <><div className={view === 'both' ? 'duo' : ''}>{(view === 'both' ? (['en', 'ar'] as Lang[]) : [view]).map((l) => <Prose key={l} def={def} id={doc.id} l={l} />)}</div></>}
      {bad && mode !== 'edit' && <div className="note-box noprint"><b>{L('Language check:', 'فحص اللغة:')}</b> <R>{L(`${diff.en.length ? `only in English: ${diff.en.join(', ')}. ` : ''}${diff.ar.length ? `only in Arabic: ${diff.ar.join(', ')}.` : ''}`, `${diff.en.length ? `في الإنجليزية فقط: ${diff.en.join('، ')}. ` : ''}${diff.ar.length ? `في العربية فقط: ${diff.ar.join('، ')}.` : ''}`)}</R></div>}
      {mode === 'note' && <div className="mt"><label className="sr" htmlFor={`n${def.n}`}>{L('Note', 'ملاحظة')}</label><textarea id={`n${def.n}`} dir="auto" style={{ minHeight: 70 }} value={note} onChange={(e) => setNote(e.target.value)} /><div className="row"><button className="btn pri sm" onClick={() => { go({ type: 'note', n: def.n, note: note.trim() }, 0); setMode(null); }}>{L('Save note', 'حفظ الملاحظة')}</button><button className="btn sm" onClick={() => setMode(null)}>{L('Cancel', 'إلغاء')}</button></div></div>}
      {st.note && mode !== 'note' && <div className="note-box"><b>{L('Your note:', 'ملاحظتك:')}</b> <span dir="auto">{st.note}</span></div>}
      {def.block && <div className="block"><Block name={def.block} i={st.inputs} def={doc} /></div>}
      <div role="status">{flash && <p className="flash">✓ <R>{flash}</R></p>}</div>
      <span className="sr">{T(st.last)}</span>
    </section>
  );
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function toWord(def: DocDef, box: ReturnType<typeof useStore>['docs'][string], l: Lang) {
  const t = (b: B) => esc(pick(b, l)); const bold = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const body = def.sections.map((s, i) => { const st = box.doc.sections[i]; return `<h2>${s.n}. ${t(s.title)}</h2>${bold(esc(pick(text(s, st), l))).split(/\n{2,}/).map((p) => `<p>${p}</p>`).join('')}${st.note ? `<p><i>${esc(st.note)}</i></p>` : ''}${s.block === 'sources' ? `<ol>${sourcesOf(def).map((id) => { const x = src(id); return `<li>${x.k === 'na' ? t(x.says) : `${t(x.doc)}${x.page ? `, ${t(x.page)}` : ''}${x.file ? `, ${esc(x.file)}` : ''}`}</li>`; }).join('')}</ol>` : ''}`; }).join('');
  const html = `<html lang="${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${t(def.name)}</title></head><body><p><b>${l === 'ar' ? 'مرصاد · بيانات توضيحية · نموذج أولي' : 'Mirsad · Illustrative data · Prototype'}</b></p>${body}</body></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿', html], { type: 'application/msword' })); a.download = `mirsad-${def.id}-${l}.doc`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function Studio() {
  const { id = '' } = useParams(); const def = DOCS[id];
  const { L, T, lang, docs, markReady, setSettings, approve, addLog } = useStore();
  const [view, setView] = useState<View>(lang); const [at, setAt] = useState(1); const paper = useRef<HTMLDivElement>(null); const ready = docs[id]?.ready;
  useEffect(() => setView((v) => (v === 'both' ? v : lang)), [lang]);
  useEffect(() => {
    if (!ready || !paper.current) return;
    const o = new IntersectionObserver((es) => { const hit = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (hit) setAt(+hit.target.id.slice(1)); }, { rootMargin: '-110px 0px -65% 0px' });
    paper.current.querySelectorAll('.sect').forEach((s) => o.observe(s)); return () => o.disconnect();
  }, [ready, id]);
  if (!def) return <Navigate to="/reports" replace />;
  const box = docs[id]; const bad = languageCheck(def, box.doc); const d = docLanguages(sourcesOf(def)); const olds = def.sections.filter((s, i) => stale(s, box.doc.sections[i], box.settings)); const out: Lang = view === 'both' ? lang : view;
  const left = (k: number) => box.doc.sections[k];
  return (
    <div className="slab">
      <PageHead title={def.name} lead={def.question} crumbs={[['Reports', 'التقارير'], def.name]} />
      {!box.ready ? <Generating key={id} def={def} done={() => markReady(id)} /> : <>
        <div className="spread mt-l noprint">
          <Seg label={L('Language of the report', 'لغة التقرير')} value={view} options={['en', 'ar', 'both'] as View[]} onChange={setView} show={(v) => (v === 'en' ? 'English' : v === 'ar' ? 'العربية' : L('Side by side', 'جنبًا إلى جنب'))} />
          <div className="row">
            <button className="btn" onClick={() => { addLog(['Exported to Word', 'صدّر إلى Word'], def.name); toWord(def, box, out); }}>Word</button>
            <button className="btn" onClick={() => { addLog(['Opened PDF export', 'فتح تصدير PDF'], def.name); window.print(); }}>PDF</button>
            <button className="btn cta" disabled={box.doc.status === 'approved' || bad.length > 0} onClick={() => approve(id)}>{box.doc.status === 'approved' ? `✓ ${L('Approved', 'معتمد')}` : L('Approve', 'اعتماد')}</button>
          </div>
        </div>
        {bad.length > 0 && <p className="src noprint" style={{ textAlign: 'end' }}>{L('Fix the Language check before approving.', 'عالج ملاحظات فحص اللغة قبل الاعتماد.')}</p>}
        <div className="studio">
          <aside className="rail">
            <nav className="card" aria-label={L('Sections', 'الأقسام')}><h3>{L('Sections', 'الأقسام')}</h3><ol className="toc">{def.sections.map((s, k) => <li key={s.n}><button aria-current={at === s.n} onClick={() => document.getElementById(`s${s.n}`)?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' })}><span className="num">{s.n}</span><span><Tx b={s.title} /></span>{left(k).locked ? <Icon name="lock" size={14} /> : olds.includes(s) ? <span className="bad-t" title={L('Settings changed', 'تغيّرت الإعدادات')}>•</span> : <span />}</button></li>)}</ol></nav>
            <section className="card"><h3>{L('Language check', 'فحص اللغة')}</h3>{bad.length ? <p className="bad-t"><R>{L(`Figures differ in section ${bad.join(', ')}.`, `الأرقام تختلف في القسم ${bad.join('، ')}.`)}</R></p> : <p className="ok-t">✓ {L('Arabic and English figures match.', 'الأرقام متطابقة في العربية والإنجليزية.')}</p>}<p className="read"><R>{L(`Built from: ${d.ar} in Arabic, ${d.en} in English, ${d.data} data files.`, `المصادر: ${d.ar} بالعربية، ${d.en} بالإنجليزية، ${d.data} ملفات بيانات.`)}</R></p></section>
          </aside>
          <div>
          <section className="card settings"><div><h3>{L('Scenario settings', 'إعدادات السيناريو')}</h3><p className="read">{L('Changing these does not rewrite the report. You choose which sections to redo.', 'تغييرها لا يعيد كتابة التقرير. أنت تختار الأقسام التي تُعاد.')}</p></div><Controls keys={def.controls} value={box.settings} onChange={(p) => setSettings(id, p)} /></section>
          <article className="paper" ref={paper}><div className="only-print"><b>{L('Mirsad · Illustrative data · Prototype', 'مرصاد · بيانات توضيحية · نموذج أولي')}</b></div>
            <div className="row noprint" style={{ paddingTop: 12 }}><Illus /><span className="src">{T(['Draft written by AI from the facts below, for an official to review', 'مسودة كتبها الذكاء الاصطناعي من الحقائق أدناه ليراجعها المسؤول'])}</span></div>
            {def.sections.map((s) => <Section key={`${id}${s.n}`} doc={def} def={s} view={view} />)}</article></div>
        </div></>}
    </div>
  );
}
