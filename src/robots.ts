export const TRADITIONAL_SEARCH_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
] as const;

export const AI_SEARCH_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-Web",
  "DuckAssistBot",
] as const;

export const AI_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
] as const;

export type AiCrawlerPolicy = "ai-friendly" | "search-only" | "block-training";

export interface RobotsRule {
  userAgent: string;
  allow?: string[];
  disallow?: string[];
}

export interface RobotsManifest {
  rules: RobotsRule[];
  sitemap: string;
  host: string;
}

/**
 * Generates a Next.js `MetadataRoute.Robots`-compatible policy for traditional
 * search engines and 2026 AI search/training crawlers.
 */
export function createAiRobots(options: {
  siteUrl: string;
  policy?: AiCrawlerPolicy;
  allowPaths?: string[];
  disallowPaths?: string[];
}): RobotsManifest {
  const base = options.siteUrl.replace(/\/+$/, "");
  const policy = options.policy ?? "ai-friendly";
  const allow = options.allowPaths ?? ["/", "/llms.txt", "/llms-full.txt"];
  const disallow = options.disallowPaths ?? ["/api/private", "/admin"];

  const rules: RobotsRule[] = [{ userAgent: "*", allow, disallow }];

  if (policy === "ai-friendly") {
    for (const ua of [
      ...TRADITIONAL_SEARCH_CRAWLERS,
      ...AI_SEARCH_CRAWLERS,
      ...AI_TRAINING_CRAWLERS,
    ]) {
      rules.push({ userAgent: ua, allow, disallow });
    }
  } else if (policy === "block-training") {
    for (const ua of [...TRADITIONAL_SEARCH_CRAWLERS, ...AI_SEARCH_CRAWLERS]) {
      rules.push({ userAgent: ua, allow, disallow });
    }
    for (const ua of AI_TRAINING_CRAWLERS) {
      rules.push({ userAgent: ua, disallow: ["/"] });
    }
  } else {
    for (const ua of TRADITIONAL_SEARCH_CRAWLERS) {
      rules.push({ userAgent: ua, allow, disallow });
    }
    for (const ua of [...AI_SEARCH_CRAWLERS, ...AI_TRAINING_CRAWLERS]) {
      rules.push({ userAgent: ua, disallow: ["/"] });
    }
  }

  return {
    rules,
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

/**
 * Builds HTTP `Link` discovery headers & baseline security headers for `next.config.ts`.
 */
export function buildDiscoveryHeaders(options?: {
  llmsPath?: string;
  jsonProfilePath?: string;
  brandTitle?: string;
}) {
  const llmsPath = options?.llmsPath ?? "/llms.txt";
  const jsonPath = options?.jsonProfilePath;
  const title = options?.brandTitle ?? "Site";

  const linkParts = [
    `<${llmsPath}>; rel="alternate"; type="text/plain"; title="${title} LLMs Summary"`,
  ];
  if (jsonPath) {
    linkParts.push(
      `<${jsonPath}>; rel="alternate"; type="application/json"; title="${title} Profile"`
    );
  }

  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Link", value: linkParts.join(", ") },
  ];
}

/**
 * Regional geo-coordinate meta tags for Local SEO & regional search signals.
 */
export function buildRegionalMeta(options: {
  regionCode: string;
  placeName: string;
  latitude: number;
  longitude: number;
}): Record<string, string> {
  return {
    "geo.region": options.regionCode,
    "geo.placename": options.placeName,
    "geo.position": `${options.latitude};${options.longitude}`,
    ICBM: `${options.latitude}, ${options.longitude}`,
  };
}
