# SEO, Local SEO & AEO/GEO Requirements — Pharmacy SaaS Platform

**Document Status:** Implementation-Ready  
**Last Updated:** 2026-12-14  
*(Note: Technology stack specifications are intentionally excluded from this document.)*

---

## 1. Dual-Level SEO Architecture

### 1.1 Super Admin SEO Controls (`/super-admin/seo`)
The Super Admin manages platform-wide SEO defaults, templates, and indexing rules:
- **Global Meta Templates:** Default Title & Meta Description patterns using variables (e.g., `{pharmacy_name} — Licensed Pharmacy in {district}, {state}`).
- **Global `robots.txt` Rules:** Default disallow rules for `/admin/`, `/super-admin/`, `/install/`, and internal media/API endpoints.
- **Schema.org (`Pharmacy`) Default Mapping:** Global JSON-LD template mapping pharmacy profile fields (`name`, `url`, `address`, `openingHours`, `telephone`).
- **Canonical URL Policy:** Enforces single canonical URL per tenant (Primary Custom Domain > Subdomain > Subfolder) to prevent duplicate-content penalties across routing modes.
- **SEO Feature Flags:** Enable/disable per-tenant custom meta overrides, verification tags, and sitemap generation per subscription plan.

### 1.2 Pharmacist Admin SEO Controls (`/admin/seo`)
Every Pharmacist Admin can manage their own website's SEO:
- **Page-Level Meta Tags:** Custom `Title` (max 60 chars, live preview), `Meta Description` (max 160 chars, live preview), and `Keywords` for Home, License Details, Registered Pharmacists, Medicines, and Contact.
- **Social Sharing (Open Graph & Twitter Cards):** `og:title`, `og:description`, `og:image` (auto-defaults to Pharmacy Logo if not set), `twitter:card`.
- **Local SEO (NAP Consistency):** Ensures Name, Address, and Phone (NAP) in the Footer, Contact page, and JSON-LD `Pharmacy` schema match exactly.
- **Search Engine Verification:** Input field for Google Search Console / Bing Webmaster HTML meta verification tag.
- **Per-Tenant `sitemap.xml` & `robots.txt`:** Auto-generated per tenant domain/subdomain/subfolder, listing `/`, `/license-details`, `/registered-pharmacists`, `/medicines`, and `/contact` with `<lastmod>` timestamps.

---

## 2. Technical SEO, Performance & AEO/GEO Readiness
- **Clean Semantic HTML:** Single `<h1>` per page, proper `<h2>`–`<h3>` hierarchy, `<main>`, `<header>`, `<footer>`, `<address>`, and `<time datetime="...">` tags.
- **Image SEO:** Descriptive `alt` attributes on all pharmacist photos and logos; lazy-loading on below-the-fold images.
- **AEO / GEO (AI Search Readiness):** Structured `<dl>` key-value pairs for License Number, Holder Name, Pharmacist Registration No., and Medicine Availability so AI search engines and crawlers can extract verified facts cleanly.
- **Unpublished / Suspended Indexing:** Unpublished and suspended sites must return `noindex, nofollow` (and `X-Robots-Tag: noindex`) so search engines do not index maintenance pages.
