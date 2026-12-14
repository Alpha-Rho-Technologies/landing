/*
 * Fund page copy, served at /fund/. Run `npm run build` after editing.
 *
 * Colours, fonts, share image and the Research and Contact links come from
 * content.js and seo.js.
 */

window.FUND_PAGE = {

  path: "fund/",

  headline: "GBVIII Global Dynamic Allocation",

  // Rendered above the numbered steps.
  paragraphs: [
    "The fund targets a return of Euribor + 5% with minimal volatility.",
  ],

  processHeading: "Investment process:",

  // Numbering is applied by CSS, so steps can be reordered freely.
  // Unlike paragraphs and closing, steps do not render [label](url) links.
  steps: [
    "Identify and quantify the macro regime the market is pricing.",
    "Assess the probabilities of regime transition.",
    "Identify what assets outperform on a risk-adjusted basis under the defined scenario.",
  ],

  // Rendered below the numbered steps.
  closing: [
    "Our research doesn’t focus on predicting the future, but on preparing the portfolio for diverse outcomes, outperforming across macroeconomic regimes.",
  ],

  // The link row reads: Track Record, Research, Contact. The logo links home.
  links: {
    trackRecordUrl: "https://markets.ft.com/data/funds/tearsheet/summary?s=ES0131445159:EUR",
  },

  // {isin} is filled in from the field below.
  disclaimer: {
    text: "Open-ended UCITS fund (ISIN: {isin}), currently open to new investors. Contact us if interested.",
    isin: "ES0131445159",
  },

  seo: {
    title:            "GBVIII Global Dynamic Allocation — Alpha Rho Technologies",
    description:      "GBVIII Global Dynamic Allocation (ISIN ES0131445159) — the open-ended UCITS fund implementing Alpha Rho Technologies' macro research.",
    shareTitle:       "GBVIII Global Dynamic Allocation",
    shareDescription: "The investment process behind the fund: quantify the macro regime, assess transition probabilities, identify what outperforms.",
  },

};
