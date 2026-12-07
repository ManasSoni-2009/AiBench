import { describe, expect, it } from "vitest";
import { parseModelCatalog } from "./openRouter";

describe("model catalog parsing", () => {
  it("keeps valid scores while ignoring malformed models and metric values", () => {
    const fetchedAt = new Date("2026-01-01T00:00:00Z");
    const snapshot = parseModelCatalog(
      {
        data: [
          null,
          { id: "openai/model-a", name: "Model A", benchmarks: { artificial_analysis: {
            intelligence_index: 84,
            coding_index: "90",
            cyber_index: null,
            engineering_index: Number.POSITIVE_INFINITY,
          } } },
          { id: "incomplete/model" },
          { id: "independent-model", name: "Independent" },
          { id: "broken/model", name: "Malformed", benchmarks: { artificial_analysis: "invalid" } },
        ],
      },
      fetchedAt,
    );

    expect(snapshot.models).toEqual([
      {
        id: "openai/model-a",
        name: "Model A",
        provider: "openai",
        scores: { intelligence_index: 84 },
      },
      {
        id: "independent-model",
        name: "Independent",
        provider: "Independent",
        scores: {},
      },
      {
        id: "broken/model",
        name: "Malformed",
        provider: "broken",
        scores: {},
      },
    ]);
    expect(snapshot.invalidValueCount).toBe(2);
    expect(snapshot.fetchedAt).toBe(fetchedAt);
  });

  it("rejects a response without a model list", () => {
    expect(() => parseModelCatalog({ data: null })).toThrow(
      "The model catalog response did not contain a model list.",
    );
  });
});
