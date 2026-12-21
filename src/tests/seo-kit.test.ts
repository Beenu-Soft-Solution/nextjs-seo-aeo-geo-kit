import test from "node:test";
import assert from "node:assert/strict";
import {
  buildKnowledgeGraph,
  buildLlmsTxt,
  createLlmsResponse,
  createAiRobots,
  buildDiscoveryHeaders,
  buildRegionalMeta,
} from "../index.js";

test("buildKnowledgeGraph creates linked Schema.org @graph with Speakable, HowTo & FAQPage", () => {
  const graph = buildKnowledgeGraph({
    siteUrl: "https://beenusoft.com/",
    name: "Beenu Solutions",
    legalName: "Beenu Software Solutions",
    description: "Full-cycle software engineering and creative digital studio.",
    address: {
      city: "Galle",
      region: "Southern Province",
      postalCode: "80000",
      countryCode: "LK",
      latitude: 6.0535,
      longitude: 80.221,
    },
    services: [
      {
        name: "Custom Software Development",
        description: "Bespoke ERP, CRM & cloud platforms.",
        serviceType: "Engineering",
      },
    ],
    howTo: {
      name: "How Beenu Solutions Launches Products",
      description: "4-stage delivery workflow.",
      steps: [
        { name: "Discovery", text: "Architecture RFC & wireframes." },
        { name: "Build", text: "Weekly sprint builds." },
      ],
    },
    faqs: [
      {
        question: "Where is Beenu Solutions located?",
        answer: "Headquartered in Galle, Sri Lanka, serving clients globally.",
      },
    ],
  });

  const types = graph["@graph"].map((n) => n["@type"]);
  assert.deepEqual(types, [
    "WebSite",
    "WebPage",
    "BreadcrumbList",
    "Organization",
    "ProfessionalService",
    "HowTo",
    "FAQPage",
  ]);

  const webpage = graph["@graph"].find((n) => n["@type"] === "WebPage") as Record<
    string,
    unknown
  >;
  assert.ok(webpage.speakable);
});

test("buildLlmsTxt & createLlmsResponse return clean UTF-8 markdown", async () => {
  const md = buildLlmsTxt({
    brandName: "Beenu Solutions",
    summary: "Your Partner in Digital Success.",
    siteUrl: "https://beenusoft.com",
    quickFacts: {
      Location: "Galle, Sri Lanka",
      Contact: "info@beenusoft.com",
    },
    sections: [
      {
        heading: "Services",
        bullets: ["Custom Software", "3D WebGL & Next.js"],
      },
    ],
  });

  assert.match(md, /# Beenu Solutions/);
  assert.match(md, /https:\/\/beenusoft\.com\/llms-full\.txt/);

  const res = createLlmsResponse(md);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Content-Type"), "text/plain; charset=utf-8");
  assert.equal(await res.text(), md);
});

test("createAiRobots supports ai-friendly and block-training policies", () => {
  const friendly = createAiRobots({
    siteUrl: "https://beenusoft.com",
    policy: "ai-friendly",
  });
  const gptFriendly = friendly.rules.find((r) => r.userAgent === "GPTBot");
  assert.ok(gptFriendly?.allow?.includes("/llms.txt"));

  const blockTrain = createAiRobots({
    siteUrl: "https://beenusoft.com",
    policy: "block-training",
  });
  const gptBlocked = blockTrain.rules.find((r) => r.userAgent === "GPTBot");
  const perplexityAllowed = blockTrain.rules.find(
    (r) => r.userAgent === "PerplexityBot"
  );
  assert.deepEqual(gptBlocked?.disallow, ["/"]);
  assert.ok(perplexityAllowed?.allow?.includes("/"));
});

test("buildDiscoveryHeaders & buildRegionalMeta return valid Next.js configs", () => {
  const headers = buildDiscoveryHeaders({
    llmsPath: "/llms.txt",
    jsonProfilePath: "/api/company.json",
    brandTitle: "Beenu Solutions",
  });
  const link = headers.find((h) => h.key === "Link");
  assert.match(link?.value ?? "", /rel="alternate"/);

  const geo = buildRegionalMeta({
    regionCode: "LK-31",
    placeName: "Galle, Sri Lanka",
    latitude: 6.0535,
    longitude: 80.221,
  });
  assert.equal(geo["geo.region"], "LK-31");
  assert.equal(geo.ICBM, "6.0535, 80.221");
});
