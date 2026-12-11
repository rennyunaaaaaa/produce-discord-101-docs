# Produce Discord 101 docs: project reference

Documentation site for the Produce Discord 101 bot, served by GitHub Pages from `main` (root):
https://rennyunaaaaaa.github.io/produce-discord-101-docs/

The bot's own source and its reference notes live in the sibling folder `../funny2`
(repo `rennyunaaaaaa/produce-discord-101`). Facts in these pages must match the bot.

**The bot's code is private** (owner's choice). Visitors can't clone it. The Self-hosting and
Customizing pages say so and tell readers to ask @rennyunaaaaaa to be added as a collaborator.
Public links (like the top bar's "GitHub") point to this docs repo, not the private bot repo.

## How the site is built

- **Edit `pages/*.html`, never the generated `*.html` in the root.** Then run `node build.js`
  (no dependencies) and commit both the page sources and the generated files.
- Each page starts with `<!-- title: … | description: … -->`. The description is also the
  link-preview text. Add `| hero: banner.png` to show the banner above the title (the owner
  wants the banner first on the Introduction page).
- `build.js` holds the shared layout: top bar, sidebar (`NAV` sets order and groups), breadcrumb,
  "On this page" outline (built from `<h2 id>` / `<h3 id>`), previous/next links, footer, and the
  link-preview meta tags.
- `style.css`: standard docs layout. Fonts: **Inter** (text) and **JetBrains Mono** (code), from
  Google Fonts. **Always light** (`color-scheme: light`): the owner doesn't want a black background,
  so don't add a dark theme. (Discord message previews stay dark on purpose: they mimic the app.)
- `site.js`: mobile menu, copy buttons on code blocks, outline highlighting.

## Page components

Use these classes in `pages/*.html`:

| Component | Markup |
|---|---|
| Table | wrap in `<div class="table-wrap">…</div>` |
| Callout | `<div class="callout">` (note), `callout tip`, `callout warn`, with `<div class="callout-title">` |
| Steps | `<ol class="steps"><li><strong>Title</strong> text</li></ol>` |
| Cards | `<div class="cards"><a class="card" href>…</a></div>` |
| Placement tag | `<span class="tag t-win">WIN</span>` (`t-high`, `t-safe`, `t-low`, `t-btm`, `t-elim`, `t-winner`) |
| Discord message preview | `<div class="discord">` with `.msg-head`, `.embed` (`red`, `gold`, `pink`), `.buttons .btn` (`green`, `grey`, `blue`). Copy an existing one from `pages/how-to-play.html`. |

## Images and link previews

- `banner.png` (1200×762) is the owner's banner, also used as the link-preview image.
- Icons are cut from the banner's logo by `make_icons.py`:
  `python -X utf8 make_icons.py .` writes `logo.png`, `logo-small.png` (header), `favicon.ico`,
  `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`. Small sizes are thickened so the
  thin lines stay visible. Re-run it if the banner changes.
- Link previews (Discord, Slack, X…) need **absolute** URLs: `SITE` in `build.js`. Discord caches
  previews, so changes may take a while to show for links already posted.

## Checking changes

Headless Edge can screenshot pages (it won't go narrower than 496px):

    "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --hide-scrollbars \
      --window-size=1440,1000 --screenshot=out.png "file:///<full path>/index.html"

Add `--blink-settings=preferredColorScheme=0` to confirm the page stays light when the system is dark.
