# Regulatory Compliance Documentation — Pharmacy SaaS Platform

**Document Status:** Implementation-Ready  
**Last Updated:** 2026-12-14  
**Primary Reference:** UP FSDA Circular **`FSDA/OC/2026-27/3208`** (Issued October 1, 2026 by the Commissioner, Food Safety & Drug Administration, Uttar Pradesh; district-level follow-up letters from October 6, 2026; implementation effective November 1, 2026).  
*(Note: Technology stack specifications are intentionally excluded from this document.)*

---

## 1. UP FSDA Circular `FSDA/OC/2026-27/3208` Requirements Matrix

### 1.1 Mandatory Requirements (All Retail & Hospital Pharmacies in UP)

| Requirement | Why Required | Where Displayed | Responsible Party | System Validation & Display | Missing / Expired / Invalid Behaviour |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dedicated Public Website** | Circular `3208` mandates every pharmacy maintain a publicly accessible website for trade transparency. | Public root URL (custom domain or platform subdomain) | Pharmacist Admin (Platform provides hosting/routing) | Active HTTP 200 public portal. | Publish gate blocks going live until mandatory fields are complete. |
| **Drug License Details (Form 20 / Form 21)** | Verify legal authorization to retail/stock medicines. | Home (`#license`) & `/license-details` | Pharmacist Admin (Super Admin may spot-verify) | Must include License Number, License Type, Holder Name, Issuing Authority, Issue Date, Expiry Date. | **Missing:** Cannot publish website. **Expired:** Badge turns red (`Expired`), dashboard alert triggered. |
| **Registered Pharmacist Credentials & Photo** | Ensure qualified supervision per Pharmacy Act 1948 & Circular `3208`. | Home (`#pharmacists`) & `/registered-pharmacists` | Pharmacist Admin | Must include Full Name, Qualification, State Pharmacy Council Reg No., Registration Authority, and clear Photograph. | **Missing:** Cannot publish website if 0 active pharmacists. |
| **Licensed Premises Address** | Tie online identity to the exact inspected physical shop. | Home (`#contact`), `/license-details`, `/contact`, Footer | Pharmacist Admin | Structured address with District, State, PIN Code. | **Missing:** Cannot publish website. |
| **Weekly Medicine Stock Updates** | Circular `3208` requires regular weekly stock updates. | `/medicines` (Stock Last Updated banner) | Pharmacist Admin | System tracks `stock_last_updated_at` on every inventory change. | **Stale (`>= 7 days`):** Dashboard shows amber/red reminder banner to update stock. |
| **Customer-Accessible Website URL / QR Code** | Allow customers to verify credentials at the store. | QR Code generated in Pharmacist Admin dashboard | Pharmacist Admin | Auto-generated PNG/SVG QR code pointing to active canonical URL. | If site is unpublished/suspended, dashboard warns that QR scans will show maintenance/unavailable notice. |

### 1.2 Conditional Requirements (Hospital-Attached & In-Patient Pharmacies)

| Requirement | Condition | Where Displayed | System Behaviour |
| :--- | :--- | :--- | :--- |
| **Manufacturer, Brand & Generic Names** | Mandatory for hospital-attached / in-patient pharmacies under Circular `3208`. | `/medicines` table | Optional fields in standard retail mode; marked **Required** when pharmacy type is set to `Hospital-Attached Pharmacy`. |
| **PTR (Purchase Rate) & PTC (MRP / Consumer Price)** | Mandatory for hospital pharmacies to curb excessive markups. | `/medicines` table (`Purchase rate` & `MRP` columns) | `MRP` always required; `Purchase rate (PTR)` toggleable/required for hospital pharmacies. |

---

## 2. Other Applicable Indian Legal Obligations

1. **Drugs and Cosmetics Act, 1940 & Rules, 1945:**
   - **Restriction on Online Sale / Prescription Drugs:** This platform is a **regulatory transparency & stock-availability portal**, **not** an e-commerce checkout/delivery marketplace. No online ordering, cart, or prescription-free sale of Schedule H/H1/X drugs is permitted.
   - **Prohibited Advertising:** Pharmacies must not publish misleading claims or advertise Schedule J/magic-remedy drugs (Drugs and Magic Remedies Act, 1954).
2. **Digital Personal Data Protection (DPDP) Act, 2023 & IT Act, 2000:**
   - Explicit consent for admin data, grievance officer disclosure, and data retention/deletion workflows (detailed in `Privacy-Policy.md`).

---

## 3. Recommendations Requiring Legal Verification
- **Automatic Unpublishing on License Expiry:** Currently recommended to show a prominent `Expired` badge and alert the Pharmacist Admin, rather than auto-deleting the page, unless legal counsel advises auto-suspension.
- **State-Specific Variations:** If expanding beyond Uttar Pradesh, Super Admin should configure state-level compliance profiles.
