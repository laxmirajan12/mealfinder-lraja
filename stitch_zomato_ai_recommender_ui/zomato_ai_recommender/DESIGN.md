---
name: Zomato AI Recommender
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#e3bebd'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#aa8988'
  outline-variant: '#5b4040'
  surface-tint: '#ffb3b3'
  primary: '#ffb3b3'
  on-primary: '#680015'
  primary-container: '#ff5260'
  on-primary-container: '#5b0011'
  inverse-primary: '#bb1332'
  secondary: '#adc6ff'
  on-secondary: '#002e6a'
  secondary-container: '#0566d9'
  on-secondary-container: '#e6ecff'
  tertiary: '#ddb7ff'
  on-tertiary: '#490080'
  tertiary-container: '#b76dff'
  on-tertiary-container: '#400071'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdad9'
  primary-fixed-dim: '#ffb3b3'
  on-primary-fixed: '#400009'
  on-primary-fixed-variant: '#920021'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#f0dbff'
  tertiary-fixed-dim: '#ddb7ff'
  on-tertiary-fixed: '#2c0051'
  on-tertiary-fixed-variant: '#6900b3'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  headline-lg:
    fontFamily: Nunito Sans
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Nunito Sans
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Nunito Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-md-mobile:
    fontFamily: Nunito Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Nunito Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  title-lg:
    fontFamily: Nunito Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  title-md:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
  body-lg:
    fontFamily: Nunito Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Nunito Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Nunito Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Nunito Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Nunito Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.03em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.25rem
  space-xl: 1.5rem
---

## Brand & Style

This design system powers an AI-powered restaurant recommendation tool built for curious diners, food enthusiasts, and busy professionals looking for their next great meal. The brand personality is energetic, appetizing, and intelligent—blending playful culinary discovery with fast, trustworthy AI curation.

The UI evokes excitement and clarity by pairing a deep, distraction-free dark mode with a vibrant, celebratory rainbow spectrum. Rather than feeling overwhelming, the color energy is carefully anchored against rich charcoal surfaces, allowing restaurant photography, ratings, and AI-generated match insights to pop.

The visual style is a **High-Contrast / Bold** dark-mode system softened with **Tactile** pill shapes and ambient dark shadows. Generous corner radii, friendly rounded typography, and crisp focus states create an approachable, modern experience across both desktop and mobile.

## Colors

The palette is built on a four-tier dark neutral foundation that establishes clear surface hierarchy without harshness:
- **Background:** `#121212` (app canvas)
- **Surface:** `#1E1E1E` (cards, form panels)
- **Elevated Surface:** `#262626` (inputs, hover states, active list items)
- **Border:** `#333333` (subtle dividers and structural outlines)
- **Primary Text:** `#F5F5F5`
- **Secondary Text:** `#A9A9B3`

### Rainbow Spectrum & Gradient
A full eight-color rainbow palette injects personality into categories, tags, and interactive highlights:
- **Red:** `#FF4B5C`
- **Orange:** `#FF9F1C`
- **Yellow:** `#FFD23F`
- **Green:** `#3BD671`
- **Blue:** `#3B82F6`
- **Indigo:** `#6366F1`
- **Violet:** `#A855F7`
- **Pink:** `#EC4899`

The signature **Rainbow Gradient** (`linear-gradient(90deg, #FF4B5C, #FF9F1C, #FFD23F, #3BD671, #3B82F6, #A855F7)`) is reserved for primary AI action buttons, featured recommendation highlights, and active progress indicators.

### Semantic, Budget & Focus Tokens
- **Success / High Rating:** `#3BD671`
- **Warning / Medium Rating:** `#FFD23F`
- **Error:** `#FF4B5C`
- **Budget Bands:** Low `#3BD671`, Medium `#FF9F1C`, High `#A855F7`
- **Focus Ring:** `3px solid #3B82F6` with a `2px` offset for clear keyboard navigation.

### Contrast & Accessibility
All color pairings must meet WCAG AA contrast standards:
- Use `#121212` dark text on **Yellow** (`#FFD23F`), **Green** (`#3BD671`), and the **Rainbow Gradient**.
- Use `#FFFFFF` white text on **Red** (`#FF4B5C`), **Blue** (`#3B82F6`), **Indigo** (`#6366F1`), **Violet** (`#A855F7`), and **Pink** (`#EC4899`).

## Typography

This design system uses **Nunito Sans** across all roles—headlines, body copy, and UI labels—to maintain a cohesive, rounded, and approachable voice.

- **Headings:** Bold (`700`) and extra-bold (`800`) weights with tight tracking create strong visual anchors for restaurant names, section headers, and AI summary titles. On mobile viewports, `headline-lg` and `headline-md` scale down to `28px` and `24px` respectively to preserve comfortable reading widths.
- **Body & Helper Text:** Standard body copy is set at `16px` (`body-lg`) with a `24px` line height for effortless scanning of dish descriptions and AI reasoning. Helper text, timestamps, and secondary metadata use `13px` (`body-sm`) in `#A9A9B3`.
- **Labels:** Buttons, chips, and badges use bold `12px`–`14px` labels with slight positive letter spacing so uppercase or pill-contained text remains crisp against vibrant rainbow fills.

