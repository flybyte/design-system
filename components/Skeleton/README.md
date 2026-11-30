Placeholders that mirror the final layout while content loads, so the page doesn't jump when data arrives. Use them for whole pages and regions; use a `Loader` only for small inline waits. Switch the motion with the control in the preview.

- **Colour:** `fb-surface-2` on the page background, in light and dark.
- **Shapes:** `circle` for avatars (24/32/40/48px), squares for icons and thumbnails, 8–10px bars for text (last line shorter, ~55–65%), 14px for titles, blocks with `radius="md"` for media and cards, `radius="xl"` for pill-shaped bars.
- **Motion:** *Static* (`animate={false}`) for dense tables and many placeholders at once; *Pulse* (`animate`, Mantine's opacity pulse); *Shimmer* (class `fb-sk-shimmer`, a soft highlight sweeping left to right every 1.6s) for a few prominent blocks. Use one motion per screen. Both animations stop under `prefers-reduced-motion`.
- Keep the real layout's sizes and gaps; show as many placeholders as the expected content (e.g. 3 cards, 5 rows), not more.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Skeleton · static, pulse, shimmer. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
