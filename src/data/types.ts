/** Every visible text is a pair: [English, Arabic]. Both are written from the same fact. */
export type B = [string, string];
export type Lang = 'en' | 'ar';
export type EvKind = 'off' | 'exp' | 'calc' | 'press' | 'na';
/** Original language of a document. "data" = a number file with no language. */
export type DocLang = 'en' | 'ar' | 'data' | 'unknown';
export interface Source { k: EvKind; lang: DocLang; doc: B; page?: B; date?: B; says: B; file?: string; terms?: string[] }

/** What an official can change. Each report section keeps the inputs it was written with. */
export interface Inputs { oil: number; months: number; usd: number; pts: number; suez: number; act: number }
export const DEFAULT_INPUTS: Inputs = { oil: 102, months: 12, usd: 0, pts: 1, suez: 0, act: 0 };

export interface Para { t: (i: Inputs) => B; s?: string[] }
export interface SectionDef {
  n: number; title: B;
  base: Para[]; alt: Para[]; more?: Para[];
  block?: string; // table or chart drawn from the same inputs
  uses?: (keyof Inputs)[]; // inputs this section's numbers depend on
}
export interface DocDef { id: string; uc: B; name: B; question: B; dash: string; controls: (keyof Inputs)[]; defaults: Inputs; sections: SectionDef[] }

export type Wording = 'base' | 'alt';
export type Length = 'short' | 'full' | 'long';
export interface SectionState {
  n: number; wording: Wording; length: Length; inputs: Inputs;
  edited?: B; note: string; locked: boolean; version: number; last: B;
}
export interface DocState { id: string; status: 'draft' | 'approved'; sections: SectionState[] }
export interface LogEntry { id: number; at: string; what: B; target: B }
