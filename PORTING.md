# PORTING.md: live ctlx.app → this repo

The live site at **ctlx.app** is still the Astro build from PR #1 (commit `3e4cdf2`, merged as `4d34d03`). `main` in this repo is the plain static site (`index.html`, `style.css`, `main.js`), and the Astro rebuild was set aside in merge `a436278`. This file lists what the live page has that the static page doesn't, and the other way round. Use it as the checklist for finishing the port.

Source for every live item: a saved copy of `https://www.ctlx.app/`, plus the Astro sources in git (`git show 3e4cdf2:src/pages/index.astro`, `…:src/pages/about.astro`, `…:src/styles/style.css`, `…:src/scripts/main.js`).

Before building anything, read `DESIGN.md` and `AGENTS.md`. Port the **content and behaviour**, not the Astro markup: everything has to land in the static files using the existing components (`.rail` layout, `.rows`, `.card`, `.terminal`, `.usage`, pills).

## Section map

| Live (Astro) | Static (this repo) | Status |
|---|---|---|
| Nav: Work, About, Lab, Workflow, Archive (Lab + Workflow hidden on mobile), active link highlighted on scroll | Nav: Projects, Vibecoding, Discontinued; no active state; Socials missing from nav | **Port** |
| `01 Introduction`: small 48px avatar + name + role line, the tagline as h1, one prose paragraph | Hero: GitHub avatar (160px), h1 `citalopram`, dark-humor lede, quiet built-by caption | **Partial**, keep static hero, pick up copy (see below) |
| none | Socials: GitHub, Discord (copy), Yapin.gg (copy) | Static only, keep |
| `02 Selected Work`: Zarobenqo + Compound as project rows with subtitle, status, stack, and a preview panel | Projects: two cards (`.pair`) + rows for ctlx.app and whyno.love | **Port** the extra content |
| `03 Behind CTLX`: "Driven by curiosity." + about text + link to `/about` | none | **Port** |
| `/about` page | none | **Decide** (see Open decisions) |
| `04 Experiments` / The Lab: Astral, Manual Backtester | none | **Port** |
| `05 AI Workflow`: two terminals (`stack --this-site`, `models --rank`), quote, Usage card with badges | Vibecoding: one terminal (`models --rank`, 3 models), Usage card | **Port** the extra content |
| `06 Archive`: same three projects, with "Discontinued" status chip | Discontinued: same three projects | Same content, nothing to do |
| Footer: motto "Build. Experiment. Refine.", Compound + whyno.love links, `CTLX © 2026` | Footer: Compound, whyno.love, ctlx.app links, `© 2026 citalopram` | **Port** the motto |

## To port, item by item

### 1. Nav
- [ ] Rename or extend the links to cover every section that ends up on the page (Socials, Projects/Work, About, Lab, Vibecoding/Workflow, Discontinued/Archive).
- [ ] Active link while scrolling: live uses an `IntersectionObserver` with `rootMargin: '-40% 0px -55% 0px'` and sets `aria-current="true"` on the matching link. Style it in `style.css` (ink colour or underline, no new colour).
- [ ] Keep the mobile rule: only the most important links show at ≤767px (live hides Lab and Workflow with `.opt`).

### 2. Hero copy
Keep the static hero layout and the current lede (“…selectively inhibits serotonin reuptake, unselectively runs tren.”). From live, consider:
- [ ] Role line: “Independent Developer · AI Explorer · Product Builder”.
- [ ] Prose: “I build tools, experiment with emerging technologies, and turn curiosity into functional products.”
- [ ] `<meta name="description">` still says “builds tools, trades markets, ships things that compound.” Update it to match the lede, or leave it on purpose.

### 3. Projects (live: Selected Work)
Per project, live shows a subtitle, a status, the stack, and a preview.
- [ ] **Zarobenqo** subtitle “Earnings & productivity tracking”. Live copy: “The original courier app, rebuilt. Tracks earnings, working days, and performance.” (static: “…Same APIs underneath, a new interface throughout, and earnings added.”) Pick one.
- [ ] **Zarobenqo preview**: a sample-data sparkline “Delivery stops, sample data”, this month vs last month at day 14 (145 stops / 189 packages vs 127 / 166), area fill, median line, axis chips 145 / 132.5 / 121. Static has only the mark and the Private pill. Must say “sample data”.
- [ ] **Compound** subtitle “Pharmacokinetic visualization”, status **Live** + link `compound.ctlx.app ↗`.
- [ ] **Compound preview**: the live curve also draws an **area fill** under the line and **dose markers** (vertical lines at days 7/14/21/28). The logic is in the Astro `main.js` (`area` and `doses` paths). Static draws the line only.
- [ ] Status chips: `data-status="private" | "live" | "archived"`. New small pill; document it in `DESIGN.md`.
- [ ] Live **dropped the ctlx.app row**. Static still has “ctlx.app: Only this intro card, for now.” Decide whether to keep it (this site is ctlx.app).

