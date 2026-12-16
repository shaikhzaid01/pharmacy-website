# Security Requirements — Pharmacy SaaS Platform

**Document Status:** Implementation-Ready  
**Last Updated:** 2026-12-14  
*(Note: Technology stack specifications are intentionally excluded from this document.)*

---

## 1. Authentication & Password Security
- **Credential Storage:** Passwords must be hashed using a strong, salted, adaptive one-way hashing algorithm. Plaintext or reversible encryption is strictly prohibited.
- **Password Policy:** Minimum 10 characters, requiring a mix of uppercase, lowercase, numbers, and special characters. Common/breached passwords must be rejected.
- **Brute-Force Protection:** Account lockout or progressive exponential backoff after 5 consecutive failed login attempts, plus rate limiting per IP/account.
- **Multi-Factor Authentication (MFA):** Mandatory for all **Super Admin** accounts; strongly recommended/optional for **Pharmacist Admin** accounts.
- **Password Reset:** Time-limited (15-minute), single-use cryptographic tokens sent to verified email addresses; invalidates all active sessions upon reset.

---

## 2. Role-Based Access Control (RBAC) & Administrative Access
- **Strict Role Separation:**
  - `Public Visitor`: Read-only access to published public pharmacy routes only.
  - `Pharmacist Admin`: Scoped strictly to their own `tenant_id`. Cannot access `/super-admin` routes or any other tenant's data.
  - `Super Admin`: Platform-wide administrative access, separated from tenant-facing login endpoints where possible.
- **Least Privilege:** Every API/server action must verify both authentication and authorization (`role` + `tenant_id` ownership) before executing.
- **Impersonation Controls:** If a Super Admin uses "View as Pharmacist," the session must be time-boxed, clearly bannered, and recorded in the immutable audit log.

---

## 3. SaaS Tenant Isolation & Pharmacy Data Separation
- **Logical Tenant Isolation:** Every tenant-owned record (licenses, pharmacists, medicines, themes, domains, QR codes) must be keyed by `tenant_id`.
- **Host Header & Domain Resolution:** Incoming requests via custom domains or subdomains must resolve `Host` strictly against verified, active domain mappings. Unmapped, pending, or suspended domains must never fall back to another tenant's website.
- **Cross-Tenant Leakage Prevention:** Direct object references (e.g., `/media/{id}`, `/api/medicines/{id}`) must enforce `tenant_id` ownership checks to prevent Insecure Direct Object Reference (IDOR) attacks.

---

## 4. Secure File Uploads
- **Allowed Types:** Strictly allowlist image MIME types and magic bytes (`JPG`, `PNG`, `WebP` for photos/logos; `SVG`/`ICO` for favicons with strict sanitization/XSS stripping for SVGs; `CSV` for medicine bulk import).
- **Size Limits:** Max 2 MB for pharmacist photos and logos; max 512 KB for favicons; max 5 MB for CSV imports.
- **Storage & Serving:** Uploaded files must be renamed to random non-guessable identifiers, stored outside executable web roots, and served with `X-Content-Type-Options: nosniff` and safe `Content-Disposition` headers.

---

## 5. Session Management
- **Session Tokens:** Cryptographically random, high-entropy session identifiers stored in `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies.
- **Session Lifecycle:** Idle timeout (e.g., 30 minutes for admins), absolute maximum lifetime (e.g., 24 hours), and immediate server-side invalidation on logout or password change.

---

## 6. API Security & HTTP Hardening
- **Transport Security:** `HTTPS` enforced everywhere with `Strict-Transport-Security` (HSTS).
- **Security Headers:** `Content-Security-Policy` (CSP), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Input Validation & Output Encoding:** Strict server-side schema validation on all inputs; context-aware output encoding to prevent XSS; parameterized queries to prevent injection.
- **CSRF Protection:** Anti-CSRF tokens required on all state-changing admin actions.
- **Rate Limiting:** Applied to login, password reset, public medicine search, and bulk CSV upload endpoints.

---

## 7. Audit Logs, Backup & Security Monitoring
- **Immutable Audit Logs:** Record all Super Admin actions, account approvals/suspensions, license/pharmacist edits, custom domain changes, and failed login spikes with timestamp, actor ID, role, IP address, and action details.
- **Backup & Recovery:** Automated daily encrypted backups of tenant databases and uploaded media, with periodic restoration testing and defined Recovery Point Objective (RPO) / Recovery Time Objective (RTO).
- **Security Monitoring:** Alerting on anomalous login patterns, repeated 403/404 probing, SSL certificate expiry, and domain hijacking attempts.
