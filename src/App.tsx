import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  RefreshCw,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { fetchModelCatalog, type CatalogSnapshot, type ModelRecord } from "./data/openRouter";
import {
  METRICS,
  OPENROUTER_MODELS_PAGE,
  type MetricKey,
} from "./data/metrics";
import {
  compareScores,
  formatScore,
  groupTiers,
  metricAvailability,
  rankModels,
  type ComparisonOutcome,
  type TierGroup,
} from "./lib/scoring";
import GradientASCIIBackground from "./components/GradientASCIIBackground";

gsap.registerPlugin(ScrollTrigger);

type ViewName = "tiers" | "compare";

interface LocationState {
  view: ViewName;
  metric: MetricKey;
  leftId: string;
  rightId: string;
}

const DEFAULT_METRIC = METRICS[0].key;

function readLocationState(): LocationState {
  const params = new URLSearchParams(window.location.search);
  const metric = METRICS.find((item) => item.key === params.get("metric"))?.key ?? DEFAULT_METRIC;
  const leftId = params.get("left") ?? "";
  const requestedRightId = params.get("right") ?? "";
  return {
    view: params.get("view") === "compare" ? "compare" : "tiers",
    metric,
    leftId,
    rightId: requestedRightId === leftId ? "" : requestedRightId,
  };
}

function useMediaPreference(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const preference = window.matchMedia(query);
    const update = () => setMatches(preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, [query]);

  return matches;
}

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

function getProviderMark(provider: string): string {
  const words = provider.split(/[-_ ]+/).filter(Boolean);
  return words.length > 1
    ? `${words[0][0]}${words[1][0]}`.toUpperCase()
    : provider.slice(0, 2).toUpperCase();
}

function scoreFor(model: ModelRecord | undefined, metric: MetricKey): number | undefined {
  return model?.scores[metric];
}

function outcomeCopy(
  result: ComparisonOutcome,
  leftScore: number | undefined,
  rightScore: number | undefined,
  leftName: string,
  rightName: string,
): string {
  if (result === "left") return `${leftName} ahead`;
  if (result === "right") return `${rightName} ahead`;
  if (result === "tie") return "Tie";
  if (leftScore !== undefined) return `${rightName} not reported`;
  if (rightScore !== undefined) return `${leftName} not reported`;
  return "No reported values";
}

function ModelSelect({
  label,
  value,
  models,
  excludedId,
  onChange,
}: {
  label: string;
  value: string;
  models: ModelRecord[];
  excludedId?: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="model-select">
      <span>{label}</span>
      <span className="select-control">
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">Choose a model</option>
          {models.map((model) => (
            <option key={model.id} value={model.id} disabled={model.id === excludedId}>
              {model.name} · {model.provider}
            </option>
          ))}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </span>
    </label>
  );
}

