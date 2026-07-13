/* ============================================================================
 *  BUILD SCRIPT — generates a fully static index.html
 * ----------------------------------------------------------------------------
 *  Reads your two editable files (content.js + seo.js) and bakes every word and
 *  every SEO tag directly into index.html, so search engines AND social-media
 *  link previews (which do NOT run JavaScript) all see the content.
 *
 *  Run it after editing content.js or seo.js:   npm run build   (or: node build.mjs)
 * ========================================================================== */

import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

// content.js / seo.js assign to `window.*`; run them with a fake window and grab it.
function loadAssign(file, name) {
  const code = read(file);
  return new Function('window', `${code}\nreturn window.${name};`)({}) || {};
}

const C = loadAssign('content.js', 'SITE_CONTENT');
const S = loadAssign('seo.js', 'SITE_SEO');

// --- helpers ---------------------------------------------------------------
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Escape for a JSON string embedded in <script type="application/ld+json">.
const jsonForHtml = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');

function lighten(hex, amt) {
  let h = String(hex || '#03324f').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const mix = (c) => Math.round(c + (255 - c) * amt);
  const to2 = (c) => c.toString(16).padStart(2, '0');
  return '#' + to2(mix(r)) + to2(mix(g)) + to2(mix(b));
}

// --- derive values ---------------------------------------------------------
const links = C.links || {};
const accent = C.accentColor || '#03324f';
const accentLight = lighten(accent, 0.62);

// Dark-mode custom properties, shared by the device-preference rule and the manual override.
const darkVars = [
  '      --bg: #0a0a0a;',
  '      --heading: #fafafa;',
  '      --body: #d4d4d4;',
  '      --muted: #8f8f8f;',
  '      --line: #2a2a2a;',
  '      --link: var(--accent-light);',
  '      --logo-filter: invert(1);',
].join('\n');

const paragraphs = (C.paragraphs || [])
  .map((t) => `      <p class="body-text">${esc(t)}</p>`)
  .join('\n');

const d = C.disclaimer || {};
let disclaimer = d.text ? esc(d.text) + ' ' : '';
if (d.fundName) {
  disclaimer += `<a href="${esc(d.fundUrl || '#')}" target="_blank" rel="noopener noreferrer">${esc(d.fundName)}</a>`;
}
if (d.isin) {
  disclaimer += ` (ISIN: <span class="isin">${esc(d.isin)}</span>)`;
}

const shareTitle = S.shareTitle ?? S.title;
const shareDesc = S.shareDescription ?? S.description;
const lang = S.language || 'en';

