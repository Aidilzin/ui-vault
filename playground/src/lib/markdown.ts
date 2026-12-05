export interface ParsedStyleDoc {
  title: string;
  summary: string;
  frontmatter: Record<string, string>;
  sections: {
    heading: string;
    bullets: { label?: string; text: string }[];
    paragraphs: string[];
  }[];
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

function splitFrontmatter(raw: string): {
  frontmatter: Record<string, string>;
  body: string;
} {
  const normalized = raw.replace(/\r\n?/g, "\n").trim();
  const frontmatter: Record<string, string> = {};
  let body = normalized;

  if (normalized.startsWith("---\n")) {
    const endIdx = normalized.indexOf("\n---", 4);
    if (endIdx !== -1) {
      const afterDash = endIdx + 4;
      const nextChar = normalized[afterDash];
      if (nextChar === "\n" || nextChar === undefined) {
        const fmBlock = normalized.slice(4, endIdx);
        for (const line of fmBlock.split("\n")) {
          const colon = line.indexOf(":");
          if (colon !== -1) {
            const key = line.slice(0, colon).trim();
            const val = line.slice(colon + 1).trim();
            frontmatter[key] = val;
          }
        }
        body = normalized.slice(afterDash).trim();
      }
    }
  }

  return { frontmatter, body };
}

export function parseStyleMarkdown(raw: string): ParsedStyleDoc {
  const { frontmatter, body } = splitFrontmatter(raw);

  let title = frontmatter.name ?? frontmatter.id ?? "Style Spec";
  const summaryLines: string[] = [];
  const sections: ParsedStyleDoc["sections"] = [];
  let currentSection: ParsedStyleDoc["sections"][number] | null = null;
  let inFence = false;

  for (const rawLine of body.split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !line) continue;

    if (line.startsWith("# ")) {
      title = stripInlineMarkdown(line.slice(2).trim());
      continue;
    }

    if (line.startsWith("## ")) {
      currentSection = {
        heading: stripInlineMarkdown(line.slice(3).trim()),
        bullets: [],
        paragraphs: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (line.startsWith("|")) continue;

    if (line.startsWith("- ")) {
      const content = line.slice(2).trim();
      const boldPrefix = content.match(/^\*\*(.+?):\*\*\s*(.+)$/);
      if (currentSection) {
        if (boldPrefix) {
          currentSection.bullets.push({
            label: stripInlineMarkdown(boldPrefix[1]),
            text: stripInlineMarkdown(boldPrefix[2]),
          });
        } else {
          currentSection.bullets.push({ text: stripInlineMarkdown(content) });
        }
      }
      continue;
    }

    if (currentSection) {
      currentSection.paragraphs.push(stripInlineMarkdown(line));
    } else {
      summaryLines.push(stripInlineMarkdown(line));
    }
  }

  return {
    title,
    summary: summaryLines.join(" "),
    frontmatter,
    sections,
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHref(rawHref: string): string | null {
  const trimmed = rawHref.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return null;
}

function renderInlineMarkdown(raw: string): string {
  // 1. Escape raw HTML strictly before any inline markdown transforms
  const escaped = escapeHtml(raw);

  // 2. Extract inline code spans so bold/italic/links do not corrupt code tokens
  const codeSpans: string[] = [];
  let withPlaceholders = escaped.replace(/`([^`]+)`/g, (_, code: string) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code class="md-code">${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  // 3. Safe links [label](url)
  withPlaceholders = withPlaceholders.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_, label: string, rawHref: string) => {
      const safe = sanitizeHref(rawHref);
      if (!safe) return label;
      const isExternal = safe.startsWith("http://") || safe.startsWith("https://");
      const attrs = isExternal
        ? ` target="_blank" rel="noopener noreferrer"`
        : "";
      return `<a class="md-link" href="${safe}"${attrs}>${label}</a>`;
    }
  );

  // 4. Bold (**text**) and italic (*text*)
  withPlaceholders = withPlaceholders.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  withPlaceholders = withPlaceholders.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");

  // 5. Restore inline code placeholders
  return withPlaceholders.replace(/\u0000CODE(\d+)\u0000/g, (_, idxStr: string) => {
    return codeSpans[Number(idxStr)] ?? "";
  });
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = splitPipeRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function splitPipeRow(line: string): string[] {
  let inner = line.trim();
  if (inner.startsWith("|")) inner = inner.slice(1);
  if (inner.endsWith("|")) inner = inner.slice(0, -1);
  return inner.split("|").map((c) => c.trim());
}

function parseTableAlignments(sepLine: string): Array<"left" | "center" | "right"> {
  return splitPipeRow(sepLine).map((cell) => {
    const t = cell.trim();
    if (t.startsWith(":") && t.endsWith(":")) return "center";
    if (t.endsWith(":")) return "right";
    return "left";
  });
}

export interface RenderMarkdownOptions {
  /** Omit the first `# Heading` when the drawer header already displays the title. */
  stripFirstH1?: boolean;
}

/**
 * Zero-dependency, XSS-safe GFM Markdown renderer for UI Vault specs
 * (STYLE.md, LAYOUT.md, PATTERN.md, TYPOGRAPHY.md).
 * Supports YAML frontmatter stripping, fenced code blocks (ASCII diagrams & code),
 * GFM pipe tables, headings h1-h4, lists, blockquotes, horizontal rules, and inline tokens.
 */
export function renderMarkdownToHtml(
  raw: string,
  options: RenderMarkdownOptions = {}
): string {
  const { body } = splitFrontmatter(raw);
  if (!body) return "";

  const lines = body.split("\n");
  const out: string[] = [];
  let i = 0;
  let strippedH1 = false;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // 1. Fenced code block (```lang ... ```)
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      const lang = escapeHtml(fenceMatch[1] || "text");
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume closing ```
      out.push(
        `<pre class="md-pre" data-lang="${lang}"><code>${escapeHtml(
          codeLines.join("\n")
        )}</code></pre>`
      );
      continue;
    }

    // 2. Headings (# to ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2].trim();
      i += 1;
      if (level === 1 && options.stripFirstH1 && !strippedH1) {
        strippedH1 = true;
        continue;
      }
      const isForbidden = content.toLowerCase().includes("forbidden") || content.toLowerCase().includes("anti-pattern");
      const cls = isForbidden ? ` class="md-h${level} md-h-warn"` : ` class="md-h${level}"`;
      out.push(`<h${level}${cls}>${renderInlineMarkdown(content)}</h${level}>`);
      continue;
    }

    // 3. Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push(`<hr class="md-hr" />`);
      i += 1;
      continue;
    }

    // 4. GFM Pipe Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = splitPipeRow(trimmed);
      const aligns = parseTableAlignments(lines[i + 1]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitPipeRow(lines[i]));
        i += 1;
      }
      const thead = headers
        .map((h, colIdx) => {
          const align = aligns[colIdx] ?? "left";
          return `<th style="text-align:${align}">${renderInlineMarkdown(h)}</th>`;
        })
        .join("");
      const tbody = rows
        .map((row) => {
          const tds = headers
            .map((_, colIdx) => {
              const align = aligns[colIdx] ?? "left";
              const cell = row[colIdx] ?? "";
              return `<td style="text-align:${align}">${renderInlineMarkdown(cell)}</td>`;
            })
            .join("");
          return `<tr>${tds}</tr>`;
        })
        .join("");
      out.push(
        `<div class="md-table-wrap"><table class="md-table"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`
      );
      continue;
    }

    // 5. Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      out.push(
        `<blockquote class="md-quote">${renderInlineMarkdown(
          quoteLines.join(" ")
        )}</blockquote>`
      );
      continue;
    }

    // 6. Unordered list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      out.push(
        `<ul class="md-list">${items
          .map((item) => `<li>${renderInlineMarkdown(item)}</li>`)
          .join("")}</ul>`
      );
      continue;
    }

    // 7. Ordered list (1. )
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      out.push(
        `<ol class="md-list md-olist">${items
          .map((item) => `<li>${renderInlineMarkdown(item)}</li>`)
          .join("")}</ol>`
      );
      continue;
    }

    // 8. Paragraph (collect contiguous non-block lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        cur.startsWith("```") ||
        /^#{1,4}\s+/.test(cur) ||
        /^[-*]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        cur.startsWith(">") ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(cur) ||
        (cur.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1]))
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    if (paraLines.length > 0) {
      out.push(`<p class="md-p">${renderInlineMarkdown(paraLines.join(" "))}</p>`);
    }
  }

  return out.join("\n");
}

export interface BookmarkItem {
  name: string;
  url: string;
  note: string;
}

export interface BookmarkCategory {
  title: string;
  items: BookmarkItem[];
}

export function parseBookmarksMarkdown(raw: string): BookmarkCategory[] {
  const normalized = raw.replace(/\r\n?/g, "\n");
  const categories: BookmarkCategory[] = [];
  let current: BookmarkCategory | null = null;

  for (const rawLine of normalized.split("\n")) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      current = { title: line.slice(3).trim(), items: [] };
      categories.push(current);
      continue;
    }

    if (line.startsWith("- ") && current) {
      const match = line.match(
        /^-\s+\*\*(.+?)\*\*\s+[—-]\s+(https?:\/\/\S+)(?:\s+\((.+)\))?$/
      );
      if (match) {
        current.items.push({
          name: match[1].trim(),
          url: match[2].trim(),
          note: (match[3] ?? "").trim(),
        });
      }
    }
  }

  return categories;
}