### 4. About (live: Behind CTLX)
- [ ] New section, heading “Driven by curiosity.”
- [ ] Lead: “I'm driven by curiosity and a constant desire to understand how things work.”
- [ ] Body: “I care about the details, from how a system performs to how a single interaction feels. Most of what I build starts with curiosity. The rest is experimentation, iteration, and probably too many redesigns.”
- [ ] Link “More about CTLX” → `/about` (only if the about page is ported, see Open decisions).

### 5. Lab (live: Experiments)
- [ ] New section “The Lab”, lead “Ideas, experiments, and unfinished thoughts.”
- [ ] **Astral**: “An experimental platform combining technical indicators, market structure, algorithmic scoring, and artificial intelligence.” Category `AI · FinTech`.
- [ ] **Manual Backtester**: “A chart-based environment for manually testing trading strategies using historical market data.” Category `FinTech`.
- [ ] Use `.rows` (title / description / category on the right). It fits the rail without a new component.

### 6. Vibecoding (live: AI Workflow)
- [ ] Heading + lead: “Tools behind the work.” / “I try different models, agents, and tools to find what actually works.”
- [ ] Second terminal `$ stack --this-site`. **Fix the copy for static**: live says `site  Astro  # static HTML`. Here it should be something like `site  plain HTML  # no build step`. Live lines: `agent Claude Code # does the typing`, `styles plain CSS # no framework`, `script vanilla JS # a little`.
- [ ] Live puts the two terminals side by side (`.duo`). In the rail they would sit in the content column, 2-up on wide screens and stacked on mobile.
- [ ] Quote: “AI accelerates the process. It doesn't replace the thinking behind it.”
- [ ] Usage badges: “Simulated” next to the Usage title (the meters are a joke) and “Real” next to Session cost. Small pills, document them in `DESIGN.md`.
- [ ] Do **not** port GPT 6.1 Sol: no 4th terminal line, no “Limit reached. Switching to GPT 6.1 Sol.” It was removed on purpose.

### 7. Footer
- [ ] Motto “Build. Experiment. Refine.”
- [ ] Credit: live `CTLX © 2026`, static `© 2026 citalopram`. Pick one.

## Static has, live doesn't (keep all of it)

- Socials section with GitHub link and copy-to-clipboard Discord / Yapin.gg pills, brand icons incl. the hand-traced Yapin bear.
- Hero avatar loaded from `github.com/whynoctlx.png` with local fallback.
- Dark-humor lede (SSRI + tren).
- Quiet built-by caption.
- Rail layout ≥1024px (title column + content column) with a 1200px page column.
- Session-cost figures shown as one hairline-ruled row.

## Open decisions (ask the user)

1. **Session cost figures don't match.** Live: `$18.84`, Lines `+3,402`, Input `330`, Output `16.6k`, Cache `37.8M`, Total tokens `37.8M`, caption “Two sessions, five redesigns of one intro card.” Static: `$16.34`, `+1,508`, `412`, `59.6k`, cache read `36.9M`, cache write `498.3k`. They were tallied separately. Per `AGENTS.md` these are running totals and are never overwritten or deleted, so the user decides how to merge them. Don't pick a number yourself.
2. **Section kickers** (`01 Introduction`, `02 Selected Work`…). Live has numbered eyebrows above every section. The impeccable craft floor bans eyebrows and section numbers, and the static rail already uses the section title as the left column. Recommend not porting them; confirm.
3. **`/about` page.** It exists in Astro (`src/pages/about.astro`). Static is one page. Options: port it as a second static `about.html` (duplicate the nav and footer), fold its content into the About section, or drop the link.
4. **Section names.** Live: Work / Archive / AI Workflow. Static: Projects / Discontinued / Vibecoding. Pick one set.
5. **Deploy.** ctlx.app still serves the Astro build. Once the port is done, the host has to switch to serving the static files. That step is outside this repo.

## Done when

- [ ] Every **Port** row above is in `index.html` / `style.css` / `main.js` and documented in `DESIGN.md`.
- [ ] Open decisions answered by the user.
- [ ] Checked at 375 / 768 / 1280px, no console errors, all motion stops under `prefers-reduced-motion`.
- [ ] ctlx.app serves the static build.
