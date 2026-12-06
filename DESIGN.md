---
name: AiBench
description: An evidence-first workspace for exploring and comparing AI model benchmarks.
colors:
  ground: "#0c1210"
  ground-raised: "#121b17"
  glass: "rgba(22, 32, 27, 0.78)"
  glass-heavy: "rgba(17, 26, 22, 0.94)"
  ink: "#edf4ee"
  ink-soft: "#c1d0c7"
  ink-muted: "#9cafa4"
  mint: "#bcf2d1"
  mint-ink: "#0e2117"
  lime: "#d9e79b"
  blue: "#a7cfce"
  coral: "#f0ad96"
  line: "rgba(218, 241, 227, 0.1)"
typography:
  display:
    fontFamily: "Instrument Sans Variable, Segoe UI, sans-serif"
    fontSize: "clamp(2.8rem, 5vw, 4.25rem)"
    fontWeight: 620
    lineHeight: 0.98
    letterSpacing: "-0.06em"
  body:
    fontFamily: "Instrument Sans Variable, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Instrument Sans Variable, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
  measurement:
    fontFamily: "IBM Plex Mono, monospace"
rounded:
  sm: "10px"
  md: "17px"
  lg: "26px"
  pill: "999px"
spacing:
  sm: "8px"
  md: "13px"
  lg: "18px"
  xl: "26px"
components:
  glass-panel:
    backgroundColor: "{colors.glass}"
    rounded: "{rounded.lg}"
  primary-action:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.mint-ink}"
    rounded: "{rounded.sm}"
---

# Design System: AiBench

## Overview

**Creative North Star: “Evidence in a quiet glass lab.”**

AiBench is a calm, high-density research instrument. Its dark graphite ground and restrained mint highlights make benchmark values easy to scan, while translucent surfaces add spatial depth without competing with the data. Instrument Sans gives the interface a distinctive, quietly editorial voice; IBM Plex Mono makes measurements easy to compare.

The visual system reinforces the product's core promise: each score belongs to a specific index, missing values remain visibly missing, and comparisons do not collapse into one overall rank.

**Key Characteristics:**
- Measured, evidence-first copy and hierarchy.
- Glass used to distinguish structural surfaces, not as decoration.
- Mint for active states and actions; coral for errors.
- Motion is brief, interruptible by navigation, and removed for reduced-motion preferences.

## Colors

The palette stays near-black and botanical, with cool neutrals for legibility and a small set of data accents.

### Primary
- **Signal Mint** (`#bcf2d1`): Selected categories, links, focus accents, and primary actions.
- **Dark Mint Ink** (`#0e2117`): Text on the mint primary action.

### Secondary
- **Quiet Lime** (`#d9e79b`): Background shader highlight; keep it atmospheric.
- **Glacier Blue** (`#a7cfce`): Supporting data accent where a distinct cool cue is needed.
- **Soft Coral** (`#f0ad96`): Errors and source failures, never ordinary score decoration.

### Neutral
- **Graphite Ground** (`#0c1210`): Page background.
- **Raised Graphite** (`#121b17`): Recessed and raised structural regions.
- **Glass Surface** (`rgba(22, 32, 27, 0.78)`): Primary translucent panels.
- **Heavy Glass** (`rgba(17, 26, 22, 0.94)`): Dense or high-contrast controls.
- **Primary Ink** (`#edf4ee`): Headings and key values.
- **Soft Ink** (`#c1d0c7`): Supporting content.
- **Muted Ink** (`#9cafa4`): Secondary labels and metadata.
- **Fine Divider** (`rgba(218, 241, 227, 0.1)`): Subtle panel and row separation.

### Named Rules
**The One Index Rule.** Color and tier position never imply a universal model winner; show results only in the index that produced them.

## Typography

**Display Font:** Instrument Sans Variable  
**Body Font:** Instrument Sans Variable  
**Label/Mono Font:** IBM Plex Mono for measurement-adjacent numerals

