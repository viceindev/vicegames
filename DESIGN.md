# VICE — Design System & Axiomatic Specification (`DESIGN.md`)

> Living source of truth for `frontend-design`, `anti-ai-design`, `impeccable`, and `creative-direction`.

## 1. Brand World & Muses → Abstractions
- **Subject & Role:** VICE is a centralized gaming digital store for LATAM (launching in Argentina in ARS). VICE is the sole merchant — never a P2P marketplace.
- **Emotional Target:** *Editorial authority, collector craft, and direct-operator trust.* It must feel like an independent Franco-Belgian comic-art studio and physical game-voucher atelier, never a generic SaaS dashboard or grey-market key template.
- **Muse 1 — Ligne-Claire & Gouache Print Albums:** Abstracted into warm archival cream paper (`#FAF5E8`), crisp warm-white sheets (`#FFFDF8`), deep indigo-navy printing ink (`#141B34`), and `1px–1.5px` structural ink hairlines.
- **Muse 2 — Minted Collector Vouchers & Cartridge Passes:** Abstracted into the `ProductEditorialPass` geometry — inset frame hairlines, corner registration marks, bold denomination monograms (`VP`, `V-BUCKS`, `ROBUX`, `RP`), and tabular ARS price ledgers.

## 2. Color Palette & Protected Roles

### Primary / Brand
- Ink Navy (Primary Foreground / Structural Ink): `#141B34`
- Deep Obsidian Navy (Dark Canvas): `#0A0F1F`

### Accent / Secondary
- Protected Action Gold (`--color-accent` / CTA Only): `#F7C948` — **Protected role:** reserved strictly for primary conversion CTAs, active dark-mode indicators, and tactile hover reveals. Never paint repeated secondary cards or decorative blocks in solid gold.
- Citadel Violet (Editorial Support): `#6B3FA0`
- Horizon Cyan (Instant / Automatic Delivery Signal): `#0B7782` (Light) / `#2FD4E0` (Dark)
- Tactical Orange (Alert / Highlight): `#F26B2E`

### Background / Canvas
- Light-First Archival Cream (`--color-bg`): `#FAF5E8`
- Secondary Archival Wash: `#F2ECE0`

### Surface / Card
- Warm Paper Sheet (`--color-surface`): `#FFFDF8`
- Dark Elevated Indigo Surface: `#131A33`

## 3. Typography
- **Display / Hero Poster (`--vice-font-comic`):** `'Barlow Condensed'`, 800/900 Italic, uppercase, tight tracking (`-0.012em`), line-height `0.94`. Used selectively for poster headlines and section titles.
- **Heading / Monogram (`--font-heading`):** `'Bricolage Grotesque'`, 600–800, tracking `-0.025em`, optical sizing `12..96`. Used for product titles, SKU monograms, and editorial subheads.
- **Body & UI Ledger (`--font-body`):** `'Plus Jakarta Sans'`, 400–700, measure `60–72ch`, `tabular-nums` mandatory on all ARS prices, counts, and variant denominations.

## 4. Layout, Spacing & Elevation Rules
- **Base radius:** `12px` (`--radius: 12px`; cards `12px–16px`, controls `10px`, stamps/badges `6px`). Never use mushy `22px–28px` SaaS-pillow radii.
- **Spacing scale:** `4px` / `8px` mathematical rhythm (`--spacing-base: 8px`). More space above headings than below.
- **Single Elevation Law:** Declare elevation cleanly with crisp ink borders (`1px`) and tight, physical short-offset shadows (`blur <= 20px`). Never combine wide `40px–60px` blurry shadows with `1px` card borders.
- **Structural Rhythm:** Vary section architecture across the page:
  1. Full-bleed illustrated Hero Stage (`Citadel`)
  2. Horizontal architectural Index Ledger (`CategoriesStrip`)
  3. 7/5 Archival Voucher Grid + Dark Citadel Vault (`FeaturedProducts` + `EditorialBanner`)
  4. Interlocking **7/5 + 5/7 Asymmetric Magazine Spread** (`GameDiscoverySection`)
  5. Direct 2-Column Split Band (`GiftCardsSpotlight`, zero card-in-card nesting)
  6. Editorial Specification Ledger (`StoreOverview`, rule-divided columns, zero 4-card SaaS icon boxes)
  7. 4/8 Split FAQ Reference (`HomeFaqSection`)

## 5. Frozen Foundation Tokens

```css
/* FROZEN FOUNDATION TOKENS — VICE v5.0 */
:root {
  --color-primary: #141B34;
  --color-accent: #F7C948;
  --color-bg: #FAF5E8;
  --color-surface: #FFFDF8;
  --font-heading: 'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif;
  --font-body: 'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  --radius: 12px;
  --spacing-base: 8px;
}
```

## 6. Hard Anti-AI Bans (Enforced Across Every View)
1. **NO tracked-out ALL-CAPS eyebrows/kickers** above headings (`h1`, `h2`, `h3`). Headings stand on their own authority.
2. **NO fake sequential numbers (`01 / 02 / 03 / 04`)** on non-sequential items (such as peer game universes).
3. **NO `<Sparkles />` icons** anywhere in the product.
4. **NO one-sided vertical colored bars** down the left edge of rounded cards or passes.
5. **NO symmetric 3- or 4-column SaaS feature card grids** (icon-in-tinted-square + title + paragraph) or **nested card-in-card** containers.
6. **NO scattered `whileInView` fade-and-slide-up clones** on every section and **NO `transition: all`**. One authored page-load sequence on the Hero; everywhere else, responsive spring micro-interactions (`cubic-bezier(0.25, 1, 0.5, 1)`).
7. **NO unstyled browser defaults:** selection, caret, scrollbars, focus rings, and `100dvh` viewports are explicitly themed.
