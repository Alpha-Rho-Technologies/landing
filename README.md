# alpharhotech.com

Static two-page site for Alpha Rho Technologies, deployed to GitHub Pages.

| Page | Source | Output |
| --- | --- | --- |
| Home | `content.js` + `seo.js` | `index.html` |
| Fund | `fund.js` | `fund/index.html` |

## Editing

Copy and SEO values live in the three content files. Nothing else needs to be
touched to change wording, links or metadata.

```
npm run build
```

`build.mjs` inlines the copy, the stylesheet and every meta tag into each page,
so crawlers and link-preview bots see a complete document without running
JavaScript. It also regenerates `sitemap.xml` from the same page list.

To preview locally:

```
npm run preview
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which rebuilds the
pages and publishes `index.html`, `fund/`, `assets/`, `robots.txt`,
`sitemap.xml` and `CNAME` to Pages.

## Notes

- Fonts are self-hosted (Geist, latin subset). No third-party requests.
- Asset paths are relative, so the site serves correctly from any base path.
- Theme follows `prefers-color-scheme`. Clicking the page background overrides
  it, and the choice persists across pages via `localStorage`.
