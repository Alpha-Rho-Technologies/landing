/*
 * Renders the static site from the content files.
 *
 *   content.js + seo.js  ->  index.html
 *   fund.js              ->  fund/index.html
 *
 * Copy and SEO tags are inlined at build time so crawlers and link-preview
 * bots, which do not run JavaScript, see the full page. sitemap.xml is
 * regenerated from the same page list.
 *
 *   npm run build
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

// The content files assign to `window.*`. Evaluate them against a stub.
function loadAssign(file, name) {
  return new Function('window', `${read(file)}\nreturn window.${name};`)({}) || {};
}

const C = loadAssign('content.js', 'SITE_CONTENT');
const S = loadAssign('seo.js', 'SITE_SEO');
const F = loadAssign('fund.js', 'FUND_PAGE');

// --- helpers ---------------------------------------------------------------

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// `<` must be escaped inside <script type="application/ld+json">.
const jsonForHtml = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');

function lighten(hex, amt) {
  let h = String(hex || '#03324f').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const mix = (c) => Math.round(c + (255 - c) * amt);
  const to2 = (c) => c.toString(16).padStart(2, '0');
  return '#' + to2(mix(r)) + to2(mix(g)) + to2(mix(b));
}

const links = C.links || {};
const accent = C.accentColor || '#03324f';
const accentLight = lighten(accent, 0.62);

// Shared by the prefers-color-scheme rule and the manual override.
const darkVars = [
  '      --bg: #101010;',
  '      --heading: #fafafa;',
  '      --body: #d4d4d4;',
  '      --muted: #8f8f8f;',
  '      --line: #2a2a2a;',
  '      --link: var(--accent-light);',
  '      --logo-filter: invert(1);',
].join('\n');

// --- fragments -------------------------------------------------------------

// Text is escaped first, so [label](url) is the only markup that survives.
const renderInline = (t) => esc(t).replace(
  /\[([^\]]+)\]\(([^)\s]+)\)/g,
  (_, label, url) => `<a href="${url}"`
    + (/^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '')
    + `>${label}</a>`,
);

const renderParagraphs = (list = []) =>
  list.map((t) => `      <p class="body-text">${renderInline(t)}</p>`).join('\n');

// Numerals come from a CSS counter, so the source text carries no numbering.
const renderSteps = (list = [], heading) => list.length
  ? (heading ? `\n      <p class="body-text"><strong>${esc(heading)}</strong></p>` : '')
    + '\n      <ol class="steps">\n'
    + list.map((t) => `        <li>${esc(t)}</li>`).join('\n')
    + '\n      </ol>'
  : '';

const renderNav = (items = []) => items
  .map(({ label, href, external }) => `        <a href="${esc(href)}"`
    + (external ? ' target="_blank" rel="noopener noreferrer"' : '')
    + `>${esc(label)}</a>`)
  .join('\n');

// `{isin}` in the text marks where the identifier goes, which keeps the
// surrounding punctuation under the author's control. Without it, the ISIN is
// appended in brackets.
function renderDisclaimer(d) {
  const cfg = typeof d === 'string' ? { text: d } : (d || {});
  let out = cfg.text ? renderInline(cfg.text) : '';
  if (cfg.isin) {
    const isin = `<span class="isin">${esc(cfg.isin)}</span>`;
    if (out.includes('{isin}')) out = out.replace('{isin}', isin);
    else out += out ? ` (ISIN: ${isin})` : `ISIN: ${isin}`;
  }
  return out;
}

// --- styles ----------------------------------------------------------------

// `prefix` is '' at the root and '../' one directory deep, keeping asset paths
// relative so the site serves from any base path.
const stylesFor = (prefix, lightBackground) => `    /* Self-hosted Geist, latin subset. No third-party font request. */
    @font-face {
      font-family: 'Geist';
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url('${prefix}assets/fonts/geist-latin.woff2') format('woff2');
    }
    @font-face {
      font-family: 'Geist Mono';
      font-style: normal;
      font-weight: 400 500;
      font-display: swap;
      src: url('${prefix}assets/fonts/geist-mono-latin.woff2') format('woff2');
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    ::selection { background: ${accent}; color: #fafafa; }
    a { text-decoration: underline; text-underline-offset: 2px; }

    :root {
      --bg: ${lightBackground};
      --heading: #0a0a0a;
      --body: #171717;
      --muted: #737373;
      --line: #e5e5e5;
      --accent: ${accent};
      --accent-light: ${accentLight};
      --link: var(--accent);
      --logo-filter: none;
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
${darkVars}
      }
    }
    :root[data-theme="dark"] {
${darkVars}
    }

    #page {
      min-height: 100vh;
      width: 100%;
      background: var(--bg);
      color: var(--heading);
      font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
      padding: clamp(24px, 4vh, 48px) clamp(24px, 6vw, 80px) 64px;
      transition: background-color 0.4s ease, color 0.4s ease;
    }

    main {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      gap: 22px;
      max-width: 580px;
    }

    .logo {
      width: clamp(280px, 44vw, 400px);
      height: auto;
      filter: var(--logo-filter);
      transition: filter 0.4s ease;
    }
    .logo-link { display: inline-block; text-decoration: none; }

    h1 {
      margin: 4px 0 0;
      font-size: 20px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--heading);
      transition: color 0.4s ease;
    }

    #paragraphs {
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .body-text {
      margin: 0;
      font-size: 17px;
      line-height: 1.7;
      color: var(--body);
      text-wrap: pretty;
      transition: color 0.4s ease;
    }
    .body-text a { color: var(--link); transition: color 0.4s ease; }

    ol.steps {
      margin: 0;
      padding: 0;
      list-style: none;
      counter-reset: step;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    ol.steps li {
      counter-increment: step;
      position: relative;
      padding-left: 32px;
      font-size: 17px;
      line-height: 1.7;
      color: var(--body);
      text-wrap: pretty;
      transition: color 0.4s ease;
    }
    ol.steps li::before {
      content: counter(step) ".";
      position: absolute;
      left: 0;
      top: 0;
      font-family: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      color: var(--muted);
      transition: color 0.4s ease;
    }

    nav {
      margin: 6px 0 0;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      font-size: 17px;
      line-height: 1.7;
    }
    nav a {
      color: var(--link);
      transition: color 0.4s ease;
    }
    nav a:hover { opacity: 0.7; }

    .divider {
      width: 100%;
      height: 1px;
      background: var(--line);
      margin: 2px 0;
      transition: background-color 0.4s ease;
    }

    .disclaimer {
      margin: 0;
      font-size: 13px;
      line-height: 1.6;
      color: var(--muted);
      text-wrap: pretty;
      transition: color 0.4s ease;
    }
    .disclaimer a { color: var(--link); transition: color 0.4s ease; }
    .disclaimer .isin {
      font-family: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      color: var(--muted);
    }`;

// --- scripts ---------------------------------------------------------------

// Runs in <head> before first paint, so a stored override does not flash.
const themeInit = `  <script>
    try {
      var t = localStorage.getItem('theme');
      if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
    } catch (e) {}
  </script>`;

// The default theme comes from prefers-color-scheme in CSS. This handles the
// manual override only: click the background to flip it, and it persists.
const themeScriptFor = (seo, lightBackground) => `  <script>
    (function () {
      var root = document.documentElement;
      var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
      var colors = { light: '${lightBackground}', dark: '${seo.themeColorDark || '#101010'}' };

      function resolved() {
        return root.getAttribute('data-theme') || (mq && mq.matches ? 'dark' : 'light');
      }

      // The theme-color metas in <head> are media-gated, so they only ever track
      // the OS setting. While an override is active the browser chrome needs an
      // ungated meta ahead of them; without one it keeps the OS colour.
      var chrome = document.createElement('meta');
      chrome.setAttribute('name', 'theme-color');

      function syncChrome() {
        if (!root.getAttribute('data-theme')) {
          if (chrome.parentNode) chrome.parentNode.removeChild(chrome);
          return;
        }
        chrome.setAttribute('content', colors[resolved()]);
        if (!chrome.parentNode) document.head.insertBefore(chrome, document.head.firstChild);
      }

      syncChrome();

      document.getElementById('page').addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) return;
        var sel = window.getSelection && window.getSelection();
        if (sel && String(sel).length > 0) return;
        root.setAttribute('data-theme', resolved() === 'dark' ? 'light' : 'dark');
        try { localStorage.setItem('theme', root.getAttribute('data-theme')); } catch (e) {}
        syncChrome();
      });
    })();
  </script>`;

// --- page shell ------------------------------------------------------------

function renderPage({ prefix, seo, headline, paragraphs, processHeading, steps, closing, nav, disclaimer, ld, logoHref }) {
  const lightBackground = seo.themeColor || '#fafafa';
  const shareTitle = seo.shareTitle ?? seo.title;
  const shareDesc = seo.shareDescription ?? seo.description;
  const lang = seo.language || 'en';
  const alt = esc(seo.siteName || 'Alpha Rho Technologies');

  const logo = `<img class="logo" src="${prefix}assets/Long_logo_black.webp" alt="${alt}" width="953" height="221" fetchpriority="high" decoding="async">`;
  const logoBlock = logoHref
    ? `      <a class="logo-link" href="${esc(logoHref)}" aria-label="${alt} — home">${logo}</a>`
    : `      ${logo}`;

  // No small print means no footer and no divider.
  const footer = disclaimer
    ? `      <div class="divider"></div>\n      <p class="disclaimer">${disclaimer}</p>\n`
    : '';

  const closingHtml = (closing || []).length ? '\n' + renderParagraphs(closing) : '';

  return `<!DOCTYPE html>
