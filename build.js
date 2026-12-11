// Builds the documentation pages from pages/*.html into the site root.
// Usage: node build.js   (no dependencies)
//
// Each file in pages/ starts with a metadata comment:
//   <!-- title: Commands | description: ... -->
// and contains the page body. Every <h2 id="..."> becomes an entry in "On this page".

const fs = require('fs');
const path = require('path');

const REPO = 'https://github.com/rennyunaaaaaa/produce-discord-101';
const DOCS_REPO = 'https://github.com/rennyunaaaaaa/produce-discord-101-docs';
const SITE = 'https://rennyunaaaaaa.github.io/produce-discord-101-docs/';

// Sidebar order. Previous/next links follow it too.
const NAV = [
  { group: 'Getting started', pages: ['index', 'how-to-play'] },
  { group: 'Gameplay', pages: ['seasons', 'styles-and-challenges'] },
  { group: 'Reference', pages: ['commands'] },
  { group: 'Running the bot', pages: ['self-hosting', 'customizing', 'faq'] },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (slug) => (slug === 'index' ? './' : `${slug}.html`);

function load(slug) {
  const raw = fs.readFileSync(path.join(__dirname, 'pages', `${slug}.html`), 'utf8');
  const meta = Object.fromEntries(
    (raw.match(/<!--([\s\S]*?)-->/)?.[1] ?? '').split('|').map((kv) => kv.split(':').map((x) => x.trim()))
      .filter(([k]) => k).map(([k, ...v]) => [k, v.join(':')]));
  return { slug, title: meta.title, description: meta.description ?? '', hero: meta.hero, body: raw.replace(/<!--[\s\S]*?-->/, '').trim() };
}

const order = NAV.flatMap((g) => g.pages);
const pages = Object.fromEntries(order.map((s) => [s, load(s)]));

function render(page) {
  // Anchor links on h2/h3, and the outline for "On this page".
  const toc = [];
  const body = page.body.replace(/<(h[23]) id="([^"]+)">([\s\S]*?)<\/\1>/g, (_, tag, id, text) => {
    toc.push({ tag, id, text: text.replace(/<[^>]+>/g, '') });
    return `<${tag} id="${id}">${text}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></${tag}>`;
  });
  const group = NAV.find((g) => g.pages.includes(page.slug)).group;
  const i = order.indexOf(page.slug);
  const prev = pages[order[i - 1]];
  const next = pages[order[i + 1]];

  const sidebar = NAV.map((g) => `
        <div class="nav-group">
          <div class="nav-title">${g.group}</div>
          ${g.pages.map((s) => `<a href="${href(s)}"${s === page.slug ? ' class="active" aria-current="page"' : ''}>${esc(pages[s].title)}</a>`).join('\n          ')}
        </div>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(page.slug === 'index' ? 'Produce Discord 101 · Documentation' : `${page.title} · Produce Discord 101`)}</title>
  <meta name="description" content="${esc(page.description)}">
  <!-- Link previews (Discord, Slack, X, iMessage...). Images and URLs must be absolute. -->
  <meta name="theme-color" content="#f0647a">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Produce Discord 101 Docs">
  <meta property="og:title" content="${esc(page.slug === 'index' ? 'Produce Discord 101' : `${page.title} · Produce Discord 101`)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${SITE}${page.slug === 'index' ? '' : `${page.slug}.html`}">
  <meta property="og:image" content="${SITE}banner.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="762">
  <meta property="og:image:alt" content="Produce Discord 101 logo: a pink pyramid with a crown and the Discord mascot">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${SITE}banner.png">
  <link rel="canonical" href="${SITE}${page.slug === 'index' ? '' : `${page.slug}.html`}">
  <link rel="icon" href="favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="favicon-32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="favicon-16.png">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="topbar">
    <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false">☰</button>
    <a class="logo" href="./"><img class="logo-mark" src="logo-small.png" alt="" width="32" height="32"> Produce Discord 101 <span class="badge">Docs</span></a>
    <nav class="top-links">
      <a href="how-to-play.html">Play</a>
      <a href="self-hosting.html">Self-host</a>
      <a href="${DOCS_REPO}">GitHub</a>
    </nav>
  </header>

  <div class="layout">
    <aside class="sidebar" id="sidebar">
      <nav aria-label="Documentation">${sidebar}
      </nav>
    </aside>

    <main class="content">
      ${page.hero ? `<img class="hero" src="${page.hero}" alt="Produce Discord 101 banner: a pink pyramid logo with a crown and the Discord mascot" width="1200" height="762">` : ''}
      <div class="breadcrumb">${esc(group)}</div>
      <article>
        <h1>${esc(page.title)}</h1>
${body}
      </article>

      <nav class="pager" aria-label="Previous and next pages">
        ${prev ? `<a class="prev" href="${href(prev.slug)}"><span>Previous</span>${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="${href(next.slug)}"><span>Next</span>${esc(next.title)}</a>` : '<span></span>'}
      </nav>

      <footer class="page-footer">
        <a href="${DOCS_REPO}/edit/main/pages/${page.slug}.html">Edit this page on GitHub</a>
        <span>Produce Discord 101 is a fan-made game, not affiliated with Discord, Mnet or any agency.</span>
      </footer>
    </main>

    <aside class="toc" aria-label="On this page">
      ${toc.length ? `<div class="toc-title">On this page</div>
      ${toc.map((t) => `<a href="#${t.id}" class="toc-${t.tag}">${esc(t.text)}</a>`).join('\n      ')}` : ''}
    </aside>
  </div>

  <script src="site.js"></script>
</body>
</html>
`;
}

for (const slug of order) {
  fs.writeFileSync(path.join(__dirname, `${slug}.html`), render(pages[slug]));
  console.log(`built ${slug}.html`);
}
