export interface ServiceOfferInput {
  name: string;
  description: string;
  serviceType?: string;
}

export interface FaqInput {
  question: string;
  answer: string;
}

export interface HowToStepInput {
  name: string;
  text: string;
}

export interface KnowledgeGraphConfig {
  siteUrl: string;
  name: string;
  legalName?: string;
  alternateNames?: string[];
  description: string;
  slogan?: string;
  logoUrl?: string;
  ogImageUrl?: string;
  email?: string;
  telephone?: string;
  sameAs?: string[];
  knowsAbout?: string[];
  founder?: {
    name: string;
    jobTitle?: string;
    url?: string;
  };
  address?: {
    city: string;
    region: string;
    postalCode: string;
    countryCode: string;
    latitude?: number;
    longitude?: number;
  };
  speakableSelectors?: string[];
  services?: ServiceOfferInput[];
  faqs?: FaqInput[];
  howTo?: {
    name: string;
    description: string;
    steps: HowToStepInput[];
  };
}

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Generates an interconnected Schema.org JSON-LD `@graph` optimized for
 * Google Search, AI Overviews (AEO), Voice Assistants (Speakable), and LLMs (GEO).
 */
export function buildKnowledgeGraph(config: KnowledgeGraphConfig) {
  const base = trimTrailingSlash(config.siteUrl);
  const siteId = `${base}/#website`;
  const pageId = `${base}/#webpage`;
  const orgId = `${base}/#organization`;
  const breadcrumbId = `${base}/#breadcrumb`;

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": siteId,
      url: base,
      name: config.name,
      ...(config.alternateNames?.length
        ? { alternateName: config.alternateNames }
        : {}),
      description: config.description,
      inLanguage: "en",
      publisher: { "@id": orgId },
    },
    {
      "@type": "WebPage",
      "@id": pageId,
      url: base,
      name: config.name,
      description: config.description,
      isPartOf: { "@id": siteId },
      about: { "@id": orgId },
      mainEntity: { "@id": orgId },
      breadcrumb: { "@id": breadcrumbId },
      inLanguage: "en",
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: config.speakableSelectors ?? [
          "h1",
          ".aeo-summary",
          ".aeo-answer",
        ],
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: config.name,
          item: base,
        },
      ],
    },
    {
      "@type": "Organization",
      "@id": orgId,
      name: config.name,
      ...(config.legalName ? { legalName: config.legalName } : {}),
      url: base,
      description: config.description,
      ...(config.slogan ? { slogan: config.slogan } : {}),
      ...(config.logoUrl
        ? { logo: { "@type": "ImageObject", url: config.logoUrl } }
        : {}),
      ...(config.ogImageUrl ? { image: config.ogImageUrl } : {}),
      ...(config.email ? { email: config.email } : {}),
      ...(config.telephone ? { telephone: config.telephone } : {}),
      ...(config.sameAs?.length ? { sameAs: config.sameAs } : {}),
      ...(config.knowsAbout?.length ? { knowsAbout: config.knowsAbout } : {}),
      ...(config.founder
        ? {
            founder: {
              "@type": "Person",
              name: config.founder.name,
              ...(config.founder.jobTitle
                ? { jobTitle: config.founder.jobTitle }
                : {}),
              ...(config.founder.url ? { url: config.founder.url } : {}),
            },
          }
        : {}),
      ...(config.address
        ? {
            address: {
              "@type": "PostalAddress",
              addressLocality: config.address.city,
              addressRegion: config.address.region,
              postalCode: config.address.postalCode,
              addressCountry: config.address.countryCode,
            },
          }
        : {}),
      ...(config.services?.length
        ? {
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: `${config.name} Services`,
              itemListElement: config.services.map((svc, idx) => ({
                "@type": "Offer",
                position: idx + 1,
                itemOffered: {
                  "@type": "Service",
                  name: svc.name,
                  description: svc.description,
                  ...(svc.serviceType ? { serviceType: svc.serviceType } : {}),
                  provider: { "@id": orgId },
                },
              })),
            },
          }
        : {}),
    },
  ];

  if (config.address) {
    graph.push({
      "@type": "ProfessionalService",
      "@id": `${base}/#localbusiness`,
      name: config.name,
      url: base,
      parentOrganization: { "@id": orgId },
      ...(config.email ? { email: config.email } : {}),
      ...(config.telephone ? { telephone: config.telephone } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: config.address.city,
        addressRegion: config.address.region,
        postalCode: config.address.postalCode,
        addressCountry: config.address.countryCode,
      },
      ...(config.address.latitude !== undefined &&
      config.address.longitude !== undefined
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: config.address.latitude,
              longitude: config.address.longitude,
            },
          }
        : {}),
    });
  }

  if (config.howTo && config.howTo.steps.length > 0) {
    graph.push({
      "@type": "HowTo",
      "@id": `${base}/#howto`,
      name: config.howTo.name,
      description: config.howTo.description,
      step: config.howTo.steps.map((s, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: s.name,
        text: s.text,
      })),
    });
  }

  if (config.faqs && config.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${base}/#faq`,
      mainEntity: config.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
