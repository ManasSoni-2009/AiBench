export type MetricKey =
  | "intelligence_index"
  | "coding_index"
  | "agentic_index"
  | "cyber_index"
  | "decision_index"
  | "economics_index"
  | "engineering_index"
  | "finance_and_accounting_index"
  | "healthcare_and_medical_index"
  | "legal_index"
  | "multilingual_index"
  | "openness_index"
  | "strategy_and_ops_index";

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  group: "Capability" | "Context";
  description: string;
  sourceUrl: string;
}

export const METRICS: MetricDefinition[] = [
  {
    key: "intelligence_index",
    label: "Intelligence",
    group: "Capability",
    description:
      "Artificial Analysis describes this as a composite of nine evaluations. The feed does not include this model's run date or the index version used.",
    sourceUrl: "https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index",
  },
  {
    key: "coding_index",
    label: "Coding",
    group: "Capability",
    description: "Coding index value returned by the public model feed; the feed does not include a per-model run date.",
    sourceUrl: "https://artificialanalysis.ai/indexes",
  },
  {
    key: "agentic_index",
    label: "Agentic",
    group: "Capability",
    description: "Agentic index value returned by the public model feed; the feed does not include a per-model run date.",
    sourceUrl: "https://artificialanalysis.ai/indexes",
  },
  {
    key: "cyber_index",
    label: "Cyber",
    group: "Capability",
    description: "Cyber capability index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/evaluations/artificial-analysis-cyber-index",
  },
  {
    key: "decision_index",
    label: "Decision",
    group: "Capability",
    description: "Decision index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index",
  },
  {
    key: "economics_index",
    label: "Economics",
    group: "Capability",
    description: "Economics index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/economics",
  },
  {
    key: "engineering_index",
    label: "Engineering",
    group: "Capability",
    description: "Engineering index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/engineering",
  },
  {
    key: "finance_and_accounting_index",
    label: "Finance",
    group: "Capability",
    description: "Finance and accounting index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/finance-and-accounting",
  },
  {
    key: "healthcare_and_medical_index",
    label: "Healthcare",
    group: "Capability",
    description: "Healthcare and medical index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/healthcare-and-medical",
  },
  {
    key: "legal_index",
    label: "Legal",
    group: "Capability",
    description: "Legal index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/legal",
  },
  {
    key: "multilingual_index",
    label: "Multilingual",
    group: "Capability",
    description: "Multilingual index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes",
  },
  {
    key: "strategy_and_ops_index",
    label: "Strategy & ops",
    group: "Capability",
    description: "Strategy and operations index value returned by the public model feed.",
    sourceUrl: "https://artificialanalysis.ai/indexes/strategy-and-ops",
  },
  {
    key: "openness_index",
    label: "Openness",
    group: "Context",
    description: "Model openness is context about availability, not a capability benchmark.",
    sourceUrl: "https://artificialanalysis.ai/evaluations/artificial-analysis-openness-index",
  },
];

export const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";
export const OPENROUTER_MODELS_PAGE = "https://openrouter.ai/models";
