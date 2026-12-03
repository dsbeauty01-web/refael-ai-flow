# Architecture rules
- Keep shared language, phone navigation and legacy destination rules in `src/config/siteRules.ts` so navigation and its tests use the same decisions.
- Keep site visual roles in global CSS tokens and shared video/button controls so page copy and layout remain independent of theme changes.
- Legacy paths use browser redirects on Lovable hosting; do not add platform-specific redirect files or describe them as HTTP 301 responses, because this hosting does not process those rules.
