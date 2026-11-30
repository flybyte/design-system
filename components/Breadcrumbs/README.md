Where the current page sits in a hierarchy (wiki, file trees, catalogues, settings). Class `fb-crumbs` on Mantine `Breadcrumbs`, each item `fb-crumb`.

- Links are plain `fb-text-2` text, no underline; hover gets `fb-text` and a soft `fb-nav-hover` background. The last item is the current page: `fb-text`, weight 500, `aria-current="page"`, not a link.
- Separator: 13px chevron (`IconChevronRight`, `fb-dimmed`) by default; `/` for file paths and URLs. `separatorMargin={6}`.
- Optional 14px icons before a label; the first item may be a home icon alone (with `aria-label`).
- More than ~5 levels: collapse the middle into a `…` button that opens a `Menu` with the hidden levels.
- Sits above the page title (`gap={4}`); never in place of the title.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Replace with the back button in the MobileHeader, labelled with the parent page. Use instead: **MobileHeader**.

**Covers:** Breadcrumbs. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
