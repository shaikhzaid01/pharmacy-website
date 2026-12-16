# Product Requirements Document (PRD) — Pharmacy Website & Admin Portal

**Document Status:** Implementation-Ready  
**Last Updated:** 2026-12-15  
**Tech Stack:** Laravel (PHP) Backend + Laravel React JS Starter Kit (Inertia.js + React + Tailwind CSS)  
**Scope:** Single-Pharmacy Public Website, Pharmacist Admin Panel, 100% Admin-Manageable Content (CMS), Live Medicine Stock Lookup, QR Code Generation, and UP FSDA (`FSDA/OC/2026-27/3208`) Compliance.

---

## 1. Product Vision & Architecture

### 1.1 Purpose
A dedicated, regulatorily compliant **Pharmacy Website & Admin Panel** for a single retail medical store or hospital-attached pharmacy. It enables the pharmacist to manage licenses, registered pharmacists, medicine stock, and **every single text/UI label** on the public website from one centralized Laravel Admin Dashboard.

### 1.2 Architecture Overview
- **Single-Tenant:** Designed for one pharmacy (`1` Admin Panel + `1` Public Website). No multi-tenancy, no Super Admin, no subscriptions, and no multi-template switching.
- **Backend:** Laravel (PHP) handling authentication, database, validation, CSV imports, QR code generation, and API/Inertia props.
- **Frontend:** Laravel React Starter Kit (React + Inertia.js + Tailwind CSS) rendering a single, clean, modern, high-trust medical theme.
- **100% Admin-Manageable Copy:** Every visible word on the public site (headings, subtitles, button labels, nav links, badges, footer text, regulatory disclaimers) is stored in the database and editable from the Admin Panel.

---

## 2. User Roles & Permissions

| Capability | Public Visitor | Pharmacist Admin |
| :--- | :---: | :---: |
| View published public pharmacy pages | Yes | Yes |
| Search, filter & sort public medicine stock | Yes | Yes |
| Manage pharmacy profile, premises, licenses, pharmacists, medicines | No | Yes |
| Edit all public website text, labels, colors & logo | No | Yes |
| Generate & download QR codes (PNG/SVG) | No | Yes |
| Publish / Unpublish website | No | Yes |

---

## 3. Public-Facing Pharmacy Website Specifications

All public routes must be **100% responsive** across **Desktop (`> 1024px`)**, **Tablet (`768px–1024px`)**, **Mid-Range Mobile (`390px–480px`)**, and **Small Devices (`320px–375px`)**, with zero horizontal overflow, proper alignment, and a keyboard-accessible `Skip to main content` (`#main`) link.

### 3.1 Global Header & Footer
- **Header (Sticky):**
  - **Brand Logo + Pharmacy Name:** Clickable link to `/`. If no logo is uploaded, renders a clean monogram badge using the pharmacy's initials and Primary Brand Color.
  - **Navigation Items:** `Home` (`/`), `License Details` (`/license-details`), `Registered Pharmacists` (`/registered-pharmacists`), `Medicines` (`/medicines`), `Contact` (`/contact`). Active route is highlighted.
  - **Mobile Behaviour (`< 992px`):** Collapses into a clean hamburger drawer with proper padding and no bottom-item clipping. Clicking any nav link closes the drawer.
- **Footer (4-Column Dark Navy):**
  - **Column 1 (About):** Logo, Pharmacy Name, short regulatory description.
  - **Column 2 (Quick Links):** `Home`, `License Details`, `Registered Pharmacists`, `Medicines`, `Contact`, `Privacy Policy` (`/privacy-policy`), `Terms & Conditions` (`/terms`).
  - **Column 3 (License Summary):** Primary License Number + direct links to `/license-details` and `/registered-pharmacists`.
  - **Column 4 (Contact):** Licensed premises address, phone (`tel:`), email (`mailto:`), business hours.
  - **Regulatory Disclaimer:** Editable from Admin (default: *"Information displayed on this website is maintained by the pharmacy. Visitors may contact the pharmacy or relevant licensing authority for further verification."*).
  - **Last Updated Timestamp:** `Information last updated: DD MMM YYYY`.

