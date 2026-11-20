# DESIGN.md — ctlx-website

Personal site of **citalopram** (CTLX). One page on a 12-column grid: Swiss structure, but quiet. Clean over editorial; a lot of white, no newspaper gestures (no full-width masthead, rules or numbering).
This file describes what ships. `style.css` is the source of truth; if this file and the CSS disagree, fix this file.

## Principles

1. **Light only, no header.** White canvas, the name opens the page. No nav bar, no dark mode.
2. **Scale makes the hierarchy.** Name > lede > section intro > card/item title > body > mono caption. Each step clearly apart, none shouting.
3. **The grid does the layout.** Everything sits on one 12-column grid inside a 1200px wrap. Asymmetry is fine; leftovers are not.
4. **No lines.** No rules, hairlines, borders or cards. Space separates everything. The exceptions are the project `.card` (a flat, borderless `--surface` panel holding a fake app `.preview` and the text) and the `.usage` panel, the same flat `--surface` shape.
5. **Ink is the brand.** No accent color, warm-neutral greys. Only the brand marks (Zarobenqo `.mark`, Lowkey logo, Claude mark) carry color or depth. Claude orange appears only as graphics (Claude mark, breakdown bar and legend dot), never as text.
6. **If it can go, it goes.** Reuse `.archive`, `.card`, `.preview`, `.tags`, `.social`, `.vibe`, `.usage` before inventing anything.

## Tokens

CSS custom properties on `:root` in `style.css`. Use them; don't hardcode values. `color-scheme: light`.

### Color

| Token | Value | Use |
|---|---|---|
| `--canvas` | `#ffffff` | Page |
| `--surface` | `#f4f4f3` | Project cards, usage panel, portrait placeholder |
| `--track` | `#e6e6e4` | Meter track |
| `--ink` | `#111111` | Name, titles, lede, values, meter fill |
| `--ink-2` | `#4a4a48` | Body copy |
| `--ink-3` | `#6f6f6c` | Mono captions, subtitles, footer (≥ 4.5:1 on canvas) |
| `--focus-ring` | ink 40% | `:focus-visible` outline |

Fixed non-token colors: `#d97757` (Claude orange, `--claude` scoped to `.vibe`), the Zarobenqo gradients in `<defs>` / `.mark`, `assets/lowkey.svg`, and the mock colors inside `.preview` tiles (Lowkey dark window, scoped as `--lk-*` on `.pv-window`; window dots, wallpaper tints). Those stay inside the previews.

### Type

`--text`: Geist (Google Fonts). `--mono`: Geist Mono 400.

| Role | Size / weight / tracking |
|---|---|
| h1 (name) | wrap width ÷ 4.58 (fills the wrap, ~260px at 1200) / 500 / −0.04em, line-height 0.9 |
| Lede | `clamp(1.375rem, 2.3vw, 1.875rem)` / 400 / −0.025em, `--ink` |
| Section intro (`h2.intro`) | `clamp(1.375rem, 2.3vw, 1.75rem)` / 500 / −0.025em, `--ink`, max 22ch. No category names: every section opens with one short sentence that says what follows ("Things I’m building.", "Three models, in the order I reach for them.", "Things I stopped building."). |
| h3 (row title) | 20px / 500 / −0.025em |
| Body | 16px / 400 / 1.55, `--ink-2` |
| Caption (handles, tags, hero note, footer) | 12px Geist Mono, `--ink-3` |

Weights 400 and 500 only. No uppercase, no italics.

### Space and grid

- `.wrap`: `min(100% - 2 × --gutter, 1200px)`. `--gutter` 24px (20px ≤640px), also the column gap.
- 12 columns for `.hero-grid`. `.vibe` is two equal columns, `.archive` three (both one below 900px).
- `--section`: 160px (112px ≤640px) between sections. `h2.intro` sits 56px (40px) above its content. Archive items 48px apart when stacked. Hero starts 120px (72px) from the top.
- Radius: pills `9999px`, `--r-md` 12px (stats panel), card and `.usage` 28px with an 18px preview inside (22/15px ≤640px), `50%` portrait.
- Cards are `--gutter` apart, 12px inner padding (8px ≤640px).

### Motion

- `--ease` (expo-out) for almost everything, `--ease-in-out` for the Zarobenqo sweep.
- Hero items fade in, staggered by inline `--i`. `.reveal`, meters and the `.models` rows (staggered by `--l`) use scroll-driven `animation-timeline: view()` inside `@supports`.
- Hover is quiet: a row link draws its underline, a social handle draws its underline, the Zarobenqo tile tilts. Never hide information behind hover.
- `prefers-reduced-motion: reduce` kills all animation and transitions.

