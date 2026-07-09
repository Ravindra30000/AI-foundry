---
name: Foundry Precision System
colors:
  surface: '#f9f9ff'
  surface-dim: '#d9d9df'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f9'
  surface-container: '#ededf3'
  surface-container-high: '#e8e8ed'
  surface-container-highest: '#e2e2e8'
  on-surface: '#1a1c20'
  on-surface-variant: '#434656'
  inverse-surface: '#2f3035'
  inverse-on-surface: '#f0f0f6'
  outline: '#747687'
  outline-variant: '#c3c5d9'
  surface-tint: '#024bee'
  primary: '#0045dd'
  on-primary: '#ffffff'
  primary-container: '#2b5fff'
  on-primary-container: '#f3f2ff'
  inverse-primary: '#b7c4ff'
  secondary: '#ae3204'
  on-secondary: '#ffffff'
  secondary-container: '#fd6a3d'
  on-secondary-container: '#5f1600'
  tertiary: '#006355'
  on-tertiary: '#ffffff'
  tertiary-container: '#007e6c'
  on-tertiary-container: '#cafff1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001452'
  on-primary-fixed-variant: '#0038b7'
  secondary-fixed: '#ffdbd1'
  secondary-fixed-dim: '#ffb59f'
  on-secondary-fixed: '#3a0a00'
  on-secondary-fixed-variant: '#862300'
  tertiary-fixed: '#65fade'
  tertiary-fixed-dim: '#41ddc2'
  on-tertiary-fixed: '#00201b'
  on-tertiary-fixed-variant: '#005045'
  background: '#f9f9ff'
  on-background: '#1a1c20'
  surface-variant: '#e2e2e8'
typography:
  display:
    fontFamily: Geist Sans
    fontSize: 48px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Geist Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Geist Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  data-lg:
    fontFamily: JetBrains Mono
    fontSize: 16px
    fontWeight: '500'
    lineHeight: '1.4'
  data-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: 0.08em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  container-max: 1280px
---

## Brand & Style

This design system is engineered as a "mission-critical instrument" for professionals navigating AI integration. The aesthetic prioritizes clarity, high-density information, and surgical precision, drawing inspiration from high-end developer tools and editorial workspaces.

The brand personality is **clinical yet encouraging**. It avoids the soft, "bubbly" tropes of consumer AI, opting instead for a structural, grid-based layout that feels like a physical piece of hardware. The emotional response is one of **readiness and absolute control**—transforming the ambiguity of AI into measurable dimensions and artifacts.

The design style is **Minimalist-Precision**:
- **High-density layouts** with hairline borders.
- **Flat aesthetic** that rejects shadows in favor of tonal layering.
- **Intentional friction**: UI elements are clearly defined to prevent accidental interactions.
- **The "Spark" philosophy**: Ember is used as a single point of focus to guide the user's attention to the most critical "Loop" or action on the screen.

## Colors

The system utilizes a dual-surface strategy to differentiate between **Brand/Strategy** zones and **Product/Execution** zones.

- **Warm (Brand) Palette**: Used for high-level strategy, readiness scores, and education. Uses `background_paper` with `border_warm`.
- **Cool (Product) Palette**: Used for the "Foundry" workbench, code snippets, and data processing. Uses `background_vapor` with `border_cool`.
- **Signal Blue**: The workhorse color. All navigation, interactive links, and secondary buttons must use this.
- **Ember**: The "Spark." This color is strictly limited to **one** occurrence per screen to denote the primary path forward or a critical AI insight.
- **Calibration Mint**: Reserved exclusively for success states and "Verified" readiness levels.

## Typography

The typography strategy separates **narrative** from **instrumentation**.

- **Geist Sans**: Used for all headers and prose. Headers must use a 600 weight with tight tracking to evoke a modern, engineered feel.
- **JetBrains Mono**: Used for all "Readouts"—this includes metadata, readiness scores, timestamps, and artifacts. 
- **Label Caps**: Used for section headers within cards or sidebars to provide a clear structural hierarchy.

All data-heavy views should default to `data-sm` for maximum information density without sacrificing legibility.

## Layout & Spacing

The layout is based on a rigid **4px baseline grid**. 

- **Grid System**: Use a 12-column fluid grid for desktop. For instrument panels, use a fixed-width sidebar (280px) with a fluid content area.
- **Density**: This system favors "High Density." Gutters are kept tight at 16px to maintain a sense of technical proximity between related data points.
- **The Sidebar**: Always present in the "Foundry" workbench, serving as the persistent "Loop" navigator.
- **Breakpoints**: 
    - Mobile (<768px): Single column, 16px margins.
    - Tablet (768px - 1024px): 8 columns, 24px margins.
    - Desktop (>1024px): 12 columns, 32px margins, 1280px max-width.

## Elevation & Depth

This system is strictly **flat**. Depth is communicated through **Tonal Layering** rather than shadows.

- **Level 0 (Base)**: `background_paper` or `background_vapor`.
- **Level 1 (Cards/Panels)**: Pure White (#FFFFFF).
- **Level 2 (Popovers/Modals)**: Pure White with a 1px `text_primary` (Deep Ink) border to differentiate from the background.
- **Borders**: All containers use a 1px hairline border (`border_warm` or `border_cool`).
- **Focus**: High-contrast 1px or 2px Signal Blue rings are used to indicate active focus states, ensuring the "instrument" feel is maintained during keyboard navigation.

## Shapes

The shape language is defined by the **Squircle**. While the system is mostly rectilinear to reflect professional precision, a subtle 4px to 8px radius prevents the UI from feeling aggressive.

- **Standard Components**: 4px radius (Soft).
- **Large Containers/Cards**: 8px radius (rounded-lg).
- **Interactive Elements**: All buttons and inputs must match the 4px standard for a consistent "tiled" look when grouped.

## Components

- **Buttons**:
    - *Primary (The Spark)*: Ember background, White text. Only one per view.
    - *Secondary (Action)*: White background, Signal Blue border (1px), Signal Blue text.
    - *Ghost*: Transparent background, Signal Blue text. Used for navigation.
- **Readiness Score Chips**: Use JetBrains Mono. Background is `utility_slate` with White text for a "terminal" look.
- **Inputs**: 1px `border_cool` with 4px radius. On focus, the border transitions to 1px Signal Blue. No inner shadows.
- **Artifact Cards**: White background, 1px `border_warm` or `border_cool`. Use a 12px padding for high-density data readouts.
- **The Loop (Timeline)**: A vertical 1px `text_secondary` line connecting circular nodes. Active nodes are Signal Blue; completed nodes are Calibration Mint.
- **Checkboxes/Radios**: Square-ish with 2px radius. When checked, use Signal Blue fill with a white checkmark/dot.