<div align="center">

# `@beenu-solutions/nextjs-seo-aeo-geo-kit`

**2026 SEO, AEO (Answer Engine Optimization) & GEO (Generative Engine Optimization) Toolkit for Next.js App Router**  
*Zero Dependencies · Linked Schema.org `@graph` · AEO `Speakable` · `llms.txt` · AI Crawler Policies*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-040b11?style=for-the-badge&logo=typescript&logoColor=2dd4bf)](https://www.typescriptlang.org/)
[![Next.js App Router](https://img.shields.io/badge/Next.js-App_Router-040b11?style=for-the-badge&logo=nextdotjs&logoColor=2dd4bf)](https://nextjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-040b11?style=for-the-badge&logoColor=2dd4bf)](./LICENSE)
[![Built by Beenu Solutions](https://img.shields.io/badge/Built_by-Beenu_Solutions-14b8a6?style=for-the-badge&labelColor=040b11)](https://beenusoft.com)

</div>

---

## What It Solves

Modern discovery spans **Google Search**, **Google AI Overviews (AEO)**, **Voice Assistants**, and **AI Search Engines (ChatGPT Search, Perplexity, Claude)**. Instead of hand-writing fragile JSON-LD objects and crawler rules on every Next.js project, this zero-dependency toolkit provides strongly typed builders for:

- **Linked Schema.org `@graph` JSON-LD:** `WebSite`, `WebPage` + AEO `SpeakableSpecification`, `BreadcrumbList`, `Organization` + `OfferCatalog`, `ProfessionalService`, `HowTo`, and `FAQPage`.
- **`llms.txt` & `llms-full.txt` Builders:** Structured Markdown generator + `Response` helper with proper `text/plain; charset=utf-8` & cache headers.
- **Granular AI Crawler `robots.ts` Presets:** Choose `"ai-friendly"`, `"block-training"` (allows AI search like `PerplexityBot` & `OAI-SearchBot` while blocking model training scrapers like `GPTBot` / `CCBot`), or `"search-only"`.
- **HTTP `Link` Discovery & Regional Geo Meta Helpers:** Plug straight into `next.config.ts` and `layout.tsx`.

---

## Quick Start

### 1. Linked Schema.org `@graph` (`src/app/page.tsx`)

```tsx
import { buildKnowledgeGraph } from "@beenu-solutions/nextjs-seo-aeo-geo-kit";

const jsonLd = buildKnowledgeGraph({
  siteUrl: "https://beenusoft.com",
  name: "Beenu Solutions",
  description: "Full-cycle software engineering, 3D WebGL & creative digital studio.",
  address: {
    city: "Galle",
    region: "Southern Province",
    postalCode: "80000",
    countryCode: "LK",
    latitude: 6.0535,
    longitude: 80.221,
  },
  faqs: [
    {
      question: "What services does Beenu Solutions provide?",
      answer: "Custom software, Next.js & 3D WebGL, mobile apps, cloud consulting, and SEO/GEO.",
    },
  ],
});
```

### 2. AI-Aware `src/app/robots.ts`

```ts
import type { MetadataRoute } from "next";
import { createAiRobots } from "@beenu-solutions/nextjs-seo-aeo-geo-kit";

export default function robots(): MetadataRoute.Robots {
  return createAiRobots({
    siteUrl: "https://beenusoft.com",
    policy: "ai-friendly", // or "block-training" | "search-only"
    disallowPaths: ["/api/contact"],
  });
}
```

### 3. `src/app/llms.txt/route.ts`

```ts
import { buildLlmsTxt, createLlmsResponse } from "@beenu-solutions/nextjs-seo-aeo-geo-kit";

export const dynamic = "force-static";

export function GET() {
  const md = buildLlmsTxt({
    brandName: "Beenu Solutions",
    summary: "Your Partner in Digital Success.",
    siteUrl: "https://beenusoft.com",
    quickFacts: { Headquarters: "Galle, Sri Lanka", Email: "info@beenusoft.com" },
    sections: [{ heading: "Services", bullets: ["Custom Software", "Next.js & 3D WebGL"] }],
  });

  return createLlmsResponse(md);
}
```

---

## Development & Testing

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

---

<div align="center">
  <sub>Engineered & open-sourced by <a href="https://beenusoft.com"><b>Beenu Solutions</b></a> · Galle, Sri Lanka</sub>
</div>