## Layout & Spacing

The layout follows a **12-column fluid grid** anchored to an **8px (`0.5rem`) base unit**. This rhythm keeps form panels, recommendation cards, and filter bars aligned across all screen sizes.

- **Desktop (`>= 1024px`):** Uses `24px` (`1.5rem`) section gaps and outer margins, with `16px` (`1rem`) grid gutters. The AI prompt/filter panel and the recommendation feed can sit side-by-side in a 4-column / 8-column split.
- **Tablet (`768px – 1023px`):** Retains `16px` gutters and transitions to a 2-column card grid for restaurant results.
- **Mobile (`< 768px`):** Collapses to a single-column stack with `16px` (`1rem`) section gaps and outer margins.
- **Component Padding:** Cards use a consistent `20px` (`1.25rem`, `space-lg`) internal padding, while compact elements like chips and form fields use `8px` (`space-sm`) to `16px` (`space-md`) gaps.

## Elevation & Depth

Visual hierarchy in this dark-mode interface relies on **tonal surface layering** paired with **soft dark-friendly ambient shadows** and **low-contrast borders**:

1. **Base Canvas (`#121212`):** The deepest layer, framing the entire application.
2. **Primary Surface (`#1E1E1E`):** Used for restaurant cards and the AI query panel. Elevated with a `1px solid #333333` border and a soft ambient shadow (`0 6px 20px rgba(0, 0, 0, 0.4)`) to separate content from the canvas.
3. **Elevated Surface (`#262626`):** Applied to interactive inputs, dropdowns, and card hover states. On hover, cards subtly brighten to `#262626` while maintaining their shadow depth.
4. **Focus & Active States:** Keyboard focus is communicated via a high-visibility `3px solid #3B82F6` ring with a `2px` offset, ensuring clear affordance without relying on heavy drop shadows.

## Shapes

The shape language is intentionally soft and tactile, using distinct corner radii to communicate component function:

- **Pill (`999px`):** Applied to all buttons, labels, chips, badges, tags, and segmented controls. This creates a friendly, tappable feel.
- **Cards (`20px`):** Large, generous rounding for restaurant recommendation cards and form panels.
- **Inputs & Textareas (`12px`):** Moderately rounded rectangles that clearly distinguish editable fields from pill-shaped actions.
- **Circles (`50%`):** Reserved for rank badges (e.g., #1, #2, #3 AI picks) and user or restaurant avatars.

## Components

### Buttons
- **Primary CTA:** Pill-shaped (`999px`), filled with the **Rainbow Gradient** (`linear-gradient(90deg, #FF4B5C, #FF9F1C, #FFD23F, #3BD671, #3B82F6, #A855F7)`) and `#121212` bold text for WCAG AA contrast.
- **Secondary / Ghost:** Pill-shaped (`999px`), `#262626` background with `1px solid #333333` border and `#F5F5F5` text.
- **Focus:** All buttons display `3px solid #3B82F6` with a `2px` offset on `:focus-visible`.

### Chips, Badges & Tags
- **Cuisine & Dietary Chips:** Pill-shaped (`999px`), `#262626` surface with `#F5F5F5` text; selected states adopt a rainbow accent fill with appropriate contrast text (`#121212` on yellow/green, `#FFFFFF` on red/blue/indigo/violet/pink).
- **Budget & Rating Badges:** Pill-shaped (`999px`). Budget bands use `#3BD671` (low), `#FF9F1C` (medium), and `#A855F7` (high). Ratings use `#3BD671` (high) and `#FFD23F` (medium).
- **Rank Badges & Avatars:** Perfect circles (`50%`) with bold centered numerals or imagery.

### Input Fields & Textareas
- Styled with `#262626` elevated surface, `1px solid #333333` border, `12px` border radius, and `16px` (`body-lg`) `#F5F5F5` text.
- Placeholder text uses `#A9A9B3`. Helper text below fields uses `13px` (`body-sm`) in `#A9A9B3`, switching to `#FF4B5C` for validation errors.

### Segmented Control
- Pill-shaped (`999px`) container (`#1E1E1E` with `1px solid #333333` border) housing pill-shaped segments. The active segment uses `#262626` or a rainbow accent fill.

### Checkboxes & Radio Buttons
- `20px` controls with `#262626` fill and `#333333` border (`6px` radius for checkboxes, `50%` for radios). Checked states fill with `#3B82F6` and a crisp `#FFFFFF` checkmark or dot.

### Cards & Lists
- **Recommendation Cards:** `#1E1E1E` surface, `20px` border radius, `20px` internal padding, `1px solid #333333` border, and `0 6px 20px rgba(0, 0, 0, 0.4)` shadow.
- **Lists:** Vertical stacks with `16px` (`space-md`) mobile gaps and `24px` (`space-xl`) desktop gaps, pairing circular rank badges with bold restaurant titles, semantic rating pills, and `13px` AI match explanations.