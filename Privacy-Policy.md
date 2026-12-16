# Privacy Policy & Data Protection Requirements — Pharmacy SaaS Platform

**Document Status:** Implementation-Ready  
**Last Updated:** 2026-12-14  
*(Note: Technology stack specifications are intentionally excluded from this document.)*

---

## 1. Dual-Layer Privacy Architecture

The platform operates with two distinct legal/privacy layers:
1. **Platform-Level Privacy Policy (SaaS Operator):** Governs data collected by the SaaS platform from **Pharmacist Admins** (account registration, billing, support tickets, usage logs). Managed exclusively by the **Super Admin**.
2. **Pharmacy-Level Privacy Policy (Individual Tenant Websites):** Governs data displayed on or collected through an **individual pharmacy's public website** (public visitor browsing, contact enquiries). Baseline template is provided by the **Super Admin**, while pharmacy-specific contact and grievance details are managed by the **Pharmacist Admin**.

---

## 2. Personal Information Collection & Processing

### 2.1 Platform-Level Data (Pharmacist Admins)
- **Collected Data:** Full name, email address, phone number, pharmacy business details, Drug License numbers, Registered Pharmacist details (name, qualification, registration number, photograph), billing/subscription metadata, and audit/IP logs.
- **Purpose:** Account provisioning, regulatory transparency publishing, subscription billing, customer support, and platform security.

### 2.2 Pharmacy-Level Data (Public Visitors)
- **Collected Data:** Public pharmacy websites are primarily informational. No login or personal health data is collected from public visitors. Minimal technical logs (IP address, browser user-agent) may be processed for security/rate-limiting.
- **Regulatory Public Data:** Pharmacist name, qualification, registration number, and photograph are published on the public website as mandated by **UP FSDA Circular `FSDA/OC/2026-27/3208`**.

---

## 3. Consent, Cookies & Tracking
- **Explicit Consent:** Pharmacist Admins must explicitly accept the Platform Privacy Policy and Terms & Conditions during registration (recorded with timestamp).
- **Cookies:** Public pharmacy websites use only strictly necessary functional/security cookies (no third-party advertising or behavioral tracking cookies by default). Admin dashboards use strictly necessary session cookies.

---

## 4. Data Storage, Retention & Deletion
- **Data Localization & Protection:** All personal and pharmacy data must be encrypted in transit and at rest.
- **Retention:** Active account data is retained for the duration of the subscription. Upon account deactivation/deletion request, personal data is deleted or anonymized within **30 days**, except where retention is required by Indian law (e.g., tax/billing records or audit logs).
- **Data Deletion Workflow:** Pharmacist Admins can request account deletion from their dashboard or via the Grievance Officer.

---

## 5. User Rights & Consent Withdrawal
In alignment with India's **Digital Personal Data Protection (DPDP) Act, 2023** and **Information Technology Act, 2000**:
- **Right to Access & Correction:** Pharmacist Admins can view and update their profile, license, and pharmacist records at any time.
- **Right to Erasure / Withdrawal of Consent:** Users may withdraw consent and request account deletion (noting that withdrawing consent for mandatory regulatory fields requires unpublishing the public pharmacy website).
- **Grievance Redressal:**
  - **Platform Grievance Officer:** Configured by Super Admin (Name, Email, Address, response SLA within 7–15 days).
  - **Pharmacy Contact / Grievance:** Configured by Pharmacist Admin on `/contact` and `/privacy-policy`.

---

## 6. Data Breach Management
- In the event of a personal data breach, the platform operator must:
  1. Contain and assess the breach immediately.
  2. Notify affected **Pharmacist Admins** and relevant authorities (e.g., Data Protection Board of India / CERT-In as applicable) within statutory timelines.
  3. Log all incident response actions.
