/*
 * Site-wide SEO and share-card values. Run `npm run build` after editing.
 *
 * The fund page inherits everything here and overrides its own title and
 * description in fund.js.
 */

window.SITE_SEO = {

  title: "Alpha Rho Technologies — Next-Gen Macro Research",
  description: "Alpha Rho Technologies is a research and development company harnessing state-of-the-art technology to deliver actionable global macro insights.",
  canonicalUrl: "https://alpharhotech.com/",
  language: "en",
  themeColor: "#fafafa",
  themeColorDark: "#0a0a0a",
  robots: "index, follow, max-image-preview:large",

  siteName: "Alpha Rho Technologies",
  shareTitle: "Alpha Rho Technologies — Next-Gen Macro Research",
  shareDescription: "Harnessing the analytical and learning power of state-of-the-art technology to deliver actionable global macro insights.",
  // Square and under 300px so WhatsApp renders the compact preview
  // (thumbnail left, title and description right) instead of the hero card.
  shareImage: "https://alpharhotech.com/assets/og-square.png",
  shareImageAlt: "Alpha Rho Technologies",
  shareImageWidth: 256,
  shareImageHeight: 256,

  // Used in the Organization structured data. Email and LinkedIn come from content.js.
  legalName: "Alpha Rho Technologies LLC",

};
