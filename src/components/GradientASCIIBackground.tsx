import GradientASCII from "./GradientASCII";

interface GradientASCIIBackgroundProps {
  enabled: boolean;
}

export default function GradientASCIIBackground({ enabled }: GradientASCIIBackgroundProps) {
  return (
    <div className="gradient-backdrop" aria-hidden="true">
      <div className="gradient-fallback" />
      {enabled ? (
        <GradientASCII
          className="gradient-ascii"
          colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          speed={0.32}
          flow={0.34}
          flicker={0.08}
          glow={0.26}
          grain={0.05}
          mouseInteraction
          clickEffect="none"
        />
      ) : null}
      <div className="gradient-shade" />
    </div>
  );
}
