// Evidence panel: label, document, page, dates, the original language first, then the reader's language, and linked terms.
import { useEffect, useRef } from 'react';
import { useStore } from '../app/store';
import { GLOSSARY, src } from '../data/sources';
import type { DocLang, B } from '../data/types';
import { figures } from '../lib/text';
import { EvTag, Icon, Illus, R, Tx } from './ui';

export const DOCLANG: Record<DocLang, B> = { ar: ['Arabic', 'العربية'], en: ['English', 'الإنجليزية'], data: ['Data file', 'ملف بيانات'], unknown: ['Not recorded', 'غير مسجلة'] };

/** Keep Tab inside an open dialog. */
export function trapTab(e: KeyboardEvent, box: HTMLElement | null) {
  if (e.key !== 'Tab' || !box) return;
  const f = [...box.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, textarea, summary')].filter((x) => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0]; const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export function TermPair({ en, ar }: { en: string; ar: string }) { return <div className="term"><span lang="en" dir="ltr">{en}</span><Icon name="link" size={16} /><span lang="ar" dir="rtl">{ar}</span></div>; }

export function EvidencePanel() {
  const { ev, closeEv, L, T, lang } = useStore();
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ev) return;
    const back = document.activeElement as HTMLElement | null;
    box.current?.querySelector('button')?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); closeEv(); } else trapTab(e, box.current); };
    window.addEventListener('keydown', k, true);
    return () => { window.removeEventListener('keydown', k, true); back?.focus?.(); };
  }, [ev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ev) return null;
  const clash = ev.includes('subApr') && ev.includes('subDec');
  const terms = [...new Set(ev.flatMap((id) => src(id).terms ?? []))].map((t) => GLOSSARY.find((g) => g.id === t)!);
  return (
    <>
      <div className="scrim" onClick={closeEv} />
      <aside ref={box} className="drawer" role="dialog" aria-modal="true" aria-labelledby="ev-t">
        <header><h2 id="ev-t">{L('Evidence', 'الدليل')}</h2><button className="btn round" aria-label={L('Close', 'إغلاق')} onClick={closeEv}><Icon name="close" /></button></header>
        <div className="body">
          {clash && <div className="caution" style={{ margin: 0 }}><b>{L('These sources disagree.', 'هذان المصدران متعارضان.')}</b> <R>{L('EGP 160 bn against EGP 115 bn for the same budget line. Please check which one to use.', '160 مليار جنيه مقابل 115 مليار جنيه للبند نفسه. يرجى التحقق من الرقم المعتمد.')}</R></div>}
          {ev.map((id) => {
            const s = src(id); const own = s.lang === 'ar' || s.lang === 'en' ? s.lang : null;
            const view = (l: 'ar' | 'en', orig: boolean) => (
              <div key={l} className={`paper-view${orig ? ' orig' : ''}`} lang={l} dir={l === 'ar' ? 'rtl' : 'ltr'}>
                <div className="ph"><span>{orig ? (l === 'ar' ? 'لغة الوثيقة الأصلية: العربية' : 'Original language: English') : l === 'ar' ? 'بالعربية' : 'In English'}</span>{s.page && <span><R>{s.page[l === 'ar' ? 1 : 0]}</R></span>}</div>
                <R>{s.says[l === 'ar' ? 1 : 0]}</R>
              </div>
            );
            return (
              <section className="evi" key={id}>
                <div className="row"><EvTag k={s.k} /><Illus /></div>
                <h3><R>{T(s.doc)}</R></h3>
                <dl className="meta">
                  {s.k !== 'na' && <><dt>{L('Original language', 'اللغة الأصلية')}</dt><dd><Tx b={DOCLANG[s.lang]} /></dd></>}
                  {s.page && <><dt>{L('Page', 'الصفحة')}</dt><dd><R>{T(s.page)}</R></dd></>}
                  {s.file && <><dt>{L('File', 'الملف')}</dt><dd style={{ overflowWrap: 'anywhere' }}><bdi dir="ltr">{s.file}</bdi></dd></>}
                  {s.date && <><dt>{L('Date', 'التاريخ')}</dt><dd><R>{T(s.date)}</R></dd></>}
                  {s.k !== 'na' && <><dt>{L('Access date', 'تاريخ الاطلاع')}</dt><dd>{L('Not recorded in our files yet', 'غير مسجل في ملفاتنا بعد')}</dd></>}
                </dl>
                {own ? <>{view(own, true)}{view(own === 'ar' ? 'en' : 'ar', false)}<p className="src"><span className="ok-t">✓ </span><R>{L(`${figures(s.says[0]).length} figures match in both languages.`, `${figures(s.says[0]).length} من الأرقام متطابقة في اللغتين.`)}</R> {L('This is our summary of the page, not a quotation.', 'هذا ملخصنا للصفحة وليس اقتباسًا.')}</p></> : view(lang, false)}
              </section>
            );
          })}
          {terms.length > 0 && <section className="evi"><h3>{L('Same terms, both languages', 'المصطلحات نفسها باللغتين')}</h3><p className="src">{L('Mirsad treats each pair as one term, so a search in either language finds both.', 'يعامل مرصاد كل زوج كمصطلح واحد، فيجد البحث بأي لغة النتائج في اللغتين.')}</p><div className="terms">{terms.map((g) => <TermPair key={g.id} en={g.en} ar={g.ar} />)}</div></section>}
        </div>
      </aside>
    </>
  );
}
