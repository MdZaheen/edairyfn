# Frontend UI Specifications

## 1. Color Palette
The UI uses soft pastel SaaS dashboard colors with subtle gradients and low-contrast surfaces.

### Primary Color
Used for buttons, highlights, progress bars, and key actions.
- **HEX:** `#6C7BFF`
- **RGB:** `108, 123, 255`
- **Tailwind:** `indigo-500` / `indigo-600`

### Secondary Color
Used for secondary highlights and UI tags.
- **HEX:** `#F472B6`
- **RGB:** `244, 114, 182`
- **Tailwind:** `pink-400`

### Accent Colors
| Purpose | HEX | RGB | Tailwind |
| --- | --- | --- | --- |
| Green success | `#34D399` | `52, 211, 153` | `emerald-400` |
| Orange activity | `#F59E0B` | `245, 158, 11` | `amber-500` |
| Purple tag | `#A78BFA` | `167, 139, 250` | `violet-400` |
| Blue tag | `#60A5FA` | `96, 165, 250` | `blue-400` |

### Background Colors
| Element | HEX | RGB | Tailwind equivalents |
| --- | --- | --- | --- |
| Main background | `#F4F6FB` | `244, 246, 251` | `bg-slate-50` |
| Card background | `#FFFFFF` | `255, 255, 255` | `bg-white` |
| Sidebar panel | `#F7F8FC` | `247, 248, 252` | `bg-gray-100` |
| Input background | `#F1F3F8` | `241, 243, 248` | |

### Text Colors
| Type | HEX | Tailwind |
| --- | --- | --- |
| Primary text | `#1F2937` | `text-gray-800` |
| Secondary text | `#6B7280` | `text-gray-500` |
| Muted text | `#9CA3AF` | `text-gray-400` |

### Border Colors
Soft borders used for cards and inputs.
- **HEX:** `#E5E7EB`
- **Tailwind:** `border-gray-200`

### Gradient Colors (Main Background)
Top gradient background.
- **HEX:** `#D8C4F0` → `#F2B6C8`
- **RGB:** `rgb(216,196,240)` → `rgb(242,182,200)`
- **CSS:** `linear-gradient(135deg, #D8C4F0, #F2B6C8)`
- **Tailwind:** `bg-gradient-to-r from-purple-200 via-pink-200 to-rose-200`

---

## 2. Typography

### Font Family
Modern SaaS font stack.
- **Primary:** Inter, Poppins, or SF Pro Display
- **Fallback:** system-ui, sans-serif

### Font Sizes
| Element | Size | Tailwind |
| --- | --- | --- |
| H1 | 28px | `text-3xl` |
| H2 | 22px | `text-xl` |
| H3 | 18px | `text-lg` |
| Body | 14px | `text-sm` |
| Small text | 12px | `text-xs` |
| Buttons | 14px | `text-sm` |

### Font Weights
| Usage | Weight | Tailwind |
| --- | --- | --- |
| Headings | 600 | `font-semibold` |
| Body | 400 | `font-normal` |
| Labels | 500 | `font-medium` |
| Buttons | 500 | `font-medium` |

### Letter Spacing
- **Headings:** `-0.01em`
- **Body:** `normal`
- **Labels:** `0.02em`

### Line Height
- **Headings:** `1.3`
- **Body:** `1.6`

---

## 3. Spacing System
Uses 8px spacing scale.
- **Scale:** 4px, 8px, 12px, 16px, 24px, 32px, 40px, 48px, 64px
- **Tailwind:** `1`, `2`, `3`, `4`, `6`, `8`, `10`, `12`, `16`

### Grid Spacing
- **Card gap:** 24px
- **Column spacing:** 32px
- **Section Spacing:** 48px–64px

---

## 4. Layout Structure
- **Layout Type:** Combination of Flex + Grid
- **Container Max width:** `1280px`
- **Centered container:** `margin: auto`, `padding: 32px`

### Kanban Board Grid
- **Columns:** 4 columns
- **Grid:** `grid-template-columns: repeat(4, 1fr); gap: 24px;`

### Sidebar
- **Fixed width:** 280px

---

## 5. UI Components Style

