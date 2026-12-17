// App state, client side only: theme, language, evidence panel, what-if settings, reports, alerts, Ask, log.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { PageId, Topic } from '../data/answers';
import { DOCS } from '../data/reports';
import { DEFAULT_INPUTS, type B, type DocState, type Inputs, type Lang, type LogEntry, type SectionState } from '../data/types';
import { answer, type Reply } from '../lib/assistant';
import { act, lastLabel, newDoc, type Action } from '../lib/reportModel';
import { clock, pick } from '../lib/text';

export interface Msg { id: number; q: string; page: PageId; reply: Reply; lang: Lang; fresh: boolean }
interface DocBox { doc: DocState; settings: Inputs; ready: boolean; past: SectionState[] }

interface Store {
  lang: Lang; setLang: (l: Lang) => void; L: (en: string, ar: string) => string; T: (b: B) => string;
  theme: 'light' | 'dark'; toggleTheme: () => void;
  ev: string[] | null; openEv: (ids: string[]) => void; closeEv: () => void;
  whatIf: Inputs; setWhatIf: (p: Partial<Inputs>) => void;
  crisis: Inputs; setCrisis: (p: Partial<Inputs>) => void;
  docs: Record<string, DocBox>;
  startReport: (id: string, inputs: Inputs) => void; markReady: (id: string) => void;
  setSettings: (id: string, p: Partial<Inputs>) => void;
  actOn: (id: string, a: Action) => void; undo: (id: string, n: number) => void; approve: (id: string) => void;
  seen: string[]; markSeen: (id: string) => void; muted: string[]; toggleMute: (id: string) => void;
  log: LogEntry[]; addLog: (what: B, target: B) => void;
  ask: { open: boolean; full: boolean }; setAsk: (p: Partial<{ open: boolean; full: boolean }>) => void;
  msgs: Msg[]; send: (q: string, page: PageId, id?: string) => void; settle: (id: number) => void; clearChat: () => void;
}
const Ctx = createContext<Store | null>(null);
export const useStore = () => { const s = useContext(Ctx); if (!s) throw new Error('useStore outside StoreProvider'); return s; };

const read = (k: string, d: string) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<Lang>(() => (read('mirsad-lang', 'en') === 'ar' ? 'ar' : 'en'));
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (read('mirsad-theme', 'light') === 'dark' ? 'dark' : 'light'));
  const [ev, setEv] = useState<string[] | null>(null);
  const [whatIf, setWhatIfS] = useState<Inputs>(DEFAULT_INPUTS);
  const [crisis, setCrisisS] = useState<Inputs>(DOCS.crisis.defaults);
  const [docs, setDocs] = useState<Record<string, DocBox>>(() => Object.fromEntries(Object.values(DOCS).map((d) => [d.id, { doc: newDoc(d), settings: d.defaults, ready: false, past: [] }])));
  const [seen, setSeen] = useState<string[]>([]);
  const [muted, setMuted] = useState<string[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [ask, setAskS] = useState({ open: false, full: false });
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    const r = document.documentElement;
    r.lang = lang; r.dir = lang === 'ar' ? 'rtl' : 'ltr'; r.dataset.theme = theme;
    save('mirsad-lang', lang); save('mirsad-theme', theme);
  }, [lang, theme]);

  const addLog = useCallback((what: B, target: B) => setLog((l) => [{ id: ++seq.current, at: clock(), what, target }, ...l]), []);
  const box = (id: string, f: (b: DocBox) => DocBox) => setDocs((d) => ({ ...d, [id]: f(d[id]) }));
  const secName = (id: string, n: number): B => [`${DOCS[id].name[0]}, section ${n}`, `${DOCS[id].name[1]}، القسم ${n}`];

  const value = useMemo<Store>(() => ({
    lang, setLang: setLangS, L: (en, ar) => (lang === 'ar' ? ar : en), T: (b) => pick(b, lang),
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    ev, openEv: setEv, closeEv: () => setEv(null),
    whatIf, setWhatIf: (p) => setWhatIfS((w) => ({ ...w, ...p })),
    crisis, setCrisis: (p) => setCrisisS((w) => ({ ...w, ...p })),
    docs,
    startReport: (id, inputs) => { box(id, () => ({ doc: newDoc(DOCS[id], inputs), settings: inputs, ready: false, past: [] })); addLog(['Started a report', 'بدأ تقريرًا'], DOCS[id].name); },
    markReady: (id) => box(id, (b) => ({ ...b, ready: true })),
    setSettings: (id, p) => box(id, (b) => ({ ...b, settings: { ...b.settings, ...p } })),
    actOn: (id, a) => {
      const cur = docs[id]; const next = act(cur.doc, a);
      if (next === cur.doc) return;
      const old = cur.doc.sections.find((s) => s.n === a.n)!;
      box(id, (b) => ({ ...b, doc: next, past: a.type === 'lock' || a.type === 'unlock' ? b.past : [old, ...b.past].slice(0, 40) }));
      addLog(lastLabel(a.type), secName(id, a.n));
    },
    undo: (id, n) => {
      const cur = docs[id]; const k = cur.past.findIndex((s) => s.n === n); const live = cur.doc.sections.find((s) => s.n === n)!;
      if (k < 0 || live.locked) return;
      box(id, (b) => ({ ...b, past: b.past.filter((_, i) => i !== k), doc: { ...b.doc, sections: b.doc.sections.map((s) => (s.n === n ? cur.past[k] : s)) } }));
      addLog(['Undid the last change', 'تراجع عن آخر تغيير'], secName(id, n));
    },
    approve: (id) => { box(id, (b) => ({ ...b, doc: { ...b.doc, status: 'approved' } })); addLog(['Approved', 'اعتمد'], DOCS[id].name); },
    seen, markSeen: (id) => setSeen((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    muted, toggleMute: (id) => setMuted((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    log, addLog,
    ask, setAsk: (p) => setAskS((a) => ({ ...a, ...p })),
    msgs,
    send: (q, page, id) => {
      const last = msgs[msgs.length - 1]?.reply.topic as Topic | undefined;
      const now = page === 'crisis' ? crisis : whatIf;
      const reply = answer(q, page, now, { id, last });
      const ids = [...new Set(reply.paras.flatMap((p) => p.s ?? []))].length;
      setMsgs((m) => [...m, { id: ++seq.current, q, page, reply, lang: reply.lang, fresh: true }]);
      addLog([`Asked: “${q}”`, `سأل: «${q}»`], reply.id ? [`Answered with ${ids} sources`, `أُجيب بالاستناد إلى ${ids} من المصادر`] : ['No answer in the documents', 'لا إجابة في الوثائق']);
    },
    settle: (id) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, fresh: false } : x))),
    clearChat: () => setMsgs([]),
  }), [lang, theme, ev, whatIf, crisis, docs, seen, muted, log, ask, msgs, addLog]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
