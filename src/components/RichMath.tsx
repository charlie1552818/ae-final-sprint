import React from 'react';
import katex from 'katex';

function renderLatex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  } catch {
    return tex;
  }
}

export function MathFormula({ latex, display = false }: { latex: string; display?: boolean }) {
  const html = renderLatex(latex, display);
  if (display) {
    return (
      <div
        className="rm-display-math"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Render inline text containing $...$, **bold**, and `code`. */
export function RichInline({ text }: { text: string }) {
  if (!text) return null;
  const parts: React.ReactNode[] = [];
  // Match $$...$$ or $...$ or **...** or `...`
  const tokenRe = /(\$\$[\s\S]+?\$\$|\$(?:\\\$|[^$\n])+?\$|\*\*[^*]+?\*\*|`[^`]+?`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) {
      parts.push(<React.Fragment key={k++}>{text.slice(last, m.index)}</React.Fragment>);
    }
    const tok = m[0];
    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      parts.push(<MathFormula key={k++} latex={tok.slice(2, -2).trim()} display />);
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      parts.push(<MathFormula key={k++} latex={tok.slice(1, -1).trim()} />);
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      parts.push(
        <strong key={k++}>
          <RichInline text={tok.slice(2, -2)} />
        </strong>,
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      parts.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) {
    parts.push(<React.Fragment key={k++}>{text.slice(last)}</React.Fragment>);
  }
  return <>{parts}</>;
}

/** Render question stem / explanation Markdown with KaTeX, images, lists, and tables. */
export function RichMarkdown({
  markdown,
  onZoomImage,
}: {
  markdown: string;
  onZoomImage?: (src: string, alt: string) => void;
}) {
  if (!markdown) return null;
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Standalone display math block $$ ... $$
    if (line.startsWith('$$')) {
      if (line.endsWith('$$') && line.length > 4) {
        nodes.push(<MathFormula key={key++} latex={line.slice(2, -2).trim()} display />);
        i += 1;
        continue;
      }
      const buf: string[] = [line.slice(2)];
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        buf.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        buf.push(lines[i].trim().slice(0, -2));
        i += 1;
      }
      nodes.push(<MathFormula key={key++} latex={buf.join('\n').trim()} display />);
      continue;
    }

    // Markdown image ![alt](url)
    const imgM = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgM) {
      const alt = imgM[1] || '题目电路图';
      const rel = imgM[2].replace(/^\.?\//, '');
      const src = `./${rel}`;
      nodes.push(
        <div
          key={key++}
          className="rm-img-wrap"
          role="button"
          tabIndex={0}
          aria-label={`放大查看 ${alt}`}
          onClick={() => onZoomImage?.(src, alt)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onZoomImage?.(src, alt);
            }
          }}
        >
          <img src={src} alt={alt} className="rm-img" loading="lazy" />
        </div>,
      );
      i += 1;
      continue;
    }

    // Headings ### / ##
    const hM = line.match(/^#{1,4}\s+(.+)$/);
    if (hM) {
      nodes.push(
        <p key={key++} style={{ fontWeight: 700 }}>
          <RichInline text={hM[1]} />
        </p>,
      );
      i += 1;
      continue;
    }

    // Markdown table
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && lines[i + 1].includes('---')) {
      const parseRow = (r: string) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      nodes.push(
        <div key={key++} className="rm-table-wrap">
          <table className="rm-table">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx}>
                    <RichInline text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, rIdx) => (
                <tr key={rIdx}>
                  {r.map((cell, cIdx) => (
                    <td key={cIdx}>
                      <RichInline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ul key={key++}>
          {items.map((it, idx) => (
            <li key={idx}>
              <RichInline text={it} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      nodes.push(
        <ol key={key++}>
          {items.map((it, idx) => (
            <li key={idx}>
              <RichInline text={it} />
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Regular paragraph
    nodes.push(
      <p key={key++}>
        <RichInline text={line} />
      </p>,
    );
    i += 1;
  }

  return <div className="rm-block">{nodes}</div>;
}

/** Highlight exact textbook gold-orange substrings (separated by ||). */
export function HighlightedTextbookText({
  fullText,
  highlight,
}: {
  fullText: string;
  highlight: string;
}) {
  if (!highlight) return <RichInline text={fullText} />;
  const phrases = highlight
    .split('||')
    .map((p) => p.trim())
    .filter(Boolean);
  if (phrases.length === 0) return <RichInline text={fullText} />;

  // Build non-overlapping match intervals
  const spans: Array<{ start: number; end: number }> = [];
  for (const ph of phrases) {
    let idx = fullText.indexOf(ph);
    if (idx >= 0) {
      spans.push({ start: idx, end: idx + ph.length });
    }
  }
  if (spans.length === 0) return <RichInline text={fullText} />;
  spans.sort((a, b) => a.start - b.start);
  const merged: Array<{ start: number; end: number }> = [];
  for (const s of spans) {
    if (merged.length === 0 || s.start >= merged[merged.length - 1].end) {
      merged.push({ ...s });
    } else {
      merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, s.end);
    }
  }

  const out: React.ReactNode[] = [];
  let cur = 0;
  let k = 0;
  for (const s of merged) {
    if (s.start > cur) {
      out.push(<RichInline key={k++} text={fullText.slice(cur, s.start)} />);
    }
    out.push(
      <mark key={k++} className="anchor-mark">
        <RichInline text={fullText.slice(s.start, s.end)} />
      </mark>,
    );
    cur = s.end;
  }
  if (cur < fullText.length) {
    out.push(<RichInline key={k++} text={fullText.slice(cur)} />);
  }
  return <>{out}</>;
}
