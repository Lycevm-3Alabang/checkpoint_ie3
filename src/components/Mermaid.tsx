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
            background: "#F5F3EE",
            primaryColor: "#F5F3EE",
            primaryTextColor: "#4A3327",
            primaryBorderColor: "#C41E24",
            secondaryColor: "#D8CFC2",
            secondaryTextColor: "#4A3327",
            secondaryBorderColor: "#4A3327",
            tertiaryColor: "#F5F3EE",
            tertiaryTextColor: "#4A3327",
            tertiaryBorderColor: "#D8CFC2",
            lineColor: "#C41E24",
            textColor: "#4A3327",
            mainBkg: "#F5F3EE",
            nodeBorder: "#C41E24",
            clusterBkg: "#D8CFC2",
            clusterBorder: "#4A3327",
            titleColor: "#4A3327",
            edgeLabelBackground: "#F5F3EE",
            actorBkg: "#F5F3EE",
            actorBorder: "#C41E24",
            actorTextColor: "#4A3327",
            actorLineColor: "#4A3327",
            signalColor: "#4A3327",
            signalTextColor: "#4A3327",
            labelBoxBkgColor: "#F5F3EE",
            labelBoxBorderColor: "#C41E24",
            labelTextColor: "#4A3327",
            loopTextColor: "#4A3327",
            noteBkgColor: "#D8CFC2",
            noteTextColor: "#4A3327",
            noteBorderColor: "#8A1217",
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
