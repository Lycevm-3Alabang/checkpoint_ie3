"use client";

import { useEffect, useId, useState } from "react";
import mermaid from "mermaid";

export default function Mermaid({ chart }: { chart: string }) {
  const reactId = useId();
  const id = reactId.replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "strict",
          themeVariables: {
            background: "#ffffff",
            primaryColor: "#fff1f2",
            primaryTextColor: "#1f2937",
            primaryBorderColor: "#dc2626",
            secondaryColor: "#ecfdf5",
            secondaryTextColor: "#14532d",
            secondaryBorderColor: "#15803d",
            tertiaryColor: "#ffffff",
            tertiaryTextColor: "#1f2937",
            tertiaryBorderColor: "#d1d5db",
            lineColor: "#b91c1c",
            textColor: "#1f2937",
            mainBkg: "#ffffff",
            nodeBorder: "#dc2626",
            clusterBkg: "#f0fdf4",
            clusterBorder: "#15803d",
            titleColor: "#14532d",
            edgeLabelBackground: "#ffffff",
            actorBkg: "#fff1f2",
            actorBorder: "#dc2626",
            actorTextColor: "#1f2937",
            actorLineColor: "#4b5563",
            signalColor: "#4b5563",
            signalTextColor: "#1f2937",
            labelBoxBkgColor: "#ecfdf5",
            labelBoxBorderColor: "#15803d",
            labelTextColor: "#14532d",
            loopTextColor: "#1f2937",
            noteBkgColor: "#fff1f2",
            noteTextColor: "#1f2937",
            noteBorderColor: "#fecaca",
            fontFamily: "Inter, system-ui, sans-serif",
          },
        });

        const result = await mermaid.render(`mermaid-${id}`, chart);

        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  if (error) {
    return (
      <pre className="mermaid-error">
        <code>{error}{"\n\n"}{chart}</code>
      </pre>
    );
  }

  return <div className="mermaid-diagram" dangerouslySetInnerHTML={{ __html: svg }} />;
}
