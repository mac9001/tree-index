import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://treeindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'trees.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtHeight(m) {
  const ft = m * 3.28084;
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${ft.toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

function fmtDia(m) {
  if (m === null || m === undefined) return 'Unmeasured';
  const ft = m * 3.28084;
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 2 })} m (${ft.toLocaleString('en-US', { maximumFractionDigits: 1 })} ft)`;
}

function fmtVol(m3) {
  if (m3 === null || m3 === undefined) return 'Unmeasured';
  const cuFt = Math.round(m3 * 35.3147);
  return `${m3.toLocaleString('en-US', { maximumFractionDigits: 1 })} m³ (${cuFt.toLocaleString('en-US')} ft³)`;
}

function fmtYear(year) {
  return year < 0 ? `${Math.abs(year).toLocaleString('en-US')} BCE` : `${year.toLocaleString('en-US')} CE`;
}

function getTreeEndYear(t) {
  if (t.status_id === 'fallen-dead') {
    return Math.min(2026, t.germination_year + t.estimated_age_years);
  }
  return 2026;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const LIST_ROUTES = [
  ['tallest-living-trees', 'Tallest Living Trees on Earth — Top 10'],
  ['largest-volume', 'Largest Single-Stem Volume — Top 10 Trees'],
  ['oldest-individual-trees', 'Oldest Non-Clonal Individual Trees — Top 10'],
  ['widest-trunks', 'Widest Trunk Diameters — Top 10 Trees'],
  ['baobabs-and-tropical-giants', 'Legendary Baobabs & Tropical Giants — Top 10'],
  ['yews-and-sacred-trees', 'Ancient Yews & Sacred Trees — Top 10'],
  ['oldest-clonal-colonies', 'Oldest Clonal Colonies & Multi-Stem Survivors — Top 10'],
  ['california-redwoods-and-sequoias', 'California Redwoods & Giant Sequoias — Top 10'],
];

const routes = [
  {
    path: '/',
    title: 'Ancient & Giant Trees Index — Record-Breaking Trees Atlas & Living Timeline',
    description: `Explore ${data.counts.trees} documented ancient, tallest, widest, largest-volume, and iconic trees and clonal colonies across ${data.counts.countries} countries with Natural Earth maps and Living Timelines.`,
  },
  {
    path: '/trees/',
    title: 'All Ancient & Giant Trees — Tree Index Directory',
    description: `Filter and sort all ${data.counts.trees} record-breaking trees and clonal colonies by region, species group, record type, status, height, volume, diameter, and age.`,
  },
  {
    path: '/compare/',
    title: 'Compare Ancient & Giant Trees — Tree Comparer',
    description: 'Side-by-side comparison of any two trees across height, trunk diameter, wood volume, estimated age, overlapping lifespans, and Statue of Liberty height scale.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Ancient & Giant Tree Lists — Tree Index',
    description: 'Eight curated Top 10 rankings spanning tallest living trees, largest wood volumes, oldest individuals, widest trunks, baobabs, sacred yews, clonal colonies, and California redwoods.',
  },
  {
    path: '/about/',
    title: 'About Ancient & Giant Trees Index — Methodology & Sources',
    description: 'How Tree Index compiles its normalized SQLite dataset, separates clonal and non-clonal ages, and plots Natural Earth maps and Living Timelines.',
  },
  {
    path: '/contact/',
    title: 'Contact Ancient & Giant Trees Index',
    description: 'Submit botanical measurement updates, dendrochronology citations, conservation status changes, or tree nominations to Tree Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Tree Index',
    description: 'Privacy Policy for Ancient & Giant Trees Index.',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Tree Index',
    description: 'Terms of Use for Ancient & Giant Trees Index.',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Tree Index`,
    description: `Explore the ${title} ranking compiled from Tree Index’s normalized SQLite atlas of ${data.counts.trees} documented ancient and giant trees.`,
  });
}

for (const r of data.regions) {
  routes.push({
    path: `/regions/${r.id}/`,
    title: `${r.name} Ancient & Giant Trees — Tree Index`,
    description: r.description,
  });
}

for (const g of data.species_groups) {
  routes.push({
    path: `/species-groups/${g.id}/`,
    title: `${g.name} — Ancient & Giant Trees Index`,
    description: g.description,
  });
}

for (const rt of data.record_types) {
  routes.push({
    path: `/record-types/${rt.id}/`,
    title: `${rt.name} Trees — Ancient & Giant Trees Index`,
    description: rt.description,
  });
}

