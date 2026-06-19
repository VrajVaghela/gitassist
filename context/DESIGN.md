# GitHub AI Assistant - Design System

## Mint Gradient Glassmorphism

### Design Philosophy

The GitHub AI Assistant features a **Mint Gradient Glassmorphic** theme that is designed to look modern, clean, and highly polished. It blends organic, fresh green gradients with crisp glass surfaces (`backdrop-filter`) to establish a premium, developer-focused, and inviting workspace.

### Core Principles

1. **Clean Typography**: Muted, modern sans-serif typography utilizing clean native OS font stacks for optimal legibility and standard appearance.
2. **Glassmorphism**: Layered, translucent cards featuring heavy backdrop blurs (`backdrop-filter: blur(20px)`), subtle borders, and soft shadows.
3. **Smooth Color Gradients**: Soft mint and cyan linear/radial gradients that transition naturally into a clean white body.
4. **Soft Floating Depth**: Generous outer shadows and gentle elastic feedback on interactive controls to simulate elevation and physical depth.
5. **Micro-Interactions**: Hover translates, rotating close controls, and subtle scaling transitions.

---

## Typography

### Primary Font Stack

**Native Sans-Serif Stack** (Body & UI Elements)
- CSS rule: `font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Helvetica Neue", Arial, sans-serif;`
- Usage: Applied globally across all text in the assistant panel.
- Rationale: High readability, quick system loads, clean pixel fitting, and cohesive integration with GitHub's UI layout.

### Type Scale

```
Header Title: 18px Bold (line-height: 1.2)
Header Subtitle: 12px Regular
Input Field: 15px Regular (line-height: 1.35)
Message Bubble: 14px Regular (line-height: 1.45)
Timestamp: 10px Regular (opacity: 0.72)
```

---

## Color Palette

### CSS Color Tokens

```css
--ga-bg: #f7fbf8;                                      /* Mint/light grey container base */
--ga-surface: rgba(255, 255, 255, 0.9);               /* Glassmorphic overlay */
--ga-surface-solid: #ffffff;                          /* Solid bubble card backing */
--ga-text: #111827;                                    /* Dark charcoal primary text */
--ga-muted: #6b7280;                                   /* Muted grey subtitle and timestamp */
--ga-border: rgba(17, 24, 39, 0.1);                    /* Soft grey structural borders */
--ga-border-strong: rgba(17, 24, 39, 0.16);             /* Muted grey active user borders */
--ga-green: #42e86d;                                   /* Vibrant green highlight */
--ga-cyan: #66d9ff;                                    /* Neon cyan status highlight */
--ga-accent: #18a058;                                  /* Deep forest green accent */
--ga-shadow: 0 24px 70px rgba(15, 23, 42, 0.18);       /* Soft outer overlay drop shadow */
```

### Aesthetic Layout Backgrounds

- **FAB Button Background**: Radial light-blue gradient combined with linear mint-to-white shades:
  `radial-gradient(circle at 35% 25%, var(--ga-cyan) 0 8px, transparent 9px), linear-gradient(135deg, #ecfff4 0%, #d7f8e8 48%, #ffffff 100%)`
- **Chat Container Background**: Inward-radiating soft green gradient overlaying a fresh mint base:
  `radial-gradient(circle at 50% 20%, rgba(66, 232, 109, 0.14), transparent 170px), linear-gradient(180deg, #eefcf3 0%, #ffffff 58%, #ffffff 100%)`

---

## Shadows, Depth & Elevation

- **Chat Container**: Soft, multi-layered atmospheric shadow (`--ga-shadow`) that elevates the pane above GitHub's standard content canvas.
- **FAB**: Round bubble shadow `0 14px 36px rgba(15, 23, 42, 0.2)`. On hover, shifts to `0 18px 44px rgba(15, 23, 42, 0.24)` and moves up `2px` along the Y-axis.
- **Interactive Controls (Inputs, Buttons)**: Soft transitions that change backgrounds, scale up/down slightly, or adjust borders upon focus.

---

## Component Visual Specifications

### Floating Action Button (FAB)
- **Dimensions**: `48px` × `48px`
- **Edges**: `50%` Border Radius (Circle)
- **Positioning**: Fixed `22px` from the top-right corner of the browser viewport.
- **Aesthetic**: Radial cyan status indicator badge inlined at the top-left, bordered by a soft mint background.

### Chat Container
- **Dimensions**: `394px` (max width) × `704px` (max height)
- **Edges**: `28px` rounded corners.
- **Aesthetic**: Shadow DOM isolation preventing host styles from bleeding. Beautifully padded headers (`18px 18px 12px`).

### Message Bubbles
- **Assistant Messages**: Light, clean white card backing (`--ga-surface-solid`) with a soft grey border (`--ga-border`) aligned to the left.
- **User Messages**: Translucent white glass (`rgba(255, 255, 255, 0.68)`) with a slightly stronger border (`--ga-border-strong`) aligned to the right.
- **Radius**: `14px` on all bubbles.

### Input Area
- **Container**: Translucent white glass backing (`rgba(255, 255, 255, 0.9)`) with custom padding (`12px`), rounded corners (`18px`), and a subtle shadow.
- **Send Button**: Solid dark circular button (`#111827`), `38px` × `38px` size, rotating and rising slightly on hover.

---

## Accessibility

- **Contrast Ratios**: Verified contrast ratios on core body text (`#111827` on `#ffffff`) are well above `4.5:1` (meeting WCAG AA requirements).
- **Interactions**: Form elements and action buttons have visible cursor pointers, highlighted outlines on focus, and logical grouping tags.
- **Screen Reader Compatibilities**: Native HTML element usage (`button`, `textarea`, `span`) to support accessibility mappings and screen reader context trees.
