// Pure report model. An action on section k returns a document in which only section k changed.
// Locked sections never change. The English and Arabic texts of a section come from one paragraph list.
import type { B, DocDef, DocState, Inputs, Para, SectionDef, SectionState } from '../data/types';
import { matches } from './text';

export type Action =
  | { type: 'rephrase' | 'shorten' | 'expand' | 'lock' | 'unlock'; n: number }
  | { type: 'redo'; n: number; inputs: Inputs }
  | { type: 'edit'; n: number; text: B }
  | { type: 'note'; n: number; note: string };

const LAST: Record<Action['type'], B> = {
  rephrase: ['Rephrased', 'أُعيدت الصياغة'], shorten: ['Shortened', 'اختُصر'], expand: ['Expanded', 'وُسّع'],
  redo: ['Redone with current settings', 'أُعيد إنشاؤه بالإعدادات الحالية'], edit: ['Edited by hand', 'عُدّل يدويًا'],
  note: ['Note added', 'أُضيفت ملاحظة'], lock: ['Locked', 'قُفل'], unlock: ['Unlocked', 'فُتح القفل'],
};
export const lastLabel = (t: Action['type']) => LAST[t];

export const newDoc = (def: DocDef, inputs: Inputs = def.defaults): DocState => ({
  id: def.id, status: 'draft',
  sections: def.sections.map((s) => ({ n: s.n, wording: 'base', length: 'full', inputs: { ...inputs }, note: '', locked: false, version: 1, last: ['Drafted', 'مسودة'] })),
});

export function act(doc: DocState, a: Action): DocState {
  const k = doc.sections.findIndex((s) => s.n === a.n);
  if (k < 0) return doc;
  const s = doc.sections[k];
  if (s.locked && a.type !== 'unlock') return doc;
  const next: SectionState = { ...s, version: s.version + 1, last: LAST[a.type] };
  switch (a.type) {
    case 'rephrase': next.wording = s.wording === 'base' ? 'alt' : 'base'; next.edited = undefined; break;
    case 'shorten': next.length = s.length === 'long' ? 'full' : 'short'; next.edited = undefined; break;
    case 'expand': next.length = s.length === 'short' ? 'full' : 'long'; next.edited = undefined; break;
    case 'redo': next.inputs = { ...a.inputs }; next.wording = 'base'; next.length = 'full'; next.edited = undefined; break;
    case 'edit': next.edited = a.text; break;
    case 'note': next.note = a.note; break;
    case 'lock': next.locked = true; next.version = s.version; break;
    case 'unlock': next.locked = false; next.version = s.version; break;
  }
  return { ...doc, status: 'draft', sections: doc.sections.map((x, i) => (i === k ? next : x)) };
}

/** Paragraphs a section shows now, before any manual edit. */
export function paras(def: SectionDef, st: SectionState): Para[] {
  const list = st.wording === 'base' ? def.base : def.alt;
  if (st.length === 'short') return list.slice(0, 1);
  return st.length === 'long' && def.more ? [...list, ...def.more] : list;
}
export function text(def: SectionDef, st: SectionState): B {
  if (st.edited) return st.edited;
  const t = paras(def, st).map((p) => p.t(st.inputs));
  return [t.map((x) => x[0]).join('\n\n'), t.map((x) => x[1]).join('\n\n')];
}
/** True when the report settings changed after this section was written. */
export const stale = (def: SectionDef, st: SectionState, now: Inputs) => !!def.uses?.some((u) => st.inputs[u] !== now[u]);
export const languageCheck = (def: DocDef, doc: DocState) =>
  def.sections.filter((s, i) => !matches(text(s, doc.sections[i]))).map((s) => s.n);
export const sourcesOf = (def: DocDef) =>
  [...new Set(def.sections.flatMap((s) => [...s.base, ...s.alt, ...(s.more ?? [])].flatMap((p) => p.s ?? [])))];