function SourceDisclosure({
  fetchedAt,
  expanded,
  onToggle,
  className = "",
}: {
  fetchedAt: Date | null;
  expanded: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <section className={["source-disclosure", className, expanded ? "is-open" : ""].filter(Boolean).join(" ")}>
      <button
        className="source-disclosure-toggle"
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        <span className="source-disclosure-title">
          <CircleHelp size={16} aria-hidden="true" />
          About these numbers
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {expanded ? (
        <div className="source-details">
          <p>
            Model names and benchmark values come from the{" "}
            <a href={OPENROUTER_MODELS_PAGE} target="_blank" rel="noreferrer">
              OpenRouter public model catalog
            </a>
            . The benchmark fields are attributed in that response to{" "}
            <a href="https://artificialanalysis.ai/indexes" target="_blank" rel="noreferrer">
              Artificial Analysis indexes
            </a>
            . We show the returned values as-is and compare models only within the same index.
          </p>
          <p>
            The catalog updates continuously and its response may be cached for up to two minutes.
            “Fetched” is when this page received the response, not the benchmark run date. The feed
            does not include per-model measurement dates or index versions, and the benchmark fields
            are not described in the published API schema. Missing values stay missing; this page
            does not calculate an overall winner or combine indexes.
          </p>
          <p>
            We could not verify an explicit reuse license for the benchmark fields. This preview
            links back to the data providers and does not bundle a score snapshot. Confirm the
            providers’ terms before redistributing this data at scale.
          </p>
          {fetchedAt ? (
            <p className="source-fetch-time">Latest response received {formatTime(fetchedAt)}.</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function TierBand({
  group,
  expanded,
  selectedIds,
  onToggleExpand,
  onAddModel,
}: {
  group: TierGroup;
  expanded: boolean;
  selectedIds: string[];
  onToggleExpand: () => void;
  onAddModel: (id: string) => void;
}) {
  const visibleModels = expanded ? group.models : group.models.slice(0, 6);
  const hiddenCount = group.models.length - visibleModels.length;

  return (
    <section className={`tier-band tier-${group.key.toLowerCase()}`}>
      <header className="tier-band-heading">
        <span className="tier-rank" aria-hidden="true">{group.key}</span>
        <span className="tier-band-title">
          <strong>{group.title}</strong>
          <small>{group.range} in this index</small>
        </span>
        <span className="tier-count">{group.models.length} models</span>
      </header>
      <ol className="model-list">
        {visibleModels.map((model) => {
          const alreadySelected = selectedIds.includes(model.id);
          const actionLabel = alreadySelected
            ? "Added"
            : selectedIds.length === 0
              ? "Add A"
              : selectedIds.length === 1
                ? "Add B"
                : "Replace B";
          return (
            <li className="model-row" key={model.id}>
              <span className="model-rank">#{model.rank}</span>
              <span className="provider-mark" aria-hidden="true">
                {getProviderMark(model.provider)}
              </span>
              <span className="model-identity">
                <strong title={model.name}>{model.name}</strong>
                <span title={model.id}>{model.provider}</span>
              </span>
              <span className="model-score">
                <strong>{formatScore(model.score)}</strong>
                <span>index</span>
              </span>
              <button
                type="button"
                className={`row-action ${alreadySelected ? "is-selected" : ""}`}
                disabled={alreadySelected}
                onClick={() => onAddModel(model.id)}
                aria-label={alreadySelected ? `${model.name} is already selected` : `${actionLabel} for ${model.name}`}
              >
                {alreadySelected ? <Check size={14} aria-hidden="true" /> : <ArrowRight size={14} aria-hidden="true" />}
                <span>{actionLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {group.models.length > 6 ? (
        <button className="show-more" type="button" onClick={onToggleExpand}>
          {hiddenCount > 0 ? `Show ${hiddenCount} more` : "Show fewer"}
          <ChevronDown className={expanded ? "rotate-chevron" : ""} size={14} aria-hidden="true" />
        </button>
      ) : null}
    </section>
  );
}

function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [locationState, setLocationState] = useState(readLocationState);
  const [snapshot, setSnapshot] = useState<CatalogSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("score-desc");
  const [expandedTiers, setExpandedTiers] = useState<string[]>([]);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const reducedMotion = useMediaPreference("(prefers-reduced-motion: reduce)");
  const reducedTransparency = useMediaPreference("(prefers-reduced-transparency: reduce)");

  const updateLocationState = useCallback((patch: Partial<LocationState>) => {
    setLocationState((current) => {
      const next = { ...current, ...patch };
      const url = new URL(window.location.href);
      if (next.view === "compare") url.searchParams.set("view", "compare");
      else url.searchParams.delete("view");
      if (next.metric !== DEFAULT_METRIC || next.view === "compare") {
        url.searchParams.set("metric", next.metric);
      } else {
        url.searchParams.delete("metric");
      }
      if (next.leftId) url.searchParams.set("left", next.leftId);
      else url.searchParams.delete("left");
      if (next.rightId) url.searchParams.set("right", next.rightId);
      else url.searchParams.delete("right");
      window.history.replaceState({}, "", url);
      return next;
    });
  }, []);

  useEffect(() => {
    const restoreFromUrl = () => setLocationState(readLocationState());
    window.addEventListener("popstate", restoreFromUrl);
    return () => window.removeEventListener("popstate", restoreFromUrl);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  }, [locationState.view, reducedMotion]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchModelCatalog(controller.signal)
      .then((result) => setSnapshot(result))
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "The model catalog request failed.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [refreshVersion]);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "expo.out" } });
      timeline.fromTo(".masthead", { y: -10, autoAlpha: 0, filter: "blur(4px)" }, {
        y: 0,
        autoAlpha: 1,
        filter: "blur(0px)",
        duration: 0.6,
      });

      if (locationState.view === "tiers") {
        timeline
          .fromTo(".hero-copy", { y: 24, autoAlpha: 0, filter: "blur(8px)" }, {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 0.9,
          }, "-=0.28")
          .fromTo(".hero-leader-card", { y: 18, autoAlpha: 0, filter: "blur(6px)" }, {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 0.82,
          }, "-=0.58")
          .fromTo(".hero-scroll-cue", { autoAlpha: 0 }, {
            autoAlpha: 1,
            duration: 0.4,
          }, "-=0.3");

        gsap.utils.toArray<HTMLElement>(".scroll-reveal").forEach((element) => {
          gsap.fromTo(element, { y: 18, autoAlpha: 0, filter: "blur(4px)" }, {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 0.78,
            ease: "expo.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
              once: true,
            },
          });
        });
      } else {
        timeline.fromTo(".comparison-view", { y: 16, autoAlpha: 0, filter: "blur(6px)" }, {
          y: 0,
          autoAlpha: 1,
          filter: "blur(0px)",
          duration: 0.78,
        }, "-=0.2");
      }
    }, rootRef);
    return () => context.revert();
  }, [locationState.view, reducedMotion]);

  const models = snapshot?.models ?? [];
  const allProviders = useMemo(
    () => [...new Set(models.map((model) => model.provider))].sort((a, b) => a.localeCompare(b)),
    [models],
  );
  const available = useMemo(
    () => metricAvailability(models, locationState.metric),
    [locationState.metric, models],
  );
  const rankedModels = useMemo(
    () => rankModels(models, locationState.metric),
    [locationState.metric, models],
  );
  const filteredRanked = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return rankedModels
      .filter((model) => providerFilter === "all" || model.provider === providerFilter)
      .filter((model) =>
        normalizedSearch
          ? `${model.name} ${model.id} ${model.provider}`.toLocaleLowerCase().includes(normalizedSearch)
          : true,
      )
      .sort((a, b) => {
        if (sortOrder === "score-asc") return a.score - b.score || a.name.localeCompare(b.name);
        if (sortOrder === "name") return a.name.localeCompare(b.name);
        return b.score - a.score || a.name.localeCompare(b.name);
      });
  }, [providerFilter, rankedModels, search, sortOrder]);
  const tierGroups = useMemo(() => groupTiers(filteredRanked), [filteredRanked]);
  const leftModel = models.find((model) => model.id === locationState.leftId);
  const rightModel = models.find((model) => model.id === locationState.rightId);
  const selectedIds = [locationState.leftId, locationState.rightId].filter(Boolean);
  const currentMetric = METRICS.find((metric) => metric.key === locationState.metric) ?? METRICS[0];
  const leaderModel = rankedModels[0];

  const addModelToComparison = (id: string) => {
    if (!locationState.leftId) {
      updateLocationState({ leftId: id });
      return;
    }
    if (!locationState.rightId && locationState.leftId !== id) {
      updateLocationState({ rightId: id, view: "compare" });
      return;
    }
    if (locationState.leftId !== id) updateLocationState({ rightId: id, view: "compare" });
  };

  const selectLeftModel = (id: string) => {
    updateLocationState({
      leftId: id,
      ...(id && id === locationState.rightId ? { rightId: "" } : {}),
    });
  };

  const selectRightModel = (id: string) => {
    updateLocationState({
      rightId: id,
      ...(id && id === locationState.leftId ? { leftId: "" } : {}),
    });
  };

  const toggleTier = (key: string) => {
    setExpandedTiers((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  const copyComparisonLink = async () => {
    if (!leftModel || !rightModel) return;

    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("view", "compare");
    shareUrl.searchParams.set("metric", locationState.metric);
    if (locationState.leftId) shareUrl.searchParams.set("left", locationState.leftId);
    else shareUrl.searchParams.delete("left");
    if (locationState.rightId) shareUrl.searchParams.set("right", locationState.rightId);
    else shareUrl.searchParams.delete("right");

    try {
      await navigator.clipboard.writeText(shareUrl.toString());
      setCopied(true);
      setShareNotice("Comparison link copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setShareNotice("Clipboard unavailable. Copy the comparison URL from your address bar.");
    }
  };

  const rootClassName = [
    "app-shell",
    reducedTransparency ? "reduced-transparency" : "",
    reducedMotion ? "reduced-motion" : "",
  ].filter(Boolean).join(" ");

  return (
    <div ref={rootRef} className={rootClassName}>
      {locationState.view === "tiers" ? (
        <GradientASCIIBackground enabled={!reducedMotion && !reducedTransparency} />
      ) : null}
      <div className={`app-content ${locationState.view === "compare" ? "comparison-shell" : ""}`}>
        <header className="masthead">
          <a className="brand" href="/" aria-label="AiBench home" onClick={(event) => {
            event.preventDefault();
            updateLocationState({ view: "tiers" });
          }}>
            <span className="brand-symbol" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>AiBench</span>
          </a>
          <nav className="primary-nav" aria-label="Main navigation">
            <button
              type="button"
              className={locationState.view === "tiers" ? "nav-link is-active" : "nav-link"}
              aria-current={locationState.view === "tiers" ? "page" : undefined}
              onClick={() => updateLocationState({ view: "tiers" })}
            >
              Benchmarks
            </button>
            <button
              type="button"
              className={locationState.view === "compare" ? "nav-link is-active" : "nav-link"}
              aria-current={locationState.view === "compare" ? "page" : undefined}
              onClick={() => updateLocationState({ view: "compare" })}
            >
              VS compare
            </button>
          </nav>
          <div className="masthead-status" aria-live="polite">
            <span className={`status-pip ${error ? "is-error" : snapshot ? "is-live" : ""}`} aria-hidden="true" />
            <span>
              {error
                ? snapshot ? "Refresh failed" : "Source offline"
                : loading ? snapshot ? "Refreshing source" : "Connecting to source"
                  : snapshot ? "Source connected" : "Source offline"}
            </span>
            <button
              className="icon-button refresh-button"
              type="button"
              onClick={() => setRefreshVersion((version) => version + 1)}
              aria-label={loading ? "Refresh benchmark data" : "Refresh benchmark data"}
              title="Refresh source data"
            >
              <RefreshCw className={loading ? "is-spinning" : ""} size={16} aria-hidden="true" />
            </button>
          </div>
        </header>

        <main>
          {locationState.view === "tiers" ? (
            <section className="intro" aria-labelledby="hero-heading">
              <div className="hero-copy">
                <h1 id="hero-heading">Models don’t fit on one leaderboard.</h1>
                <p>
                  Explore reported scores across separate benchmark indexes. Compare two models on
                  the same measures—without inventing a universal winner.
                </p>
                <div className="hero-actions">
                  <button
                    className="hero-primary-action"
                    type="button"
                    onClick={() => document.getElementById("rankings")?.scrollIntoView({
                      behavior: reducedMotion ? "auto" : "smooth",
                    })}
                  >
                    Explore benchmark tiers
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                  <button
                    className="hero-secondary-action"
                    type="button"
                    onClick={() => updateLocationState({ view: "compare" })}
                  >
                    Compare two models
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <aside className="hero-leader-card" aria-label="Leading model in the selected index" aria-live="polite">
                <div className="leader-card-top">
                  <span className="leader-card-label">Current index</span>
                  <span className={`leader-card-status ${error ? "is-error" : snapshot ? "is-live" : ""}`}>
                    <span className="status-pip" aria-hidden="true" />
                    {error ? snapshot ? "Refresh failed" : "Source offline" : loading ? "Loading source" : "Source connected"}
                  </span>
                </div>
                <div className="leader-card-index">
                  <strong>{currentMetric.label}</strong>
                  <span>Artificial Analysis</span>
                </div>
                {leaderModel ? (
                  <div className="leader-card-model">
                    <div className="leader-card-identity">
                      <span>Top reported</span>
                      <strong>{leaderModel.name}</strong>
                      <small>{leaderModel.provider}</small>
                    </div>
                    <div className="leader-card-score">
                      <strong>{formatScore(leaderModel.score)}</strong>
                      <span>index score</span>
                    </div>
                  </div>
                ) : (
                  <div className="leader-card-empty" role="status">
                    <strong>{loading ? "Waiting for the live catalog" : "No score reported"}</strong>
                    <span>
                      {loading
                        ? "The leading model appears when a source response is available."
                        : error
                          ? "Retry the catalog from the control in the navigation."
                          : `No values are reported for ${currentMetric.label}.`}
                    </span>
                  </div>
                )}
                <div className="leader-card-footer">
                  <span>
                    {snapshot ? `Response received ${formatTime(snapshot.fetchedAt)}` : "No catalog response yet"}
                  </span>
                  <a href={OPENROUTER_MODELS_PAGE} target="_blank" rel="noreferrer">
                    OpenRouter source
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </aside>
              <button
                type="button"
                className="hero-scroll-cue"
                onClick={() => document.getElementById("rankings")?.scrollIntoView({
                  behavior: reducedMotion ? "auto" : "smooth",
                })}
              >
                <span className="scroll-cue-line" aria-hidden="true" />
                Scroll to explore
                <ChevronDown size={15} aria-hidden="true" />
              </button>
            </section>
          ) : null}

          {error ? (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setRefreshVersion((version) => version + 1)}>
                Retry source
                <RefreshCw size={14} aria-hidden="true" />
              </button>
            </div>
          ) : null}

          {locationState.view === "tiers" ? (
            <div className="workspace-grid" id="rankings">
              <section className="workbench-column" aria-labelledby="explore-heading">
                <div className="section-heading scroll-reveal">
                  <div>
                    <h2 id="explore-heading">Explore by category</h2>
                    <p>Each list is ranked only within its selected index.</p>
                  </div>
                  <span className="source-chip">
                    <span className="source-chip-dot" />
                    Artificial Analysis
                  </span>
                </div>

                <div className="metric-tabs scroll-reveal" role="tablist" aria-label="Benchmark categories">
                  {METRICS.map((metric, index) => {
                    const count = metricAvailability(models, metric.key).scored;
                    return (
                      <button
                        key={metric.key}
                        type="button"
                        role="tab"
                        id={`metric-tab-${metric.key}`}
                        aria-controls="selected-index-panel"
                        aria-selected={locationState.metric === metric.key}
                        tabIndex={locationState.metric === metric.key ? 0 : -1}
                        className={locationState.metric === metric.key ? "metric-tab is-active" : "metric-tab"}
                        onKeyDown={(event) => {
                          let nextIndex: number | undefined;
                          if (event.key === "ArrowRight") nextIndex = (index + 1) % METRICS.length;
                          else if (event.key === "ArrowLeft") nextIndex = (index - 1 + METRICS.length) % METRICS.length;
                          else if (event.key === "Home") nextIndex = 0;
                          else if (event.key === "End") nextIndex = METRICS.length - 1;
                          if (nextIndex === undefined) return;

                          event.preventDefault();
                          const nextMetric = METRICS[nextIndex];
                          updateLocationState({ metric: nextMetric.key });
                          setExpandedTiers([]);
                          document.getElementById(`metric-tab-${nextMetric.key}`)?.focus();
                        }}
                        onClick={() => {
                          updateLocationState({ metric: metric.key });
                          setExpandedTiers([]);
                        }}
                      >
                        <span>{metric.label}</span>
                        <span className={count ? "metric-count" : "metric-count is-empty"}>
                          {count || "—"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="filters-bar scroll-reveal">
                  <label className="search-field">
                    <Search size={16} aria-hidden="true" />
                    <span className="visually-hidden">Search models</span>
                    <input
                      type="search"
                      value={search}
                      placeholder="Find a model"
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    {search ? (
                      <button
                        type="button"
                        className="clear-search"
                        onClick={() => setSearch("")}
                        aria-label="Clear model search"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    ) : null}
                  </label>
                  <label className="filter-field">
                    <SlidersHorizontal size={15} aria-hidden="true" />
                    <span className="visually-hidden">Filter by provider</span>
                    <select value={providerFilter} onChange={(event) => setProviderFilter(event.target.value)}>
                      <option value="all">All providers</option>
                      {allProviders.map((provider) => (
                        <option key={provider} value={provider}>{provider}</option>
                      ))}
                    </select>
                    <ChevronDown size={13} aria-hidden="true" />
                  </label>
                  <label className="sort-field">
                    <span className="visually-hidden">Sort models within tiers</span>
                    <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                      <option value="score-desc">Highest within tier</option>
                      <option value="score-asc">Lowest within tier</option>
                      <option value="name">Name A–Z within tier</option>
                    </select>
                    <ChevronDown size={13} aria-hidden="true" />
                  </label>
                </div>

                <section
                  className="benchmark-board scroll-reveal"
                  id="selected-index-panel"
                  role="tabpanel"
                  aria-labelledby={`metric-tab-${locationState.metric}`}
                >
                  <div className="benchmark-board-heading">
                    <div>
                      <h3 id="selected-index-heading">{currentMetric.label}</h3>
                    </div>
                    <span className="coverage-label">
                      {loading && !snapshot ? "Loading" : `${available.scored} / ${available.total} reported`}
                    </span>
                  </div>
                  <p className="index-description">{currentMetric.description}</p>

                  {loading && !snapshot ? (
                    <div className="loading-state" role="status" aria-label="Loading model benchmark results">
                      <span className="loading-line" />
                      <span className="loading-line" />
                      <span className="loading-line" />
                    </div>
                  ) : null}

                  {!loading && !snapshot ? (
                    <div className="empty-state" role="status">
                      <strong>Scores are unavailable right now</strong>
                      <span>The public model catalog did not load, so nothing can be ranked.</span>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => setRefreshVersion((version) => version + 1)}
                      >
                        Retry source
                      </button>
                    </div>
                  ) : null}

                  {snapshot && available.total === 0 ? (
                    <div className="empty-state" role="status">
                      <strong>No models in the current response</strong>
                      <span>The catalog returned a model list with no usable model entries.</span>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => setRefreshVersion((version) => version + 1)}
                      >
                        Retry source
                      </button>
                    </div>
                  ) : null}

                  {snapshot && available.total > 0 && available.scored === 0 ? (
                    <div className="empty-state" role="status">
                      <strong>No public scores in this feed</strong>
                      <span>
                        This index is recognized, but the current model response contains no reported
                        values for it. Nothing is ranked here.
                      </span>
                    </div>
                  ) : null}

                  {snapshot && available.scored > 0 && filteredRanked.length === 0 ? (
                    <div className="empty-state" role="status">
                      <strong>No matches</strong>
                      <span>Try another model name or provider, or clear the current filters.</span>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() => {
                          setSearch("");
                          setProviderFilter("all");
                        }}
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : null}

                  {snapshot && available.scored > 0 && filteredRanked.length > 0 ? (
                    <div className="tier-list">
                      {tierGroups.map((group) => (
                        <TierBand
                          key={group.key}
                          group={group}
                          expanded={expandedTiers.includes(group.key)}
                          selectedIds={selectedIds}
                          onToggleExpand={() => toggleTier(group.key)}
                          onAddModel={addModelToComparison}
                        />
                      ))}
                    </div>
                  ) : null}

                  {snapshot?.invalidValueCount ? (
                    <p className="data-warning" role="status">
                      {snapshot.invalidValueCount} malformed value{snapshot.invalidValueCount === 1 ? "" : "s"} were
                      excluded from the index lists.
                    </p>
                  ) : null}

                  <p className="tier-method-note">
                    Tier bands are relative to models with a reported value in this index. The exact
                    source score is kept; equal scores stay together. This grouping is not a new
                    benchmark score.
                  </p>
                </section>

                <SourceDisclosure
                  className="scroll-reveal"
                  fetchedAt={snapshot?.fetchedAt ?? null}
                  expanded={sourcesExpanded}
                  onToggle={() => setSourcesExpanded((value) => !value)}
                />
              </section>

              <aside className="compare-dock scroll-reveal" aria-labelledby="dock-heading">
                <div className="dock-heading-row">
                  <div>
                    <h2 id="dock-heading">Build a comparison</h2>
                  </div>
                  <ArrowLeftRight size={18} aria-hidden="true" />
                </div>
                <p className="dock-intro">
                  Choose any two models. Each index gets its own result; there is no combined winner.
                </p>
                <div className="dock-selectors">
                  <ModelSelect
                    label="Model A"
                    value={locationState.leftId}
                    models={models}
                    excludedId={locationState.rightId}
                    onChange={selectLeftModel}
                  />
                  <div className="versus-mark" aria-hidden="true">VS</div>
                  <ModelSelect
                    label="Model B"
                    value={locationState.rightId}
                    models={models}
                    excludedId={locationState.leftId}
                    onChange={selectRightModel}
                  />
                </div>
                <div className="dock-summary" aria-live="polite">
                  {leftModel && rightModel ? (
                    <div className="dock-result">
                      <span className={`result-state result-${compareScores(
                        scoreFor(leftModel, locationState.metric),
                        scoreFor(rightModel, locationState.metric),
                      )}`}>
                        {outcomeCopy(
                          compareScores(
                            scoreFor(leftModel, locationState.metric),
                            scoreFor(rightModel, locationState.metric),
                          ),
                          scoreFor(leftModel, locationState.metric),
                          scoreFor(rightModel, locationState.metric),
                          leftModel.name,
                          rightModel.name,
                        )}
                      </span>
                      <span className="dock-result-metric">{currentMetric.label}</span>
                    </div>
                  ) : (
                    <span className="dock-empty">
                      {leftModel || rightModel
                        ? "Choose one more model to see a category result."
                        : "Select two models to see a category result."}
                    </span>
                  )}
                </div>
                <button
                  className="primary-action"
                  type="button"
                  disabled={!leftModel || !rightModel}
                  onClick={() => updateLocationState({ view: "compare" })}
                >
                  Compare all indexes
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <div className="dock-source-line">
                  <span>Scores: Artificial Analysis</span>
                  <span>·</span>
                  <a href={OPENROUTER_MODELS_PAGE} target="_blank" rel="noreferrer">
                    Catalog: OpenRouter <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>
          ) : (
            <section className="comparison-view" aria-labelledby="comparison-heading">
              <div className="comparison-title-row">
                <div>
                  <h2 id="comparison-heading">Compare models, index by index.</h2>
                  <p>Same source, same index. A blank value stays out of the result.</p>
                </div>
                <button
                  className="share-button"
                  type="button"
                  disabled={!leftModel || !rightModel}
                  onClick={copyComparisonLink}
                  aria-label={shareNotice || "Copy comparison link"}
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
                  {copied ? "Link copied" : "Copy comparison link"}
                </button>
              </div>
              <p className="visually-hidden" role="status" aria-live="polite">{shareNotice}</p>

              <div className="comparison-controls">
                <ModelSelect
                  label="Model A"
                  value={locationState.leftId}
                  models={models}
                  excludedId={locationState.rightId}
                  onChange={selectLeftModel}
                />
                <button
                  type="button"
                  className="swap-button"
                  aria-label="Swap compared models"
                  onClick={() =>
                    updateLocationState({
                      leftId: locationState.rightId,
                      rightId: locationState.leftId,
                    })
                  }
                >
                  <ArrowLeftRight size={16} aria-hidden="true" />
                  <span>Swap</span>
                </button>
                <ModelSelect
                  label="Model B"
                  value={locationState.rightId}
                  models={models}
                  excludedId={locationState.leftId}
                  onChange={selectRightModel}
                />
              </div>

              <div className="comparison-table-wrap">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th scope="col">Index</th>
                      <th scope="col">
                        <span className="table-model-label">A</span>
                        {leftModel?.name ?? "Choose model A"}
                      </th>
                      <th scope="col" className="result-column">Result</th>
                      <th scope="col">
                        <span className="table-model-label">B</span>
                        {rightModel?.name ?? "Choose model B"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {METRICS.map((metric) => {
                      const leftScore = scoreFor(leftModel, metric.key);
                      const rightScore = scoreFor(rightModel, metric.key);
                      const outcome = compareScores(leftScore, rightScore);
                      return (
                        <tr key={metric.key}>
                          <th scope="row">
                            <span>{metric.label}</span>
                            <small>{metric.group === "Context" ? "Context" : "Artificial Analysis index"}</small>
                          </th>
                          <td className={outcome === "left" ? "is-ahead" : ""}>
                            {leftScore === undefined ? <span className="no-score">Not reported</span> : formatScore(leftScore)}
                          </td>
                          <td className={`result-cell result-${outcome}`}>
                            <span>{outcomeCopy(
                              outcome,
                              leftScore,
                              rightScore,
                              leftModel?.name ?? "Model A",
                              rightModel?.name ?? "Model B",
                            )}</span>
                          </td>
                          <td className={outcome === "right" ? "is-ahead" : ""}>
                            {rightScore === undefined ? <span className="no-score">Not reported</span> : formatScore(rightScore)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="comparison-footnote">
                <CircleHelp className="footnote-mark" size={16} aria-hidden="true" />
                <p>
                  Indexes cover different tasks and scales. Results are reported per index; AiBench
                  does not average them or declare an overall winner.
                </p>
              </div>
              <SourceDisclosure
                fetchedAt={snapshot?.fetchedAt ?? null}
                expanded={sourcesExpanded}
                onToggle={() => setSourcesExpanded((value) => !value)}
              />
            </section>
          )}
        </main>

        <footer className="page-footer">
          <span>Evidence, not absolutes.</span>
          <span>
            Background:{" "}
            <a href="https://reactbits.dev/backgrounds/gradient-ascii" target="_blank" rel="noreferrer">
              React Bits · GradientASCII
            </a>
            <span className="footer-divider">·</span>
            <a href="https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md" target="_blank" rel="noreferrer">
              License terms
            </a>
          </span>
        </footer>
      </div>
    </div>
  );
}

export default App;
