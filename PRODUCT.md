# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + TypeScript (user-directed); Vite (selected for this greenfield app).

## Users

Inferred: people researching and comparing AI models for work, development, or evaluation.

## Product Purpose

Help visitors explore model benchmark results by category and compare two models using only like-for-like measurements.

## Positioning

Benchmark evidence stays attached to its source, scale, and available freshness information. The product does not collapse unrelated metrics into a universal score or present missing measurements as zero.

## Operating Context

Visitors browse model results, search and filter the tier list, then compare two selected models across available categories. The product is web-first and responsive.

## Capabilities and Constraints

- Provide category-specific tiers and a two-model comparison with search, filters, swapping, shareable state, and win/tie/no-data outcomes.
- Fetch publicly accessible benchmark/model data without an API key; show source, retrieval time, and missing source measurement dates.
- Keep each metric on its source-defined scale. Do not rank across different benchmarks as though they were interchangeable.
- Source terms and data freshness may be incomplete; disclose that rather than implying an official update time.
- Deployment target and future data-provider integrations remain undecided.

## Brand Commitments

The user requested an Apple-inspired liquid-glass visual system, GSAP motion, a React Bits background shader, and support for reduced motion and reduced transparency.

## Evidence on Hand

- The OpenRouter public models endpoint responds without credentials and permits browser CORS. Its live response includes non-null `benchmarks.artificial_analysis` index values, but the public API documentation does not describe that benchmark field.
- Artificial Analysis publicly documents its index categories and versions, while its leaderboard states that it has no publicly available API. The OpenRouter API response does not provide per-score measurement dates or a benchmark-data reuse license.
- Other checked sources were not suitable for current scores: the legacy LiveBench page's referenced CSV URL returned 404, and LiveCodeBench's repository documents releases only through April 2025 without a public score export in the repository.

## Product Principles

- Preserve score provenance and source scales.
- Treat missing data as unknown, never as a low score.
- Make comparisons useful without implying universal winners.
- Keep model exploration accessible across input, motion, and transparency preferences.

## Accessibility & Inclusion

Support keyboard operation and visible focus, responsive layouts, reduced motion, reduced transparency, and clear text alternatives for data states.
