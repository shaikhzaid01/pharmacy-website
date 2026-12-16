# STRICT RULE: ZERO HARDCODING (100% DATABASE-DRIVEN)

1. **No Hardcoded Pharmacy or Store Data:**
   - NEVER hardcode any pharmacy name (e.g., "Ramya Medical Store"), license number, pharmacist name, address, phone, email, business hours, medicine name, or description anywhere in React components, Blade templates, routes, or controllers.
   - All store data, UI headings, labels, button texts, navigation items, footer text, and regulatory disclaimers MUST be stored in the database and manageable from the Pharmacist Admin Panel.

2. **Reusability Guarantee:**
   - The codebase must remain 100% generic and white-label ready so it can be deployed for any new pharmacy simply by changing database/admin entries (zero code edits).

3. **Proactive Reminder:**
   - If the user ever types or suggests a specific pharmacy name, medicine, or static copy in a prompt, immediately remind and guide the user that it will be stored as seed/admin-editable data in the database—never hardcoded in the UI or backend logic.
