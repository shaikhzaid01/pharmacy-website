# STRICT RULE: NO NATIVE `<select>` DROPDOWNS

1. **Ban Native `<select>`:**
   - NEVER use the browser's default `<select>` element anywhere in the public website or admin panel.
   - Always use our custom, theme-matched `CustomSelect` component (`@/components/CustomSelect`) with smooth open/close animation, keyboard/click-outside support, and `--p-primary` / `--p-surface` / `--p-text` theme tokens.
