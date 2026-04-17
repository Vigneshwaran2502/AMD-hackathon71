# Design System Strategy: The Precision Curator

## 1. Overview & Creative North Star
This design system is built upon the Creative North Star of **"The Precision Curator."** 

In the chaotic, high-speed world of B2B retail, we do not simply display data; we curate insight. To achieve a high-end, premium feel while maintaining utilitarian accessibility, we move away from the "box-and-line" aesthetic of legacy software. Instead, we embrace an **Editorial Utility**—a style that combines the bold, authoritative layout of a high-end financial journal with the tactile, layered interface of a modern OS. 

We break the "template" look by utilizing intentional asymmetry in our grid, oversized display typography to anchor sections, and a departure from traditional borders in favor of tonal depth. The goal is an interface that feels "etched" rather than "drawn," providing non-technical users with an experience that is both cognitively easy to process and visually sophisticated.

---

## 2. Colors & Tonal Depth
Our palette is rooted in trust and growth, but its application must be nuanced to avoid a "flat" appearance.

### The "No-Line" Rule
To maintain a premium aesthetic, **the use of 1px solid borders for sectioning is strictly prohibited.** Physical boundaries must be defined solely through background color shifts.
- A card should not have an outline; it should be a `surface-container-lowest` element sitting atop a `surface` background.
- Use the `surface-container` tiers (Lowest to Highest) to define hierarchy. For example, a global navigation sidebar should be `surface-container-low`, while the primary workspace is `surface`.

### Glass & Signature Textures
- **Signature Gradients:** To provide CTAs with "visual soul," do not use flat colors alone. Use a subtle linear gradient (Top-Left to Bottom-Right) transitioning from `primary` (#005bbf) to `primary-container` (#1a73e8).
- **Glassmorphism:** For floating elements like tooltips or mobile overlays, use `surface-container-lowest` with a 85% opacity and a `backdrop-filter: blur(12px)`. This allows the vibrant `secondary` and `tertiary` status colors to bleed through, creating a sense of environmental integration.

---

## 3. Typography
We use **Inter** as our typographic backbone. Its tall x-height and neutral character make it ideal for high-activity environments.

- **Display Scale (`display-lg` to `display-sm`):** Reserved for high-level KPIs and hero headings. Use these sparingly to create an "editorial" focal point on the page.
- **Headline & Title Scale:** Used for card headers and section titles. Ensure `headline-md` is used to anchor data clusters.
- **Body & Label Scale:** Our utilitarian workhorses. Use `body-lg` (1rem) for all primary data entry to ensure legibility in outdoor or high-glare lighting.

**Intentional Contrast:** Always pair a `display-sm` value in `on-surface` with a `label-md` value in `on-surface-variant` to create clear information hierarchy through scale and weight, rather than color alone.

---

## 4. Elevation & Depth
In this design system, depth is a functional tool, not a decorative one.

### The Layering Principle
Hierarchy is achieved by "stacking" surfaces. 
1. **Base Layer:** `surface` (#f8f9fa).
2. **Content Areas:** `surface-container-low`.
3. **Primary Action Cards:** `surface-container-lowest` (pure white).
This stacking creates a soft, natural lift that guides the eye toward the most important interaction points.

### Ambient Shadows & Ghost Borders
- **Shadows:** When a floating effect is required, use "Ambient Shadows." These must be extra-diffused. 
  - *Value:* `0px 12px 32px rgba(25, 28, 29, 0.06)`. Note the use of the `on-surface` color at a very low opacity to mimic natural light.
- **Ghost Borders:** If an element requires more definition (e.g., a search input), use a "Ghost Border." Apply the `outline-variant` token at **15% opacity**. Never use a 100% opaque border.

---

## 5. Components

### Buttons (High-Impact)
- **Primary:** Use the Signature Gradient (`primary` to `primary-container`). 48px minimum height for tap-friendliness. Corner radius: `md` (0.375rem).
- **Secondary:** Transparent background with a `Ghost Border` and `primary` text.
- **States:** On hover, increase the gradient intensity. On press, use `surface-container-high` as a subtle overlay.

### Data Insight Cards
- **Construction:** Use `surface-container-lowest` with a `xl` (0.75rem) corner radius.
- **Rules:** No dividers. Use `body-sm` as labels and `headline-lg` for the primary metric. Use vertical whitespace (32px or 48px) to separate data groups.

### Status Indicators (The "Traffic" System)
- **High Demand/Profit:** `secondary` (#006e2c).
- **Alert/Low Stock:** `tertiary` (#795900).
- **Critical Error:** `error` (#ba1a1a).
*Note: Icons must accompany color indicators to ensure accessibility for color-blind users.*

### Input Fields
- **Style:** Minimalist boxes using `surface-container-high` background. 
- **Focus:** Transition to a 2px `primary` bottom-border only. This keeps the form feeling "light" and modern.

---

## 6. Do's and Don'ts

### Do:
- **Do** use whitespace as a separator. If you feel the need to add a line, add 16px of padding instead.
- **Do** utilize `on-surface-variant` for secondary metadata to keep the interface from feeling "heavy."
- **Do** ensure all touch targets are at least 44x44px for field-use accessibility.

### Don't:
- **Don't** use pure black (#000000) for text. Use `on-surface` (#191c1d) to maintain a premium, soft-contrast feel.
- **Don't** use standard "drop shadows." If it doesn't look like ambient light, it's too heavy.
- **Don't** cram data. If a card has more than four metrics, it should be split into a "Nested Stack" using different `surface-container` tones.

---

## 7. Signature Component: The "Intelligence Pulse"
A high-end design system needs a signature element. For this system, we use the **Intelligence Pulse bar**. This is a slim, glassmorphic header (using `backdrop-blur`) that persists at the top of deep-data views. It displays a "Live Demand" status using a subtle glowing pulse of the `secondary` color, giving the user an immediate, emotive sense of business health without requiring them to read a single number.