## Components

| Component | Markup | Grid (desktop) | Notes |
|---|---|---|---|
| Hero | `section.hero` | h1 full wrap width; `.hero-grid`: `.hero-me` (portrait + `.lede` with a mono `p.note` 16px under it and an ink `p.note.now` ("Now: …" + `--ink-3` `time`) 4px under that, 24px apart, centred) 1–8, `ul.socials` 10–12, bottom-aligned | The name is sized to run edge to edge of the wrap. 72px round portrait (56px ≤899px) (GitHub avatar, local fallback). No "Elsewhere" label. |
| Socials | `ul.socials > li > .social` | — | Stacked: 12px mono service name (`small`, `--ink-3`) over the handle (18px / 500, ink), 14px between entries. Hover draws the handle's underline. Link if there's a profile URL, otherwise `button[data-copy]`; on click `main.js` swaps the service name for "Copied" in ink (`.is-copied`) for 1.6s, the handle never moves. |
| Archive | `ol.archive > li` | three equal columns | Discontinued. Each item: h3, `p` (max 36ch), `ul.tags` pinned to the bottom so the columns line up. No panel. |
| Card | `ol.cards > li.card` | preview 7fr, body 5fr; odd cards flip (preview right) | Projects, one card each. `.card-body`: `.status` pill on top, `.title` (56px mark/logo on the left, h3 over `p.sub` beside it), `p.desc` (max 40ch), `.card-foot` pinned to the bottom with tags (private) or a `.visit` pill link (public). Below 900px: preview on top, text below. Open-source repos sit under them in `ol.cards.repos`: two text-only cards side by side (one column below 900px), "Open source" pill, foot with tags left and a "Source ↗" `.visit` right. |
| Status | `.card .status` | — | Mono pill. Private: canvas pill, hollow dot. Public / Open source: ink pill, solid dot. Every project card has one. |
| Preview | `.preview.pv-*` | — | 4:3 tile, `aria-hidden`. A fake app screen in plain HTML/CSS, sized in `cqw` so it scales with the tile. Made-up numbers only. Variants: `pv-zaro` (phone, blurred because the app is private), `pv-lowkey` (the dark live demo at lowkey.ctlx.app: violet-tinted sidebar with a "demo" badge and pinned items, opens on Home: three rows of collage covers running off the edge). |
| Tags | `ul.tags` | — | Mono 12px `--ink-3`, inline, joined by `·`. `aria-label="Built with"`. |
| Zarobenqo mark | `.mark` | — | 40px (56px in cards) tilt tile with pointer tracking over its `li`, sweep and stroke intro (`main.js`). |
| Lowkey logo | `img.logo` | — | 40px (56px in cards), `assets/lowkey.svg`. |
| Vibecoding | `section#vibecoding > .vibe` | `.ranking` 1fr, `.usage` 1fr | `h2.intro` inside `.ranking` is the heading. Light, on canvas. `--claude` `#d97757` is scoped here. |
| Ranking | `.ranking > h2.intro + ol.models` | — | Intro, then the models 56px below. Each `li`: mono rank, model name, mono role. Rank sets the name's size and tone: 1st `clamp(2rem, 4.4vw, 3.5rem)` `--ink`, 2nd `--ink-2`, 3rd `--ink-3`. |
| Usage | `.usage` | — | Joke Claude-usage block: `--surface` panel, 28px radius (22px ≤640px). `dl` rows with 4px ink meters on `--track` (`--p` fill, `--l` stagger), orange breakdown, `--canvas` stats grid, tabular numerals. Figures are running totals, see AGENTS.md; `bun scripts/usage.ts` adds a session from its Claude Code transcript. |
| Footer | `footer` | — | `p.intro.signoff` sign-off ("That’s the whole page. Take your meds.") in the section-intro type, 96px above a mono 12px `.foot-row` on the hero grid: `.copy` 1–6, `nav` (whyno.love, ctlx.app) 7–9, `.foot-end` (Claude credit, "Back to top ↑") 10–12 under the socials, each stacked. Below 900px: two columns, copyright last. No rule. |

## Accessibility

- Decorative SVGs `aria-hidden="true"` / `alt=""`; meaningful graphics `role="img"` + `aria-label`.
- External links `target="_blank" rel="noopener"`.
- Keep the global `:focus-visible` ring.
- `--ink-3` is the contrast floor for text.

## Responsive

Check every change at **375px, 768px and 1280px**.
- `max-width: 899px`: every grid and card stacks into one column; tags go inline.
- `max-width: 640px`: smaller gutter and spacing.
