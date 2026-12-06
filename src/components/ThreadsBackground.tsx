import Threads from "./Threads";

interface ThreadsBackgroundProps {
  enabled: boolean;
}

export default function ThreadsBackground({ enabled }: ThreadsBackgroundProps) {
  return (
    <div className="threads-backdrop" aria-hidden="true">
      <div className="threads-fallback" />
      {enabled ? (
        <Threads
          className="threads-art"
          color={[0.38, 0.74, 0.58]}
          accentColor={[0.76, 0.88, 0.54]}
          lineCount={72}
          speed={0.12}
          angle={18}
          amplitude={0.8}
          distance={0.68}
          thickness={0.34}
          softness={0.65}
          split={0.18}
          fray={0.34}
          taper={0.9}
          fade={0.28}
          opacity={0.42}
        />
      ) : null}
    </div>
  );
}
