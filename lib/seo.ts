import type { Metadata } from "next";
import type { Tool } from "./tools";

export const SITE_URL = "https://liar.baby";
export const SITE_HOST = new URL(SITE_URL).host;
export const SITE_NAME = "liar";
export const SITE_TITLE = "liar: small tools for small jobs";
export const SITE_DESCRIPTION =
  "Free tools for images, audio, video, PDFs, colour, text and code. Remove backgrounds, convert media, edit PDFs, check a subnet, sign a message and more. No signup.";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function toolMetadata(tool: Tool): Metadata {
  const path = `/tools/${tool.slug}`;
  const title = tool.name.toLowerCase();
  return {
    title,
    description: tool.description,
    keywords: tool.keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      siteName: SITE_NAME,
      title,
      description: tool.description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: tool.description,
    },
  };
}

const publisher = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
};

function softwareApplication(tool: Tool) {
  return {
    "@type": "SoftwareApplication",
    name: tool.name,
    url: absoluteUrl(`/tools/${tool.slug}`),
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: "Browser tool",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: tool.keywords,
    publisher,
  };
}

export function toolJsonLd(tool: Tool) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      softwareApplication(tool),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "liar", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Tools", item: `${SITE_URL}/` },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.name,
            item: absoluteUrl(`/tools/${tool.slug}`),
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}

export function homeJsonLd(tools: Tool[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher,
      },
      {
        "@type": "WebApplication",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        featureList: tools.map((tool) => tool.name),
      },
      {
        "@type": "ItemList",
        name: "liar tools",
        itemListElement: tools.map((tool, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: tool.name,
          url: absoluteUrl(`/tools/${tool.slug}`),
        })),
      },
    ],
  };
}
