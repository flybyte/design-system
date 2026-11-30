A panel that slides in over the current page for filters, quick edits and previews, keeping the page visible behind it. Try it: **Filters** opens one from the right, **Details** one from the left; ×, Escape, a click on the dimmed page or Apply close it.

- Right side (default) for filters, settings and edit forms; left side only for navigation-like content or previews tied to a list. Width 300–480px (`size`).
- Same header and footer rules as Modal: title in the header with the close ×, primary action bottom-right.
- Use a Drawer when the user needs the page as context; use a Modal when the task should block the page.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Side drawers become a BottomSheet (`position="bottom"`). Use instead: **BottomSheet**.

**Covers:** Drawer. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
