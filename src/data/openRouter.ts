import { METRICS, OPENROUTER_MODELS_URL, type MetricKey } from "./metrics";

export interface ModelRecord {
  id: string;
  name: string;
  provider: string;
  description?: string;
  contextLength?: number;
  scores: Partial<Record<MetricKey, number>>;
}

export interface CatalogSnapshot {
  models: ModelRecord[];
  fetchedAt: Date;
  invalidValueCount: number;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export function parseModelCatalog(payload: unknown, fetchedAt = new Date()): CatalogSnapshot {
  const modelList = asRecord(payload)?.data;
  if (!Array.isArray(modelList)) {
    throw new Error("The model catalog response did not contain a model list. Try again later.");
  }

  let invalidValueCount = 0;
  const models = modelList.flatMap((entry): ModelRecord[] => {
    const model = asRecord(entry);
    if (!model || typeof model.id !== "string" || typeof model.name !== "string") return [];

    const benchmarkData = asRecord(model.benchmarks);
    const rawScores = asRecord(benchmarkData?.artificial_analysis) ?? {};
    const scores: Partial<Record<MetricKey, number>> = {};
    for (const { key } of METRICS) {
      if (!(key in rawScores) || rawScores[key] === null || rawScores[key] === undefined) continue;

      const value = rawScores[key];
      if (typeof value !== "number" || !Number.isFinite(value)) {
        invalidValueCount += 1;
        continue;
      }

      scores[key] = value;
    }

    const id = model.id;
    return [
      {
        id,
        name: model.name,
        provider: id.includes("/") ? id.slice(0, id.indexOf("/")) : "Independent",
        ...(typeof model.description === "string" ? { description: model.description } : {}),
        ...(typeof model.context_length === "number" ? { contextLength: model.context_length } : {}),
        scores,
      },
    ];
  });

  return { models, fetchedAt, invalidValueCount };
}

export async function fetchModelCatalog(signal?: AbortSignal): Promise<CatalogSnapshot> {
  const response = await fetch(OPENROUTER_MODELS_URL, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`The OpenRouter model catalog returned ${response.status}. Try refreshing the source.`);
  }

  const payload: unknown = await response.json();
  return parseModelCatalog(payload);
}