<!-- Generated by build.mjs. Edit content.js, seo.js or fund.js, then: npm run build -->
<html lang="${esc(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>${esc(seo.title)}</title>
  <meta name="description" content="${esc(seo.description)}">
  <link rel="canonical" href="${esc(seo.canonicalUrl)}">
  <meta name="robots" content="${esc(seo.robots || 'index, follow')}">
  <meta name="theme-color" content="${esc(lightBackground)}" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="${esc(seo.themeColorDark || '#101010')}" media="(prefers-color-scheme: dark)">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(seo.siteName)}">
  <meta property="og:title" content="${esc(shareTitle)}">
  <meta property="og:description" content="${esc(shareDesc)}">
  <meta property="og:url" content="${esc(seo.canonicalUrl)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${esc(seo.shareImage)}">
  <meta property="og:image:secure_url" content="${esc(seo.shareImage)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="${esc(seo.shareImageWidth || 1200)}">
  <meta property="og:image:height" content="${esc(seo.shareImageHeight || 630)}">
  <meta property="og:image:alt" content="${esc(seo.shareImageAlt || seo.siteName)}">

  <meta name="twitter:card" content="${(seo.shareImageWidth || 1200) >= 300 ? 'summary_large_image' : 'summary'}">
  <meta name="twitter:title" content="${esc(shareTitle)}">
  <meta name="twitter:description" content="${esc(shareDesc)}">
  <meta name="twitter:image" content="${esc(seo.shareImage)}">
  <meta name="twitter:image:alt" content="${esc(seo.shareImageAlt || seo.siteName)}">

  <script type="application/ld+json">
