import type { Tranches, TrancheKind, Story } from "./types";

/** Share of each $1 unit that the Safe side is paid first. */
export const ATTACH = 0.3;

/**
 * Chance of exactly h legs hitting, treating legs as independent.
 * Legs in one story usually move together, so real tails are fatter than this.
 */
export function hitDistribution(probs: number[]): number[] {
  let dist = [1];
  for (const p of probs) {
    const next = new Array(dist.length + 1).fill(0);
    for (let h = 0; h < dist.length; h++) {
      next[h] += dist[h] * (1 - p);
      next[h + 1] += dist[h] * p;
    }
    dist = next;
  }
  return dist;
}

export function priceTranches(probs: number[], attach = ATTACH): Tranches {
  const n = probs.length;
  const dist = hitDistribution(probs);
  let safePrice = 0;
  let whole = 0;
  let boldLoss = 0;
  for (let h = 0; h <= n; h++) {
    const pay = h / n;
    safePrice += dist[h] * Math.min(pay, attach);
    whole += dist[h] * pay;
    if (pay <= attach + 1e-9) boldLoss += dist[h];
  }
  return {
    attach,
    safePrice,
    boldPrice: Math.max(whole - safePrice, 0),
    safeLoss: dist[0],
    boldLoss,
    dist,
  };
}

export function quote(story: Story, kind: TrancheKind) {
  const t = story.tranches;
  // Charge the spread on top of the model split so the three sides still add up.
  const spread = Math.max(story.buyPrice - story.index / 100, 0);
  if (kind === "safe")
    return { price: t.safePrice + spread * t.attach, max: t.attach, mark: t.safePrice };
  if (kind === "bold")
    return { price: t.boldPrice + spread * (1 - t.attach), max: 1 - t.attach, mark: t.boldPrice };
  return { price: story.buyPrice, max: 1, mark: story.index / 100 };
}

export function payout(kind: TrancheKind, hits: number, n: number, attach = ATTACH) {
  const pool = hits / n;
  if (kind === "safe") return Math.min(pool, attach);
  if (kind === "bold") return Math.max(pool - attach, 0);
  return pool;
}

export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
export const cents = (p: number) => `${Math.round(p * 100)}¢`;
