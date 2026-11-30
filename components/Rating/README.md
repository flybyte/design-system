Star rating for reviews and feedback, 5 stars by default. Filled stars use Mantine's yellow; empty stars use the border colour.

- Interactive: show the meaning next to the stars ("Very good") so the choice is clear.
- Read-only: `readOnly` with `fractions={2}` for averages, followed by the number in monospace and the review count.
- Sizes: `sm` in forms, `xs` in tables and lists, `lg` only for a single feedback question.

**Do**
- Show the numeric value next to read-only ratings; stars alone are hard to read precisely.

**Don't**
- Don't use stars for settings or levels (density, priority); use `SegmentedControl` or `Slider`.

**Accessibility**
- Give every rating an `aria-label` ("Your rating", "Rated 4.5 out of 5"); arrow keys change an interactive rating.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**On mobile:** Interactive ratings use `size="lg"`.

**Covers:** Rating (stars). Source: `code/examples.tsx`.
<!-- /generated:platforms -->
