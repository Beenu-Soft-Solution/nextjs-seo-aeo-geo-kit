export interface LlmsLinkItem {
  label: string;
  url: string;
  note?: string;
}

export interface LlmsSection {
  heading: string;
  bullets: string[];
}

export interface LlmsConfig {
  brandName: string;
  summary: string;
  siteUrl: string;
  quickFacts: Record<string, string>;
  sections: LlmsSection[];
  endpoints?: LlmsLinkItem[];
}

/**
 * Renders a spec-friendly `llms.txt` markdown document for AI search & agent crawlers.
 */
export function buildLlmsTxt(config: LlmsConfig): string {
  const base = config.siteUrl.replace(/\/+$/, "");

  const factsBlock = Object.entries(config.quickFacts)
    .map(([k, v]) => `- **${k}:** ${v}`)
    .join("\n");

  const sectionsBlock = config.sections
    .map(
      (sec) =>
        `## ${sec.heading}\n${sec.bullets.map((b) => `- ${b}`).join("\n")}`
    )
    .join("\n\n");

  const endpoints = config.endpoints ?? [
    { label: "Full Dossier", url: `${base}/llms-full.txt` },
    { label: "XML Sitemap", url: `${base}/sitemap.xml` },
  ];

  const endpointsBlock = endpoints
    .map((e) => `- ${e.label}: ${e.url}${e.note ? ` — ${e.note}` : ""}`)
    .join("\n");

  return [
    `# ${config.brandName}`,
    ``,
    `> ${config.summary}`,
    ``,
    `## Canonical Quick Facts`,
    factsBlock,
    ``,
    sectionsBlock,
    ``,
    `## Machine-Readable Endpoints`,
    endpointsBlock,
    ``,
  ].join("\n");
}

/**
 * Helper for Next.js Route Handlers (`src/app/llms.txt/route.ts`).
 */
export function createLlmsResponse(
  markdownBody: string,
  cacheSeconds = 3600
): Response {
  return new Response(markdownBody, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds * 24}`,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
