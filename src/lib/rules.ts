// Fixed, visible calculation rules. Pure functions: the assistant never does maths.
// Every constant comes from Use-cases.md (evidence ids in data/sources.ts).
export const PLAN = { oil: 75, usd: 49, rate: 18, deficit: 4.9 } as const;
export const OIL_AVG = 102;
export const OIL_PER_USD: [number, number] = [2.5, 4]; // EGP bn per $1, full year (our range)
export const USD_PER_EGP = 5; // EGP bn foreign-debt interest per EGP 1 (official)
export const RATE_PER_POINT = 120; // EGP bn interest per point on domestic rates (official)
export const DEFICIT = [4.9, 5.1, 5.4] as const; // % of GDP at +0, +1, +2 points (official)
export const SUEZ: Record<number, number> = { 10: 17, 15: 25, 20: 34 }; // fee cut % -> EGP bn less income
export const ACTIVITY: Record<string, string> = { '0.5': '14.2', '0.7': '14.0', '1': '13.8' }; // tax, % of GDP (from 14.4)

export type Level = 'ok' | 'watch' | 'high' | 'sev';

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Extra oil cost in EGP bn as [low, high], or null when oil is at or below the plan. */
export function oilCost(price: number, months = 12): [number, number] | null {
  const d = price - PLAN.oil;
  if (d <= 0 || months <= 0) return null;
  const k = months / 12;
  return [Math.round(d * OIL_PER_USD[0] * k), Math.round(d * OIL_PER_USD[1] * k)];
}
/** Our proposed limits: up to 75 Normal, 75 to 90 Watch, 90 to 105 High, above 105 Severe. */
export const oilLevel = (avg: number): Level => (avg <= 75 ? 'ok' : avg < 90 ? 'watch' : avg <= 105 ? 'high' : 'sev');
/** Our proposed count: 0 on Normal, 1 or 2 Watch, 3 High, 4 or 5 Severe. */
export const signsLevel = (on: number): Level => (on === 0 ? 'ok' : on <= 2 ? 'watch' : on === 3 ? 'high' : 'sev');
export const usdCost = (egp: number, months = 12) => round1((egp * USD_PER_EGP * months) / 12);
export const rateCost = (pts: number, months = 12) => round1((pts * RATE_PER_POINT * months) / 12);
export const suezCost = (pct: number, months = 12) => (SUEZ[pct] === undefined ? null : round1((SUEZ[pct] * months) / 12));