### Buttons
- **Primary button:** Background `#6C7BFF`, Text white, Radius `10px`, Padding `10px 20px`
- **Hover:** Background `#5966e8`
- **Shadow:** `0 6px 14px rgba(108,123,255,0.25)`
- **Transition:** `transition: all 0.2s ease;`

### Cards (Task Cards)
- **Background:** white
- **Radius:** 12px
- **Shadow:** `0 6px 16px rgba(0,0,0,0.05)`
- **Padding:** 16px
- **Border:** `1px solid #E5E7EB`
- **Hover:** `transform: translateY(-2px);` shadow stronger

### Inputs (Create Task)
- **Background:** `#F1F3F8`
- **Radius:** 8px
- **Border:** none
- **Focus:** `outline: 2px solid #6C7BFF`

### Navbar
- **Height:** 64px
- **Background:** white
- **Shadow:** `0 2px 10px rgba(0,0,0,0.04)`
- **Items:** `flex; align-items: center; gap: 32px;`

### Sidebar / Right Panel
- **Background:** `#F7F8FC`
- **Border left:** `1px solid #E5E7EB`
- **Padding:** 24px

### Badges / Tags
- Use rounded tags for task categories.
- `border-radius: 999px; padding: 4px 10px; font-size: 12px;`
- **Examples:**
  - Copywriting: Pink
  - UI Design: Blue
  - Illustration: Green

---

## 6. Effects and Styling

### Shadows (Soft SaaS shadows)
- **Card:** `0 8px 20px rgba(0,0,0,0.05)`
- **Navbar:** `0 2px 10px rgba(0,0,0,0.04)`
- **Floating elements:** `0 10px 30px rgba(0,0,0,0.08)`

### Glass / Blur
- No strong glassmorphism.
- Very light frosted gradient background only.

### Animations
Small UI micro-interactions: hover lift, hover shadow, smooth transitions.
- **Timing:** `200ms ease`

---

## 7. Icons
- **Likely Library:** Lucide, Heroicons, or Feather icons
- **Style:** outline icons
- **Size:** 16px – 20px
- **Stroke width:** 1.5 – 2px

---

## 8. Design Tokens

```css
:root {
  --primary-color: #6C7BFF;
  --secondary-color: #F472B6;
  --accent-green: #34D399;
  --accent-orange: #F59E0B;

  --bg-main: #F4F6FB;
  --bg-card: #FFFFFF;
  --bg-sidebar: #F7F8FC;

  --text-primary: #1F2937;
  --text-secondary: #6B7280;

  --border-color: #E5E7EB;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;

  --shadow-soft: 0 8px 20px rgba(0,0,0,0.05);
  --shadow-navbar: 0 2px 10px rgba(0,0,0,0.04);

  --transition-fast: all 0.2s ease;
}
```

---

## 9. Tailwind Configuration Example

```javascript
theme: {
  extend: {
    colors: {
      primary: "#6C7BFF",
      secondary: "#F472B6",
      accentGreen: "#34D399",
      accentOrange: "#F59E0B",
      bgMain: "#F4F6FB",
      bgCard: "#FFFFFF",
      bgSidebar: "#F7F8FC",
      textPrimary: "#1F2937",
      textSecondary: "#6B7280"
    },
    borderRadius: {
      sm: "8px",
      md: "12px",
      lg: "16px"
    },
    boxShadow: {
      soft: "0 8px 20px rgba(0,0,0,0.05)",
      navbar: "0 2px 10px rgba(0,0,0,0.04)"
    },
    fontFamily: {
      sans: ["Inter", "Poppins", "system-ui"]
    }
  }
}
```

---

## 10. Reusable Style Guide
**Key Characteristics:**
1. Soft pastel SaaS design
2. Large rounded cards
3. Subtle shadows (very light)
4. Muted neutral backgrounds
5. Small colorful category tags
6. 8px spacing system
7. Clean typography with medium weights

**Component Formula:**
- **Card:** white background, 12px radius, soft shadow, 16px padding
- **Button:** indigo background, white text, 10px radius, soft glow shadow
- **Layout:** max-width 1280px, grid columns, 24px gap
