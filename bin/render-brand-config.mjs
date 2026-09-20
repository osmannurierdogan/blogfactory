import { derivePalette } from './derive-palette.mjs';

/**
 * Renders a fresh src/config/brand.config.ts for a scaffolded project.
 * Keeps the same BrandConfig shape as the template — analytics/notion/newsletter
 * fields stay wired to env vars, only the brand-identity fields get literal values.
 *
 * The CLI asks for five colors; the surface/border/muted tokens BaseLayout needs
 * are derived from them (see derive-palette.mjs) and written out as literals so
 * they can be hand-tuned afterwards.
 */
export function renderBrandConfig({ brandName, tagline, domain, storeUrl, language, colors, fonts }) {
  const palette = derivePalette(colors);

  return `export interface BrandConfig {
  brandName: string;
  /** Wordmark image shown in the header/footer. Empty string renders \`brandName\` as text. */
  logo: string;
  tagline: string;
  domain: string;
  storeUrl: string;
  language: "en" | "tr";

  theme: {
    colors: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
      /** Cards and raised surfaces — sits lighter than \`background\`. */
      surface: string;
      /** Quiet section bands (footer, callouts). */
      panel: string;
      /** Inverted band background for high-contrast moments. */
      ink: string;
      border: string;
      /** Hover/active borders. */
      borderStrong: string;
      /** Meta text, excerpts. Must clear 4.5:1 on \`surface\`. */
      mutedText: string;
      /** Decorative accent — rules and dividers only, never text. */
      accentSoft: string;
    };
    fonts: {
      heading: string;
      body: string;
      /** Long-form article body. */
      serifBody: string;
    };
    logoUrl: string;
    faviconUrl: string;
  };

  analytics: {
    ga4Id: string;
    metaPixelId: string;
    metaConversionApiToken?: string;
    gtmId: string;
  };

  notion: {
    blogPostsDatabaseId: string;
    sitePagesDatabaseId: string;
    apiKeyEnvVar: string;
  };

  newsletter: {
    beehiivPublicationId: string;
    embedFormId: string;
  };

  social: {
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };

  seo: {
    defaultOgImage: string;
    twitterHandle?: string;
  };
}

/**
 * Single source of truth for brand-specific values. To spin up another
 * brand, run \`npx blogfactory\` again, or edit these values directly.
 *
 * Every color below is emitted into \`:root\` by BaseLayout.astro. The surface,
 * border and muted values were derived from the five colors you entered and
 * checked for 4.5:1 contrast — edit them freely, but re-check contrast if you
 * change the accent or the muted text.
 */
export const brandConfig: BrandConfig = {
  brandName: ${JSON.stringify(brandName)},
  logo: "",
  tagline: ${JSON.stringify(tagline)},
  domain: ${JSON.stringify(domain)},
  storeUrl: ${JSON.stringify(storeUrl)},
  language: ${JSON.stringify(language)},

  theme: {
    colors: {
      primary: ${JSON.stringify(palette.primary)},
      secondary: ${JSON.stringify(palette.secondary)},
      accent: ${JSON.stringify(palette.accent)},
      background: ${JSON.stringify(palette.background)},
      text: ${JSON.stringify(palette.text)},
      surface: ${JSON.stringify(palette.surface)},
      panel: ${JSON.stringify(palette.panel)},
      ink: ${JSON.stringify(palette.ink)},
      border: ${JSON.stringify(palette.border)},
      borderStrong: ${JSON.stringify(palette.borderStrong)},
      mutedText: ${JSON.stringify(palette.mutedText)},
      accentSoft: ${JSON.stringify(palette.accentSoft)}
    },
    fonts: {
      heading: ${JSON.stringify(fonts.heading)},
      body: ${JSON.stringify(fonts.body)},
      serifBody: ${JSON.stringify(fonts.serifBody)}
    },
    logoUrl: "/logo.svg",
    faviconUrl: "/favicon.svg"
  },

  analytics: {
    ga4Id: import.meta.env.PUBLIC_GA4_ID ?? "",
    metaPixelId: import.meta.env.PUBLIC_META_PIXEL_ID ?? "",
    metaConversionApiToken: import.meta.env.META_CONVERSION_API_TOKEN,
    gtmId: import.meta.env.PUBLIC_GTM_ID ?? ""
  },

  notion: {
    blogPostsDatabaseId: import.meta.env.NOTION_BLOG_POSTS_DATABASE_ID ?? "",
    sitePagesDatabaseId: import.meta.env.NOTION_SITE_PAGES_DATABASE_ID ?? "",
    apiKeyEnvVar: "NOTION_API_KEY"
  },

  newsletter: {
    beehiivPublicationId: import.meta.env.PUBLIC_BEEHIIV_PUBLICATION_ID ?? "",
    embedFormId: import.meta.env.PUBLIC_BEEHIIV_EMBED_FORM_ID ?? ""
  },

  social: {},

  seo: {
    defaultOgImage: "/og-image.png"
  }
};
`;
}
