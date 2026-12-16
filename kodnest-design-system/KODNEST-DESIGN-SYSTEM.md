# KodNest Premium Build System

A premium B2C design system. Calm, intentional, coherent, confident.

---

## Design Philosophy

- **Calm** — No visual noise, no animation excess
- **Intentional** — Every element has purpose
- **Coherent** — One mind designed it; no visual drift
- **Confident** — Generous typography, clear hierarchy

**Avoid:** Gradients, glassmorphism, neon colors, hackathon-style, playful fonts.

---

## Color System (4 colors max)

| Token | Hex | Use |
|-------|-----|-----|
| `--kn-bg` | #F7F6F3 | Background |
| `--kn-text` | #111111 | Primary text |
| `--kn-accent` | #8B0000 | Deep red — CTAs, focus, links |
| `--kn-success` | #4A6B4A | Success states |
| `--kn-warning` | #8B7B3A | Warning states |
| `--kn-text-muted` | #4A4A4A | Secondary text |
| `--kn-border` | #D4D2CC | Borders |

---

## Typography

| Element | Font | Size | Line height |
|---------|------|------|-------------|
| Headings | Libre Baskerville (serif) | 2.5rem / 2rem / 1.5rem | 1.3 |
| Body | Inter (sans-serif) | 16–18px | 1.6–1.8 |
| Caption | Inter | 14px | 1.5 |

- Max text width: **720px**
- No decorative fonts, no random sizes

---

## Spacing Scale

Use **only** these values: `8px`, `16px`, `24px`, `40px`, `64px`

| Token | Value |
|-------|-------|
| `--kn-space-1` | 8px |
| `--kn-space-2` | 16px |
| `--kn-space-3` | 24px |
| `--kn-space-4` | 40px |
| `--kn-space-5` | 64px |

Never use 13px, 27px, etc. Whitespace is part of design.

---

## Layout Structure

Every page must follow:

```
[Top Bar] → [Context Header] → [Primary Workspace + Secondary Panel] → [Proof Footer]
```

### Top Bar
- **Left:** Project name
- **Center:** Progress indicator (Step X / Y)
- **Right:** Status badge (Not Started / In Progress / Shipped)

### Context Header
- Large serif headline
- 1-line subtext
- Clear purpose, no hype language

### Primary Workspace (70%)
- Main product interaction
- Clean cards, predictable components

### Secondary Panel (30%)
- Step explanation (short)
- Copyable prompt box
- Buttons: Copy, Build in Lovable, It Worked, Error, Add Screenshot

### Proof Footer
- Checklist: □ UI Built □ Logic Working □ Test Passed □ Deployed
- Each checkbox requires user proof input

---

## Components

| Component | Classes | Notes |
|-----------|---------|-------|
| Primary button | `.kn-btn .kn-btn-primary` | Solid deep red |
| Secondary button | `.kn-btn .kn-btn-secondary` | Outlined |
| Input | `.kn-input` | Clean border, clear focus |
| Textarea | `.kn-textarea` | Same as input |
| Card | `.kn-card` | Subtle border, no shadows |
| Badge | `.kn-badge` | Status: default, success, warning |
| Prompt box | `.kn-prompt-box` | Monospace, copyable |
| Error state | `.kn-error` | Explain + fix, never blame |
| Empty state | `.kn-empty` | Next action, never dead |

---

## Interaction Rules

- **Transitions:** 150–200ms, ease-in-out
- **No:** Bounce, parallax, decorative motion
- **Hover:** Same effect everywhere
- **Border radius:** 6px everywhere

---

## Error & Empty States

- **Errors:** Explain what went wrong + how to fix. Never blame the user.
- **Empty states:** Provide next action. Never feel dead.

---

## Usage

```html
<link rel="stylesheet" href="kodnest-design-system/index.css">
```

```html
<div class="kn-page">
  <header class="kn-topbar">
    <div class="kn-topbar-left">Project Name</div>
    <div class="kn-topbar-center">Step 2 / 5</div>
    <div class="kn-topbar-right"><span class="kn-badge">In Progress</span></div>
  </header>
  <section class="kn-context-header">
    <h1>Build the dashboard</h1>
    <p class="kn-subtext">Define the core layout and data structure.</p>
  </section>
  <main class="kn-main">
    <div class="kn-workspace"><!-- 70% --></div>
    <div class="kn-panel"><!-- 30% --></div>
  </main>
  <footer class="kn-proof-footer">
    <div class="kn-checklist"><!-- checklist items --></div>
  </footer>
</div>
```

---

## Files

| File | Purpose |
|------|---------|
| `tokens.css` | CSS variables — single source of truth |
| `base.css` | Reset, typography defaults |
| `layout.css` | Page structure, topbar, workspace, panel, footer |
| `components.css` | Buttons, inputs, cards, badge, prompt box, errors |
| `index.css` | Imports all; use this file only |