### 3.2 Home Page (`/`)
1. **Hero Section (2-Column):**
   - **Left Column:** Eyebrow badge (Shield icon + Pharmacy Name), H1 Headline, Lead Paragraph, Dual CTAs (`View License Details` + `View Pharmacist Details`), Last Updated line.
   - **Right Column (Quick-Facts Summary Panel):** Pharmacy Logo, Pharmacy Name, Primary License No., License Validity Date, and `Registered pharmacists on duty: {count}`.
2. **Primary License Preview (`#license`):**
   - Renders the primary active license card (Pharmacy Name, License Number, License Holder Name, Premises Address, License Type, Issuing Authority, Issue Date, Expiry Date, Last Updated, and Green/Amber/Red Validity Badge).
   - If `total_active_licenses > 1`, displays link: `"View all {N} license records →"` linking to `/license-details`.
3. **Registered Pharmacists Section (`#pharmacists`):**
   - Responsive grid (1 col mobile, 2–3 cols tablet/desktop) of `Currently Appointed` pharmacists: Photo (`160x160` aspect ratio, fallback avatar on error), Full Name, Qualification, `Currently Appointed` badge, Registration No., Registration Authority, Information Updated date.
4. **Contact Section (`#contact`):**
   - Two-column card layout: Left = Pharmacy Name & Licensed Premises Address; Right = Business Hours, Phone, Email.

### 3.3 License Details Page (`/license-details`)
- **Header:** Breadcrumb (`Home / License Details`) + `Pharmacy License Details` + subtitle.
- **License Cards:** Lists **all** active licenses (e.g., Form 20 Retail, Form 21 Schedule C/C1, Form 20B/21B Wholesale).
- **Validity Badge Logic:**
  - `> 30 days` remaining: Green badge `Valid until DD MMM YYYY`.
  - `1–30 days` remaining: Amber badge `Expiring Soon (DD MMM YYYY)`.
  - `<= 0 days` remaining: Red badge `Expired on DD MMM YYYY`.
- **Empty State:** `"License details are currently being updated."`

### 3.4 Registered Pharmacists Page (`/registered-pharmacists`)
- **Header:** Breadcrumb + `Registered Pharmacists Appointed at Our Pharmacy`.
- **Cards:** Displays all pharmacists with status `Currently Appointed` (inactive/former pharmacists are hidden from public view).
- **Empty State:** `"No registered pharmacist records are currently published."`

### 3.5 Medicines & Stock Page (`/medicines`)
- **Stock Freshness Banner:** Displays `Stock last updated on: {DD MMM YYYY, HH:MM}`.
- **Search, Filter & Sort Bar (`GET /medicines`):**
  - **Search Input (`q`):** Searches across Medicine Name, Brand Name, Generic Name, Manufacturer (supports common abbreviations like `SYP`, `TAB`, `INJ`, `CAP`). Includes clear (`×`) button.
  - **Availability Dropdown (`availability`):** `All`, `In Stock`, `Low Stock`, `Out of Stock` (clean single dropdown arrow).
  - **Sort Dropdown (`sort`):** `Name (A–Z)`, `Quantity (High first)`, `Quantity (Low first)`, `MRP (Low first)`, `MRP (High first)` (properly aligned on tablet & mobile without wrapping).
- **Results Table (Desktop/Tablet) / Stacked Cards (Mobile):**
  - Columns: `Medicine`, `Brand / Generic` (if populated or Hospital Pharmacy), `Manufacturer` (if populated or Hospital Pharmacy), `Availability` (Green `In Stock`, Amber `Low Stock`, Red `Out of Stock`), `Quantity`, `MRP (PTC)` (`₹`), `Purchase Rate (PTR)` (`₹`, optional/toggleable).
- **Pagination:** 25–50 items per page; Previous, Page Numbers, Next.
- **Empty / No Results State:** `"No medicines found matching '{query}'. Try a different search term or clear filters."`

### 3.6 Contact Page (`/contact`) & Legal Pages (`/privacy-policy`, `/terms`)
- `/contact`: Full premises address, business hours, clickable phone/email, optional map link.
- `/privacy-policy` & `/terms`: Renders legal text merged with the pharmacy's specific contact & grievance details.

### 3.7 Unpublished & 404 States
- **Unpublished:** `"This pharmacy website is currently being set up and will be live shortly."`
- **404 Not Found:** Branded error page with `Return to Home` button.

