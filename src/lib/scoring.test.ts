import { describe, expect, it } from "vitest";
import type { ModelRecord } from "../data/openRouter";
import { compareScores, groupTiers, rankModels } from "./scoring";

const model = (id: string, score?: number): ModelRecord => ({
  id,
  name: id,
  provider: "test",
  scores: score === undefined ? {} : { intelligence_index: score },
});

describe("benchmark ranking", () => {
  it("keeps tied scores at the same rank and in the same tier", () => {
    const ranked = rankModels(
      [model("alpha", 90), model("beta", 80), model("gamma", 80), model("delta", 10)],
      "intelligence_index",
    );

    expect(ranked.map(({ id, rank, tier }) => [id, rank, tier])).toEqual([
      ["alpha", 1, "S"],
      ["beta", 2, "A"],
      ["gamma", 2, "A"],
      ["delta", 4, "C"],
    ]);
  });

  it("does not promote missing scores into a tier", () => {
    const ranked = rankModels([model("measured", 42), model("unmeasured")], "intelligence_index");

    expect(ranked.map(({ id }) => id)).toEqual(["measured"]);
    expect(groupTiers(ranked).flatMap(({ models: tierModels }) => tierModels.map(({ id }) => id))).toEqual([
      "measured",
    ]);
  });
});

describe("like-for-like comparison", () => {
  it("reports wins, ties, and missing values without treating a missing score as zero", () => {
    expect(compareScores(61, 58)).toBe("left");
    expect(compareScores(58, 61)).toBe("right");
    expect(compareScores(58, 58)).toBe("tie");
    expect(compareScores(undefined, 58)).toBe("no-data");
    expect(compareScores(undefined, null)).toBe("no-data");
  });
});
