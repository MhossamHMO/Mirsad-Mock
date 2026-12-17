import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { EvidencePanel } from '../components/Evidence';
import { Icon, Star } from '../components/ui';
import { ALERTS } from '../data/facts';
import type { B } from '../data/types';
import { Alerts } from '../pages/Alerts';
import { DebtDash } from '../pages/DebtDash';
import { ExternalDash } from '../pages/ExternalDash';
import { Home } from '../pages/Home';
import { OilDash } from '../pages/OilDash';
import { Reports } from '../pages/Reports';
import { Studio } from '../pages/Studio';
import { Trust } from '../pages/Trust';
import { AskDock, PAGE_NAME, pageOf } from './Ask';
import { StoreProvider, useStore } from './store';

const Crisis = lazy(() => import('../pages/Crisis').then((m) => ({ default: m.Crisis })));

const NAV: { to: string; at: string; n: B }[] = [
  { to: '/', at: 'home', n: ['Home', 'الرئيسية'] }, { to: '/dashboards/oil', at: 'dash', n: ['Dashboards', 'لوحات المتابعة'] }, { to: '/crisis', at: 'crisis', n: ['Crisis mode', 'وضع الأزمات'] },
  { to: '/alerts', at: 'alerts', n: ['Alerts', 'التنبيهات'] }, { to: '/reports', at: 'reports', n: ['Reports', 'التقارير'] }, { to: '/trust', at: 'trust', n: ['Trust', 'الثقة والمصادر'] },
];
const section = (p: string) => (p === '/' || p === '/ask' ? 'home' : p.startsWith('/dashboards') ? 'dash' : p.split('/')[1]);

function TopBar() {
  const { L, T, lang, setLang, theme, toggleTheme, setAsk, seen, muted } = useStore();
  const at = section(useLocation().pathname); const nav = useRef<HTMLElement>(null); const [pos, setPos] = useState({ left: 0, width: 0 });
  const left = ALERTS.filter((a) => !seen.includes(a.id) && !muted.includes(a.id)).length;
  useLayoutEffect(() => {
    const move = () => { const a = nav.current?.querySelector<HTMLElement>('a.on'); setPos(a ? { left: a.offsetLeft, width: a.offsetWidth } : { left: 0, width: 0 }); };
    move(); const o = new ResizeObserver(move); if (nav.current) o.observe(nav.current); document.fonts?.ready.then(move);
    return () => o.disconnect();
  }, [at, lang, left]);
  return (
    <header className="top"><div className="bar">
      <Link className="brand" to="/" aria-label={L('Mirsad home', 'مرصاد، الرئيسية')}><Star /><b lang="en">mirsad</b><span lang="ar">مرصاد</span></Link>
      <nav className="menu" ref={nav} aria-label={L('Main', 'القائمة الرئيسية')}>
        <span className="slider" style={pos} aria-hidden="true" />
        {NAV.map((n) => <Link key={n.to} to={n.to} className={at === n.at ? 'on' : ''} aria-current={at === n.at ? 'page' : undefined}>{T(n.n)}{n.at === 'alerts' && left > 0 && <span className="count" aria-label={L(`${left} not seen`, `${left} لم تُقرأ`)}>{left}</span>}</Link>)}
      </nav>
      <div className="tools">
        <button className="tbtn" onClick={() => setAsk({ open: true, full: true })}><Icon name="chat" size={17} /><span className="wd">{L('Ask', 'اسأل')}</span></button>
        <button className="tbtn icon" onClick={toggleTheme} aria-label={theme === 'dark' ? L('Switch to light', 'الوضع الفاتح') : L('Switch to dark', 'الوضع الداكن')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} /></button>
        <button className="tbtn" lang={lang === 'ar' ? 'en' : 'ar'} onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'عربي'}</button>
      </div>
    </div></header>
  );
}

/** #/ask opens the large Ask panel over Home. */
function AskRoute() { const { setAsk } = useStore(); useEffect(() => setAsk({ open: true, full: true }), []); return <Navigate to="/" replace />; } // eslint-disable-line react-hooks/exhaustive-deps

function Shell() {
  const { L, T, lang } = useStore(); const { pathname } = useLocation(); const main = useRef<HTMLElement>(null); const first = useRef(true);
  useEffect(() => { window.scrollTo(0, 0); if (first.current) first.current = false; else if (!document.activeElement?.closest('.askp, .menu')) main.current?.focus({ preventScroll: true }); }, [pathname]);
  useEffect(() => { document.title = `${T(PAGE_NAME[pageOf(pathname)])} · Mirsad مرصاد`; }, [pathname, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="scene" aria-hidden="true"><i /><i /></div>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }}>{L('Skip to content', 'تخطَّ إلى المحتوى')}</a>
      <TopBar />
      <main id="main" ref={main} tabIndex={-1}>
        <Suspense fallback={<div className="slab">{L('Loading…', 'جارٍ التحميل…')}</div>}>
          <Routes>
            <Route path="/" element={<Home />} /><Route path="/ask" element={<AskRoute />} />
            <Route path="/dashboards/oil" element={<OilDash />} /><Route path="/dashboards/debt" element={<DebtDash />} /><Route path="/dashboards/external" element={<ExternalDash />} />
            <Route path="/crisis" element={<Crisis />} /><Route path="/alerts" element={<Alerts />} />
            <Route path="/reports" element={<Reports />} /><Route path="/reports/:id" element={<Studio />} />
            <Route path="/trust" element={<Trust />} /><Route path="/trust/:tab" element={<Trust />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <footer className="page"><b>{L('We watch the signals. You make the call.', 'نرصد المؤشرات، والقرار لكم.')}</b><span>{L('Mirsad prototype. Illustrative data: nothing here is live or connected.', 'نموذج مرصاد الأولي. بيانات توضيحية: لا شيء هنا مباشر أو متصل.')}</span></footer>
      <AskDock />
      <EvidencePanel />
    </>
  );
}
export const App = () => <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><StoreProvider><Shell /></StoreProvider></HashRouter>;
