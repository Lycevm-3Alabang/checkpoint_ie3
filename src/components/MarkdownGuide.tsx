import fs from "node:fs";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeBlock from "@/components/CodeBlock";
import Mermaid from "@/components/Mermaid";

function MarkdownCode({ className, children }: { className?: string; children?: React.ReactNode }) {
  const value = String(children ?? "").replace(/\n$/, "");
  const match = /language-(\w+)/.exec(className ?? "");

  if (match?.[1] === "mermaid") {
    return <Mermaid chart={value} />;
  }

  // Inline code (not inside a fenced block)
  if (!match && !value.includes("\n")) {
    return <code className="inline-code">{children}</code>;
  }

  return <CodeBlock language={match?.[1] ?? "text"} code={value} />;
}

function extractSection(markdown: string, sectionHeading: string): string | null {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let start = -1;
  let level = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }

    if (inFence) continue;

    const match = /^(#{1,6})\s+(.*)$/.exec(line);
    if (match && match[2].trim() === sectionHeading) {
      start = i;
      level = match[1].length;
      break;
    }
  }

  if (start === -1) return null;

  let end = lines.length;
  let endInFence = false;

  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      endInFence = !endInFence;
      continue;
    }

    if (endInFence) continue;

    const match = /^(#{1,6})\s+(.*)$/.exec(line);
    if (match && match[1].length <= level) {
      end = i;
      break;
    }
  }

  return lines.slice(start, end).join("\n");
}

export default function MarkdownGuide({ fileName, section }: { fileName: string; section?: string }) {
  const filePath = path.join(process.cwd(), "content", fileName);
  const markdown = fs.readFileSync(filePath, "utf8");
  const source = section ? (extractSection(markdown, section) ?? `## ${section}\n\nSection not found.`) : markdown;

  return (
    <article className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: MarkdownCode,
          pre: ({ children }) => <>{children}</>,
        }}
      >
        {source}
      </ReactMarkdown>
    </article>
  );
}
