// authority-pressure-heatmap.tsx
import React, { useEffect, useState } from "react";
import { SovereignCore } from "../sovereign-core";

export const AuthorityPressureHeatmap: React.FC = () => {
  const [pressure, setPressure] = useState<any>({});

  const engines = [
    "stability",
    "identity",
    "authority",
    "ethics",
    "lifecycle",
    "integrity",
    "verification",
    "orchestration",
    "runtime",
    "audit",
    "finalization"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      const snap = SovereignCore.authority.snapshot() || {};
      const p = computePressure(snap);
      setPressure(p);
    }, 900);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        flex: 1,
        background: "#111",
        color: "#eee",
        fontFamily: "monospace",
        padding: 16,
        overflow: "auto"
      }}
    >
      <h3>Authority Pressure Heatmap</h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 16,
          marginTop: 16
        }}
      >
        {engines.map((engine) => (
          <PressureTile
            key={engine}
            name={engine}
            level={pressure[engine] || 0}
          />
        ))}
      </div>
    </div>
  );
};

const PressureTile: React.FC<{ name: string; level: number }> = ({
  name,
  level
}) => {
  const color = getColor(level);

  return (
    <div
      style={{
        padding: 12,
        border: "1px solid #333",
        background: "#1a1a1a",
        color: "#eee"
      }}
    >
      <div style={{ marginBottom: 6, fontWeight: "bold" }}>{name}</div>

      <div
        style={{
          height: 20,
          width: "100%",
          background: "#222",
          border: "1px solid #444"
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${Math.floor(level * 100)}%`,
            background: color,
            transition: "width 0.3s"
          }}
        />
      </div>

      <div style={{ fontSize: 12, marginTop: 4 }}>
        {(level * 100).toFixed(1)}%
      </div>
    </div>
  );
};

// Compute authority pressure per subsystem
function computePressure(snapshot: any): Record<string, number> {
  const out: Record<string, number> = {};

  const chains = Array.isArray(snapshot.chains) ? snapshot.chains : [];

  chains.forEach((chain: any) => {
    const path = chain.path || [];
    const magnitude = chain.magnitude || 0.5;

    path.forEach((step: any) => {
      const target = step.to;
      out[target] = (out[target] || 0) + magnitude / path.length;
    });
  });

  // Normalize to 0–1
  const max = Math.max(...Object.values(out), 0);
  if (max > 0) {
    Object.keys(out).forEach((k) => {
      out[k] = Math.min(1, out[k] / max);
    });
  }

  return out;
}

// Color scale
function getColor(level: number): string {
  if (level < 0.33) return "#6cf"; // low pressure
  if (level < 0.66) return "#fc6"; // medium pressure
  return "#f66"; // high pressure
}
