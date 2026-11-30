export const LOSS_KEYS = [
  "breakdown",
  "cleansing",
  "changeover",
  "idle",
  "minorStops",
  "speedLoss",
  "qualityLoss",
] as const;

export type LossKey = (typeof LOSS_KEYS)[number];
export type LossMinutes = Record<LossKey, number>;
export type LossPercentages = Record<LossKey, number>;

export function computeLossPercentages(
  lossMinutes: LossMinutes,
  periodMinutes: number,
  lineCount: number,
): LossPercentages {
  const denominator = periodMinutes * lineCount;
  if (!Number.isFinite(denominator) || denominator <= 0) {
    return emptyLossPercentages();
  }

  const percentages = emptyLossPercentages();
  for (const key of LOSS_KEYS) {
    const minutes = lossMinutes[key];
    const percentage = Number.isFinite(minutes)
      ? Math.min(100, Math.max(0, (minutes / denominator) * 100))
      : 0;
    percentages[key] = Math.round(percentage * 100) / 100;
  }
  return percentages;
}

export function formatLossPercent(value: number): string {
  if (!Number.isFinite(value) || value === 0) return "0%";
  if (Math.abs(value) < 0.1) return "<0.1%";
  if (Math.abs(value) < 10) return `${value.toFixed(1)}%`;
  return `${Math.round(value)}%`;
}

function emptyLossPercentages(): LossPercentages {
  return {
    breakdown: 0,
    cleansing: 0,
    changeover: 0,
    idle: 0,
    minorStops: 0,
    speedLoss: 0,
    qualityLoss: 0,
  };
}