**Character:** Instrument Sans is precise and open at dense UI sizes. Larger headings use tight tracking and compact line-height; IBM Plex Mono gives measurement numerals a distinct, functional voice.

### Hierarchy
- **Display** (620, `clamp(2.8rem, 5vw, 4.25rem)`, `0.98` line-height): Main page heading.
- **Headline** (600, `clamp(1.7rem, 3vw, 2.45rem)`, `1.08` line-height): Comparison page heading.
- **Title** (550–600, `19–20px`, `1.2` line-height): Section and panel headings.
- **Body** (400, `15px`, `1.55` line-height): Explanations and primary content.
- **Label** (500, `12–13px`, `1.4` line-height): Filters, metadata, table labels, and source details.

## Layout

The desktop workspace uses a fluid container capped at `1512px`, with a broad benchmark column beside a narrower comparison dock. At `820px` and below, the workspace becomes one column with the benchmark list before the comparison dock. At desktop widths, category tabs wrap within the benchmark column; on narrower screens they remain horizontally scrollable. At `600px` and below, controls and comparison selectors stack.

Keep related controls close to the data they affect. Search, provider filter, and sort stay together above the selected index. Comparison controls and their per-index results share one continuous surface. Content uses compact row density, with larger gaps between sections than within controls.

## Elevation & Depth

Depth is a hybrid of tonal layering and soft, offset shadows. Translucency is reserved for floating navigation and workspace panels, backed by blur and saturation; it should never reduce score or label contrast. The Threads shader is masked behind the first viewport and has a static fallback. Reduced transparency replaces blurred glass with opaque graphite.

### Shadow Vocabulary
- **Structural float** (`0 24px 72px rgba(0, 0, 0, 0.34)`): Large panel separation from the page ground.
- **Navigation float** (`0 10px 32px rgba(0, 0, 0, 0.18)`): Sticky masthead lift.

## Shapes

Panels use a generous `26px` radius; controls and compact surfaces use `10–17px`. Category chips and small indicators use pill radii. Borders stay thin and low-contrast except for focus, selected, or error states. Use clean rounded geometry; avoid decorative nested cards.

## Components

### Buttons and controls
- **Primary action:** Mint surface with dark mint ink, `10px` radius, clear disabled state, and a short press response.
- **Secondary actions:** Dark translucent surface, quiet border, and mint-tinted hover/focus state.
- **Inputs and selects:** Near-opaque graphite controls with visible labels and a distinct focus ring; never rely on placeholder text as the accessible name.
- **Category tabs:** Desktop chips wrap; at narrow widths they scroll horizontally. Keep a clear selected state, reported-score count, arrow-key navigation, and a `44px` minimum touch height. A missing count is a dash, not zero.

### Benchmark rows
- **Tier bands:** Group by relative rank within the selected index. Preserve ties and the original source score.
- **Model rows:** Keep rank, provider, name, score, and compare action in a stable scan order. On narrow screens, visually compact the action but preserve its descriptive accessible name.
- **Touch targets:** Keep primary row actions, navigation, and comparison controls at least `44px` tall on touch layouts.

### Comparison
- **Model selectors:** Two distinct model options; selection and swap update the comparison state.
- **Results:** Report each index independently as a win, tie, or no-data result. Never aggregate into one score or overall winner.
- **Sharing:** The comparison URL carries the selected model IDs and current index so the state can be restored.

## Do's and Don'ts

- Do show the source and response-fetch time near the data.
- Do distinguish fetch time from measurement time; disclose missing benchmark dates and versions.
- Do preserve missing values, ties, index identity, and source attribution.
- Do use a solid fallback when WebGL is unavailable and honor reduced-motion, reduced-transparency, and high-contrast preferences.
- Don't describe catalog receipt time as a benchmark update date.
- Don't combine unlike index scales, rank missing values as zero, or imply an overall winner.
- Don't add scores from an unverified source or invent values for empty categories.
- Don't place shader detail or translucent layers behind dense score text.