for (const st of data.statuses) {
  routes.push({
    path: `/statuses/${st.id}/`,
    title: `${st.name} Trees — Ancient & Giant Trees Index`,
    description: st.description,
  });
}

for (const co of data.countries) {
  routes.push({
    path: `/countries/${co.id}/`,
    title: `${co.name} Ancient & Giant Trees — Tree Index`,
    description: `Documented ancient, tallest, widest, largest-volume, and iconic trees in ${co.name} with coordinates, Living Timelines, and ecology notes.`,
  });
}

for (const t of data.trees) {
  const endYear = getTreeEndYear(t);
  const libertyRatio = t.height_m / 93;
  const storyHeight = Math.round(t.height_m / 3);
  const scaleAnswer =
    t.height_m >= 93
      ? `At ${fmtHeight(t.height_m)}, ${t.common_name} rises taller than the Statue of Liberty (93 m / 305 ft)—roughly ${libertyRatio.toFixed(2)}× its height, or equivalent to a ${storyHeight}-story building.`
      : t.height_m >= 30
        ? `Measuring ${fmtHeight(t.height_m)}, ${t.common_name} reaches roughly ${Math.round(libertyRatio * 100)}% of the Statue of Liberty’s 93-meter height—comparable to a ${storyHeight}-story tower.`
        : `At ${fmtHeight(t.height_m)} (about ${storyHeight} stories), its renown comes from longevity, canopy spread, clonal survival, or massive girth rather than raw height.`;

  const faqEntities = [
    {
      '@type': 'Question',
      name: `Where is ${t.common_name} located and what species is it?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${t.common_name} (${t.scientific_name}) grows at ${t.location_name}, ${t.country_name} (${t.region_name}), centered near ${t.lat.toFixed(3)}°, ${t.lon.toFixed(3)}°. It is protected or recorded under: ${t.unesco_or_protected}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How tall and wide is ${t.common_name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${t.common_name} measures ${fmtHeight(t.height_m)} tall (#${t.height_rank} in Tree Index), with a trunk diameter of ${fmtDia(t.trunk_diameter_m)}${t.volume_m3 !== null ? ` and a stem volume of ${fmtVol(t.volume_m3)}` : ''}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How old is ${t.common_name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Its estimated age is ~${t.estimated_age_years.toLocaleString('en-US')} yrs, dating germination to roughly ${fmtYear(t.germination_year)}${t.status_id === 'fallen-dead' ? ` before its documented loss around ${fmtYear(endYear)}` : ''}. ${t.is_clonal ? 'Because it is a clonal or prop-rooting organism, that figure reflects the continuous genetic lineage rather than one single woody stem.' : 'That span represents a non-clonal individual organism.'}`,
      },
    },
    {
      '@type': 'Question',
      name: `What makes ${t.common_name} ecologically notable?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: t.ecology_note,
      },
    },
    {
      '@type': 'Question',
      name: `What is the conservation status and history of ${t.common_name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Its current index status is ${t.status_name}. ${t.history_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `How does ${t.common_name} compare in height to the Statue of Liberty?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: scaleAnswer,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Tree Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: t.region_name, item: `${SITE_URL}/regions/${t.region_id}/` },
    { '@type': 'ListItem', position: 3, name: t.country_name, item: `${SITE_URL}/countries/${t.country_id}/` },
    { '@type': 'ListItem', position: 4, name: t.common_name, item: `${SITE_URL}/trees/${t.id}/` },
  ];

  const pageTitle = `${t.common_name} (${t.scientific_name}) — Height, Age, Map & Timeline | Tree Index`;
  const pageDesc = `${t.common_name} in ${t.country_name}: ${fmtHeight(t.height_m)} tall, ~${t.estimated_age_years.toLocaleString('en-US')} yrs old (${t.species_group_name}). ${t.summary}`.slice(0, 160);

  routes.push({
    path: `/trees/${t.id}/`,
    title: pageTitle,
    description: pageDesc,
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: pageTitle,
            description: t.summary,
            url: `${SITE_URL}/trees/${t.id}/`,
            mainEntityOfPage: `${SITE_URL}/trees/${t.id}/`,
            author: { '@type': 'Organization', name: 'Ancient & Giant Trees Index' },
            publisher: { '@type': 'Organization', name: 'Ancient & Giant Trees Index' },
            about: {
              '@type': 'Place',
              name: t.common_name,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: t.lat,
                longitude: t.lon,
              },
            },
            sameAs: t.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${t.wikipedia_slug}`] : undefined,
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
