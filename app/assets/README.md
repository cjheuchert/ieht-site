# IEHT design asset

`design-tokens.css` is the canonical source for the public site's visual values.

| Role | Specification |
| --- | --- |
| Headings | Barlow Condensed, 700, uppercase; display 48–76px, H1 40–64px, H2 32–36px, H3 28px, H4 20px |
| Body | Inter 400, 16px / 1.6 |
| Controls and labels | Inter 500–600, 14px / 1.4 |
| Secondary metadata | Inter 400–600, 12px; never used for primary body copy |
| Action | Red #C62835; hover #A91F2B; white text |
| Primary text | #171719 |
| Secondary text | #626A73 |
| Surfaces | White #FFFFFF; secondary #F3F4F5 |
| Dark surfaces | #1B1D20; utility #101113; white and #CDD0D5 text |
| Borders | #D5D7DA; strong/control border #969DA5 |
| Spacing | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px; 112px reserved for wide hero alignment |
| Sections | 32px desktop / 24px mobile vertical spacing |
| Page gutters | 32px desktop / 20px mobile |
| Panels | 24px desktop / 16px mobile padding |
| Controls | 40px minimum height, 8px × 16px padding |
| Corners | 6px controls, 12px cards and panels; square page sections |

Use the semantic CSS variables rather than new literal colors or type sizes.
Layout-specific image dimensions, breakpoints, and border widths are not spacing tokens.
Next/font loads the two font families in the root layout; use those variables everywhere.

## Content Page Templates

The public header, navigation, footer, theme, and operational program/registration
layouts are fixed in code. PUCK can edit content, images, links, heading hierarchy,
and content columns. It cannot override fonts, palette, spacing, padding, button
style, or corner radii. Standard, Feature, and Article/Profile starting templates
are defined in `lib/content-templates/model.ts`.

Legacy PUCK theme values remain stored for compatibility but are ignored when
rendering IEHT and removed when saving an IEHT content draft. The shared legacy
PUCK schema is retained for the other independently managed sites.

After changing these assets or the content-only PUCK config, run
`node scripts/sync-content-templates.mjs` from this repository to update Site
Studio's IEHT-only canvas. Its generated stylesheet is scoped and does not alter
Studio chrome or other sites. Validate both repositories after syncing.