---

## 4. Pharmacist Admin Dashboard (`/admin`)

### 4.1 Dashboard Overview (`/admin`)
- **KPI Cards:** Website Status (`Published` / `Draft`), Primary License Validity countdown, Active Pharmacists count, Total Medicines count, Stock Freshness (`Updated X days ago` — Amber if `>= 7 days`).
- **Quick Actions:** `View Live Site`, `Download QR Code`, `Update Medicine Stock`, `Edit Site Content`.
- **Alerts Panel:** Expiring licenses (`< 30 days`), stale stock (`>= 7 days`).

### 4.2 Pharmacy Profile & Premises (`/admin/profile`)
- **Fields:** Pharmacy Name (Required, 3–120 chars), Pharmacy Type (`Retail Medical Store` / `Hospital-Attached Pharmacy`), About/Description (Required, 20–1000 chars), Address Line 1 (Required), Address Line 2 / Khasra, District & State (Required), PIN Code (6-digit Indian PIN), Business Hours (Required), Phone Number (10-digit), Email Address.
- **Buttons:** `Save Draft`, `Publish`.

### 4.3 License Management (`/admin/licenses`)
- **Fields:** License Title, License Type (`Form 20`, `Form 21`, `Form 20B`, `Form 21B`, `Other`), License Number (unique), License Holder Name, Issuing Authority, Issue Date (`<= Today`), Expiry Date (`> Issue Date`), `Mark as Primary License`.
- **Rule:** Cannot delete the last remaining active license if the website is `Published`.

### 4.4 Registered Pharmacists (`/admin/pharmacists`)
- **Fields:** Full Name, Qualification (`D.Pharma`, `B.Pharma`, `M.Pharma`, `Pharm.D`), Registration Number (unique), Registration Authority, Photograph (JPG/PNG/WebP, max 2 MB), Status (`Currently Appointed` / `Inactive`).
- **Rule:** At least 1 `Currently Appointed` pharmacist is required to publish the website.

### 4.5 Medicines & Stock Inventory (`/admin/medicines`)
- **Fields:** Medicine Name (Required), Brand Name, Generic Name, Manufacturer (Required if `Hospital-Attached Pharmacy`), Availability (`In Stock`, `Low Stock`, `Out of Stock`), Quantity (`>= 0`), MRP / PTC (`₹`, `>= 0`), Purchase Rate / PTR (`₹`, optional/toggleable).
- **Bulk CSV Import:** `Download Sample CSV`, `Upload CSV` (max 5 MB) with validation preview (`X valid, Y errors`) and `Confirm Import`.
- **Auto-Timestamp:** Any create/update/import updates `stock_last_updated_at`.

### 4.6 Site Content, Theme & Brand Customization (`/admin/appearance`)
- **100% Editable Copy (CMS):** Edit every single text element on the site (Hero H1, Hero Lead, CTA buttons, Section headings/subtitles, Nav labels, Footer about, Regulatory disclaimer, Empty states).
- **Brand & Theme Controls:**
  - Color Pickers (Primary, Secondary, Accent, Background, Text).
  - Logo Upload (PNG/JPG/SVG, max 2 MB) & Favicon Upload (SVG/PNG/ICO, max 512 KB).
  - `Reset to Defaults` button.

### 4.7 QR Code Management (`/admin/qr-code`)
- Auto-generates a QR code pointing to the pharmacy's live URL (`APP_URL`).
- **Actions:** Live Preview, `Download PNG` (`1024x1024px`), `Download SVG`, `Regenerate QR Code`.

### 4.8 Legal & Grievance Settings (`/admin/legal`)
- Edit Grievance Officer Name, Email, Phone, Address, and Privacy/Terms content.

---

## 5. Publish Gate Workflow
1. Pharmacist completes **Profile & Premises**, adds at least **1 Active License**, and adds at least **1 Currently Appointed Pharmacist** (with photo).
2. Clicking `Publish Website` runs the **Publish Gate Check**:
   - All required profile fields present?
   - `>= 1` active license?
   - `>= 1` currently appointed pharmacist with photo?
   - If any check fails, system blocks publishing and shows clickable links to the missing sections.
   - If all pass, website goes live immediately.
