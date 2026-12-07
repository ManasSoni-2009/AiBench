import type { MetricKey } from "../data/metrics";
import type { ModelRecord } from "../data/openRouter";

export type TierKey = "S" | "A" | "B" | "C";

export interface RankedModel extends ModelRecord {
  score: number;
  rank: number;
  tier: TierKey;
}

export interface TierGroup {
  key: TierKey;
  title: string;
  range: string;
  models: RankedModel[];
}

const TIER_ORDER: Array<Pick<TierGroup, "key" | "title" | "range">> = [
  { key: "S", title: "Standout", range: "Top 10%" },
  { key: "A", title: "Leading", range: "Next 20%" },
  { key: "B", title: "Competitive", range: "Next 30%" },
  { key: "C", title: "Measured", range: "Remaining" },
];

export function getTierForRank(rankIndex: number, modelCount: number): TierKey {
  const relativePosition = rankIndex / Math.max(modelCount, 1);
  if (relativePosition < 0.1) return "S";
  if (relativePosition < 0.3) return "A";
  if (relativePosition < 0.6) return "B";
  return "C";
}

export function rankModels(models: ModelRecord[], metric: MetricKey): RankedModel[] {
  const scored = models
    .flatMap((model) => {
      const score = model.scores[metric];
      return typeof score === "number" && Number.isFinite(score) ? [{ ...model, score }] : [];
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  const ranks = new Map<number, number>();
  scored.forEach((model, index) => {
    if (!ranks.has(model.score)) ranks.set(model.score, index);
  });

  return scored.map((model) => {
    const rankIndex = ranks.get(model.score) ?? 0;
    return {
      ...model,
      rank: rankIndex + 1,
      tier: getTierForRank(rankIndex, scored.length),
    };
  });
}

export function groupTiers(models: RankedModel[]): TierGroup[] {
  return TIER_ORDER.flatMap((tier) => {
    const tierModels = models.filter((model) => model.tier === tier.key);
    return tierModels.length ? [{ ...tier, models: tierModels }] : [];
  });
}

export type ComparisonOutcome = "left" | "right" | "tie" | "no-data";

export function compareScores(
  leftScore: number | null | undefined,
  rightScore: number | null | undefined,
): ComparisonOutcome {
  if (typeof leftScore !== "number" || typeof rightScore !== "number") return "no-data";
  if (leftScore === rightScore) return "tie";
  return leftScore > rightScore ? "left" : "right";
}

export function metricAvailability(
  models: ModelRecord[],
  metric: MetricKey,
): { scored: number; total: number } {
  return {
    scored: models.filter((model) => typeof model.scores[metric] === "number").length,
    total: models.length,
  };
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}
