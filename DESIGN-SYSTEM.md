# Design System & Theme Specification — Pharmacy Portal

**Last Updated:** 2026-12-15  
**Design Direction:** Clinical Bento Craft + Editorial Medical Clarity (with `21st.dev` & Framer Motion animations)

---

## 1. Typography
- **Primary Sans (UI & Body):** `Plus Jakarta Sans` / `Inter` (clean, high legibility, `tabular-nums` for prices, quantities, and license numbers).
- **Editorial Accent (Optional Headings):** `Instrument Serif` or `Newsreader` for trust/regulatory headings.

---

## 2. Admin-Manageable Color System

### 2.1 Predefined Curated Palettes (5 Ready-to-Use Options)
Pharmacists can select any of these 5 contrast-tested (`>= 4.5:1` WCAG AA) palettes in **Admin → Appearance**:

1. **Clinical Teal (Default)**
   - Primary: `#0D9488` | Secondary: `#0F172A` | Accent: `#14B8A6` | Background: `#F8FAFC` | Surface: `#FFFFFF` | Text: `#0F172A`
2. **Medical Trust Blue**
   - Primary: `#1769AA` | Secondary: `#0F2340` | Accent: `#16865B` | Background: `#F5F8FC` | Surface: `#FFFFFF` | Text: `#172B4D`
3. **Emerald Apothecary**
   - Primary: `#15803D` | Secondary: `#14532D` | Accent: `#22C55E` | Background: `#F7FBF8` | Surface: `#FFFFFF` | Text: `#111827`
4. **Warm Editorial Slate**
   - Primary: `#1E293B` | Secondary: `#334155` | Accent: `#0284C7` | Background: `#FAF9F6` | Surface: `#FFFFFF` | Text: `#0F172A`
5. **Modern Indigo Care**
   - Primary: `#4338CA` | Secondary: `#1E1B4B` | Accent: `#0EA5E9` | Background: `#F8FAFC` | Surface: `#FFFFFF` | Text: `#0F172A`

### 2.2 Custom Colors (Below Predefined Palettes)
If the pharmacy wants to match a custom logo, Admin can override these **6 core tokens** (which automatically map to CSS variables `--bg-canvas`, `--bg-surface`, `--ink-primary`, `--accent`, etc.):
- `Primary Color`
- `Secondary Color`
- `Accent Color`
- `Background Color`
- `Surface / Card Color`
- `Font / Text Color`

---

## 3. Motion & `21st.dev` Components
- **Animations:** Smooth scroll-reveal cards, tactile button press (`scale(0.97)`), frosted sticky navbar, and fluid drawer/modal transitions (`150–250ms` ease-out, `prefers-reduced-motion` respected).
- **Medicines Table & Filters:** Clean single-arrow selects, aligned filter bar on all viewports, and responsive Desktop Table → Mobile Stacked Cards.
