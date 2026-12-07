# AiBench

A responsive AI model benchmark explorer with category-specific tiers and a shareable, side-by-side comparison view.

## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Run the production build and focused ranking tests with:

```sh
npm run build
npm test
```

## Data and benchmark limitations

The app fetches the public OpenRouter model catalog directly from `https://openrouter.ai/api/v1/models`; no API key or bundled score snapshot is used. It reads non-null numeric `benchmarks.artificial_analysis` fields returned for each model and attributes those values to Artificial Analysis. Models are ranked only within the selected index. Tiers are relative bands, equal scores remain tied, and missing values are never treated as zero. The comparison view reports wins, ties, and missing values per index without averaging unrelated scales or naming an overall winner. Openness is shown as context, not as a capability benchmark.

The catalog response does not provide per-model benchmark run dates or index versions, and the benchmark fields are not described in OpenRouter's published API schema. “Fetched” therefore means when this app received the catalog response, not when a benchmark was measured. An index can have no reported scores in the current response. The app keeps those categories visible and does not synthesize values.

Other sources were not incorporated: Artificial Analysis says it has no public API; the reviewed LiveBench CSV endpoint was unavailable, and the reviewed LiveCodeBench repository did not provide a current score export. No compatible multi-source score set was verified. We could not verify an explicit reuse license for the benchmark fields; check provider terms before redistributing this data at scale.

## Interface

- A full-bleed GradientASCII horizon opens the benchmark workspace; the live tier list enters below it.
- Search, filter by provider, and sort the current category's reported scores.
- Choose two distinct models from the benchmark view or comparison selectors.
- Compare all available indexes, swap models, and copy a URL that preserves the selected models and view.
- GSAP introduces the hero and reveals the benchmark workspace as it enters view. Reduced-motion and reduced-transparency preferences disable shader animation; a static CSS horizon remains when WebGL is unavailable.

The React Bits GradientASCII component and its license terms are recorded in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).