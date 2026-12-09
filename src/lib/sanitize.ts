import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h2",
  "h3",
  "h4",
  "p",
  "strong",
  "b",
  "em",
  "i",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "blockquote",
  "a",
  "img",
  "figure",
  "figcaption",
  "pre",
  "code",
  "br",
];

/**
 * Sanitizes article HTML using an explicit allow-list on both save and render.
 * Strips H1s (article title is the single H1) and unsafe attributes/scripts.
 */
export function sanitizeArticleHtml(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      code: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal
              ? { rel: attribs.rel || "noopener noreferrer" }
              : {}),
          },
        };
      },
    },
  });
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

/**
 * Injects deterministic id attributes into H2-H4 headings and extracts a Table of Contents.
 */
export function extractTocAndAddIds(html: string): {
  html: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  const processed = html.replace(
    /<(h[2-4])([^>]*)>([\s\S]*?)<\/\1>/gi,
    (_full, tag: string, attrs: string, inner: string) => {
      const level = Number(tag.slice(1)) as 2 | 3 | 4;
      const plainText = inner.replace(/<[^>]+>/g, "").trim();
      let baseId = slugifyHeading(plainText) || `section-${toc.length + 1}`;
      const count = usedIds.get(baseId) ?? 0;
      usedIds.set(baseId, count + 1);
      if (count > 0) baseId = `${baseId}-${count + 1}`;

      toc.push({ id: baseId, text: plainText, level });
      const cleanedAttrs = attrs.replace(/\s*id=["'][^"']*["']/gi, "");
      return `<${tag}${cleanedAttrs} id="${baseId}">${inner}</${tag}>`;
    }
  );

  return { html: processed, toc };
}

/**
 * Validates heading order (no H3 before an H2, no H4 before H3, no H1).
 */
export function validateHeadingOrder(html: string): string[] {
  const warnings: string[] = [];
  if (/<h1[\s>]/i.test(html)) {
    warnings.push("Article body should not contain H1 (the article title is the single H1).");
  }
  const matches = [...html.matchAll(/<h([2-4])[\s>]/gi)];
  let prevLevel = 1;
  for (const m of matches) {
    const level = Number(m[1]);
    if (level > prevLevel + 1) {
      warnings.push(
        `Heading level jumped from H${prevLevel} to H${level}. Use sequential headings (H2 → H3 → H4).`
      );
      break;
    }
    prevLevel = level;
  }
  return warnings;
}

export function estimateReadingTimeMinutes(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return 1;
  const words = text.split(" ").length;
  return Math.max(1, Math.ceil(words / 220));
}
