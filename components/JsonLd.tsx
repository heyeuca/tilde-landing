import {
  APP_STORE_URL,
  content,
  DOWNLOAD_URL,
  GITHUB_URL,
  LANG_HOME,
  LICENSE_URL,
  PUBLISHER,
  SITE_URL,
  type Lang,
} from "@/lib/content";

const IN_LANGUAGE: Record<Lang, string> = {
  en: "en",
  ko: "ko",
  ja: "ja",
  zh: "zh-Hans",
};

// schema.org SoftwareApplication + FAQPage. Rendered per locale so the text
// matches the page; the download and repo URLs are shared.
//
// softwareVersion and dateModified are left out on purpose: the app ships
// every few weeks, and a value hardcoded here would go stale and mislead.
export default function JsonLd({ lang }: { lang: Lang }) {
  const t = content[lang];
  const url = `${SITE_URL}${LANG_HOME[lang]}`;
  const inLanguage = IN_LANGUAGE[lang];
  const publisher = { "@type": "Organization", ...PUBLISHER };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${url}#app`,
        name: "Tilde",
        // The ja headline carries U+200B wrap hints that are only for layout.
        headline: t.hero.title.replace(/\u200B/g, ""),
        description: t.summary,
        url,
        inLanguage,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "macOS 14+",
        downloadUrl: DOWNLOAD_URL,
        installUrl: APP_STORE_URL || undefined,
        license: LICENSE_URL,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: publisher,
        publisher,
        screenshot: t.showcase.items.map(
          (it) => `${SITE_URL}/app-${it.id}-light.png`,
        ),
        image: `${SITE_URL}/opengraph-image.png`,
        sameAs: [GITHUB_URL, APP_STORE_URL].filter(Boolean),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        url,
        inLanguage,
        about: { "@id": `${url}#app` },
        mainEntity: t.faq.items.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no string in the copy can close the script element.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