// Google structured data (Organization).
const ld = {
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

// --- assemble the page -----------------------------------------------------
const html = `<!DOCTYPE html>
<!--
  GENERATED FILE — do not edit by hand.
  Edit content.js (text) or seo.js (SEO), then run:  npm run build
-->
<html lang="${esc(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <!-- Primary SEO -->
  <title>${esc(S.title)}</title>
  <meta name="description" content="${esc(S.description)}">
  <link rel="canonical" href="${esc(S.canonicalUrl)}">
  <meta name="robots" content="${esc(S.robots || 'index, follow')}">
  <meta name="theme-color" content="${esc(S.themeColor || '#fafafa')}" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="${esc(S.themeColorDark || '#0a0a0a')}" media="(prefers-color-scheme: dark)">

  <!-- Open Graph (Facebook, LinkedIn, Slack, WhatsApp, Discord, iMessage, Pinterest…) -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(S.siteName)}">
  <meta property="og:title" content="${esc(shareTitle)}">
  <meta property="og:description" content="${esc(shareDesc)}">
  <meta property="og:url" content="${esc(S.canonicalUrl)}">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${esc(S.shareImage)}">
  <meta property="og:image:secure_url" content="${esc(S.shareImage)}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="${esc(S.shareImageWidth || 1200)}">
  <meta property="og:image:height" content="${esc(S.shareImageHeight || 630)}">
  <meta property="og:image:alt" content="${esc(S.shareImageAlt || S.siteName)}">

  <!-- Twitter / X -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(shareTitle)}">
  <meta name="twitter:description" content="${esc(shareDesc)}">
  <meta name="twitter:image" content="${esc(S.shareImage)}">
  <meta name="twitter:image:alt" content="${esc(S.shareImageAlt || S.siteName)}">

  <!-- Structured data -->
  <script type="application/ld+json">
${jsonForHtml(ld)}
  </script>

  <!-- Start the important downloads immediately, in parallel with parsing. -->
  <link rel="preload" href="assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/Long_logo_black.webp" as="image">

  <!-- Favicons -->
  <link rel="icon" href="assets/favicon/favicon.ico" sizes="any">
  <link rel="icon" href="assets/favicon/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="assets/favicon/favicon-48x48.png" type="image/png" sizes="48x48">
  <link rel="apple-touch-icon" href="assets/favicon/apple-touch-icon.png">
  <link rel="manifest" href="assets/favicon/site.webmanifest">

  <style>
    /* Self-hosted Geist (latin, variable) — no third-party font request. */
    @font-face {
      font-family: 'Geist';
      font-style: normal;
      font-weight: 400 700;
      font-display: swap;
      src: url('assets/fonts/geist-latin.woff2') format('woff2');
    }
    @font-face {
      font-family: 'Geist Mono';
      font-style: normal;
      font-weight: 400 500;
      font-display: swap;
      src: url('assets/fonts/geist-mono-latin.woff2') format('woff2');
    }

    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    ::selection { background: ${accent}; color: #fafafa; }
    a { text-decoration: underline; text-underline-offset: 2px; }

    /* Light theme — the default, and what shows when the device is set to light. */
    :root {
      --bg: #fafafa;
      --heading: #0a0a0a;
      --body: #171717;
      --muted: #737373;
      --line: #e5e5e5;
      --accent: ${accent};
      --accent-light: ${accentLight};
      --link: var(--accent);
      --logo-filter: none;
    }
    /* Follow the visitor's device setting automatically (unless they force light). */
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
${darkVars}
      }
    }
    /* Manual override: clicking the background forces dark; clicking again forces light. */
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
      width: clamp(240px, 44vw, 400px);
      height: auto;
      filter: var(--logo-filter);
      transition: filter 0.4s ease;
    }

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
    }
  </style>
</head>
<body>
  <div id="page">
    <main>
      <img class="logo" src="assets/Long_logo_black.webp" alt="${esc(S.siteName || 'Alpha Rho Technologies')}" width="953" height="221" fetchpriority="high" decoding="async">
      <h1>${esc(C.headline)}</h1>
      <div id="paragraphs">
${paragraphs}
      </div>
      <nav>
        <a href="mailto:${esc(links.contactEmail || '')}">Contact</a>
        <a href="${esc(links.researchUrl || '#')}">Research</a>
        <a href="${esc(links.linkedinUrl || '#')}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </nav>
      <div class="divider"></div>
      <p class="disclaimer">${disclaimer}</p>
    </main>
  </div>

  <!-- Theme defaults to the device setting (handled in CSS). This only powers the
       manual override: click the background to flip, click again to flip back. -->
  <script>
    (function () {
      var root = document.documentElement;
      var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
      document.getElementById('page').addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) return;      // ignore link clicks
        var sel = window.getSelection && window.getSelection();
        if (sel && String(sel).length > 0) return;                  // ignore text selection
        var forced = root.getAttribute('data-theme');               // 'dark' | 'light' | null
        var isDark = forced ? forced === 'dark' : !!(mq && mq.matches);
        root.setAttribute('data-theme', isDark ? 'light' : 'dark'); // flip what's shown now
      });
    })();
  </script>
</body>
</html>
`;

writeFileSync(new URL('index.html', here), html);
console.log('✓ Built index.html  (' + (C.paragraphs || []).length + ' paragraphs, SEO baked in)');