${jsonForHtml(ld)}
  </script>

  <link rel="preload" href="${prefix}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${prefix}assets/Long_logo_black.webp" as="image">

  <link rel="icon" href="${prefix}assets/favicon/favicon.ico" sizes="any">
  <link rel="icon" href="${prefix}assets/favicon/favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="${prefix}assets/favicon/apple-touch-icon.png">
  <link rel="manifest" href="${prefix}assets/favicon/site.webmanifest">

  <style>
${stylesFor(prefix, lightBackground)}
  </style>

${themeInit}
</head>
<body>
  <div id="page">
    <main>
${logoBlock}
      <h1>${esc(headline)}</h1>
      <div id="paragraphs">
${renderParagraphs(paragraphs)}
      </div>${renderSteps(steps, processHeading)}${closingHtml}
      <nav>
${renderNav(nav)}
      </nav>
${footer}    </main>
  </div>

${themeScriptFor(seo, lightBackground)}
</body>
</html>
`;
}

// --- pages -----------------------------------------------------------------

const contactHref = `mailto:${links.contactEmail || ''}`;
const researchHref = links.researchUrl || '#';
const fundPath = F.path || 'fund/';
const fundUrl = new URL(fundPath, S.canonicalUrl).href;

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: S.siteName || S.title,
  ...(S.legalName ? { legalName: S.legalName } : {}),
  url: S.canonicalUrl,
  logo: new URL('assets/favicon/web-app-manifest-512x512.png', S.canonicalUrl).href,
  ...(S.shareImage ? { image: S.shareImage } : {}),
  ...(S.description ? { description: S.description } : {}),
  ...(links.contactEmail ? { email: links.contactEmail } : {}),
  ...(links.linkedinUrl ? { sameAs: [links.linkedinUrl] } : {}),
};

// The fund page inherits the shared SEO values and overrides its own.
const fundSeo = { ...S, ...(F.seo || {}), canonicalUrl: fundUrl };
const fundIsin = (F.disclaimer || {}).isin;

const fundLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: F.headline || fundSeo.title,
  ...(fundSeo.description ? { description: fundSeo.description } : {}),
  url: fundUrl,
  isPartOf: { '@type': 'WebSite', name: S.siteName, url: S.canonicalUrl },
  publisher: { '@type': 'Organization', name: S.siteName, url: S.canonicalUrl },
  // Identify the instrument itself, not just the page describing it.
  ...(fundIsin ? {
    about: {
      '@type': 'InvestmentFund',
      name: F.headline,
      identifier: { '@type': 'PropertyValue', propertyID: 'ISIN', value: fundIsin },
    },
  } : {}),
};

const pages = [
  {
    out: 'index.html',
    loc: S.canonicalUrl,
    priority: '1.0',
    page: {
      prefix: '',
      seo: S,
      headline: C.headline,
      paragraphs: C.paragraphs,
      steps: [],
      logoHref: null,
      nav: [
        { label: 'Contact', href: contactHref },
        { label: 'Fund', href: fundPath },
        { label: 'Research', href: researchHref },
        { label: 'LinkedIn', href: links.linkedinUrl || '#', external: true },
      ],
      disclaimer: renderDisclaimer(C.disclaimer),
      ld: orgLd,
    },
  },
  {
    out: `${fundPath.replace(/\/$/, '')}/index.html`,
    loc: fundUrl,
    priority: '0.8',
    page: {
      prefix: '../',
      seo: fundSeo,
      headline: F.headline,
      paragraphs: F.paragraphs,
      processHeading: F.processHeading,
      steps: F.steps,
      closing: F.closing,
      logoHref: '../',
      nav: [
        { label: 'Track Record', href: (F.links || {}).trackRecordUrl || '#', external: true },
        { label: 'Research', href: researchHref },
        { label: 'Contact', href: contactHref },
      ],
      disclaimer: renderDisclaimer(F.disclaimer),
      ld: fundLd,
    },
  },
];

// --- output ----------------------------------------------------------------

for (const { out, page } of pages) {
  const target = new URL(out, here);
  if (out.includes('/')) mkdirSync(new URL('.', target), { recursive: true });
  writeFileSync(target, renderPage(page));
  console.log(`wrote ${out}`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ loc, priority }) => `  <url>
    <loc>${esc(loc)}</loc>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(new URL('sitemap.xml', here), sitemap);
console.log(`wrote sitemap.xml (${pages.length} urls)`);
