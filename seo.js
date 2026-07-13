/* ============================================================================
 *  ALPHA RHO TECHNOLOGIES — SEO SETTINGS
 * ----------------------------------------------------------------------------
 *  Controls the browser-tab title, the Google search result, and the preview
 *  card shown when the link is shared (LinkedIn, X, Slack, WhatsApp, iMessage…).
 *
 *  HOW TO USE:  edit the text between the "quotes", save, then run:  npm run build
 *  (that command bakes these values into index.html so every platform sees them).
 *
 *  Keep the "quotation marks" and the commas exactly where they are.
 * ========================================================================== */

window.SITE_SEO = {

  /* ---- Core (browser tab + Google search result) ---- */
  title: "Alpha Rho Technologies — Next Generation Investment Strategies",
  description: "Alpha Rho Technologies develops next-generation, data-driven investment strategies, harnessing state-of-the-art technology to deliver consistent, risk-adjusted outperformance across macroeconomic regimes.",
  canonicalUrl: "https://alpharhotech.com/",
  language: "en",                                 // <html lang="…">
  themeColor: "#fafafa",                          // mobile browser UI color (light mode)
  themeColorDark: "#0a0a0a",                      // mobile browser UI color (dark mode)
  robots: "index, follow, max-image-preview:large",

  /* ---- Share card (the preview when the link is posted anywhere) ---- */
  siteName: "Alpha Rho Technologies",
  shareTitle: "Alpha Rho Technologies — Next Generation Investment Strategies",
  shareDescription: "Data-driven investment research engineered to deliver consistent, risk-adjusted outperformance across macroeconomic regimes.",
  shareImage: "https://alpharhotech.com/assets/og-image.png",
  shareImageAlt: "Alpha Rho Technologies",
  shareImageWidth: 1200,                          // matches assets/og-image.png
  shareImageHeight: 630,

  /* ---- Company details (used for Google's structured data) ---- */
  legalName: "Alpha Rho Technologies LLC",
  // Contact email and LinkedIn are read from content.js so you only set them once.

};
