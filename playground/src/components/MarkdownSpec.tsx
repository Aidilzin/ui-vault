import { useMemo } from "react";
import { renderMarkdownToHtml } from "../lib/markdown";

export interface MarkdownSpecProps {
  markdown: string;
  stripFirstH1?: boolean;
  className?: string;
}

export function MarkdownSpec({
  markdown,
  stripFirstH1 = true,
  className = "",
}: MarkdownSpecProps) {
  const html = useMemo(
    () => renderMarkdownToHtml(markdown, { stripFirstH1 }),
    [markdown, stripFirstH1]
  );

  return (
    <div
      className={`md-spec ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
