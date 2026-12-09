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
            primaryColor: "#ecfdf5",
            primaryTextColor: "#1f2937",
            primaryBorderColor: "#15803d",
            secondaryColor: "#ecfdf5",
            secondaryTextColor: "#14532d",
            secondaryBorderColor: "#15803d",
            tertiaryColor: "#ffffff",
            tertiaryTextColor: "#1f2937",
            tertiaryBorderColor: "#d1d5db",
            lineColor: "#15803d",
            textColor: "#1f2937",
            mainBkg: "#ffffff",
            nodeBorder: "#15803d",
            clusterBkg: "#f0fdf4",
            clusterBorder: "#15803d",
            titleColor: "#14532d",
            edgeLabelBackground: "#ffffff",
            actorBkg: "#ecfdf5",
            actorBorder: "#15803d",
            actorTextColor: "#1f2937",
            actorLineColor: "#4b5563",
            signalColor: "#4b5563",
            signalTextColor: "#1f2937",
            labelBoxBkgColor: "#ecfdf5",
            labelBoxBorderColor: "#15803d",
            labelTextColor: "#14532d",
            loopTextColor: "#1f2937",
            noteBkgColor: "#f0fdf4",
            noteTextColor: "#1f2937",
            noteBorderColor: "#bbf7d0",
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
