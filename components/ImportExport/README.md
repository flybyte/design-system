Bring records in from a file and take them out again (`ImportWizard`, `ExportButton` in `code/workflows.tsx`).

**Use when:** Bulk creation or migration of records; giving data to spreadsheets and other tools.

**Don't use when:** Single records: use the create form.

**Behaviour**
- **Import:** Upload (CSV or Excel) → **Map columns** (matching headers are pre-mapped; required fields must be mapped) → **Review** (rows with problems, with row number, field and message; option to skip them) → Import with progress → result ("118 rows imported, 2 skipped").
- **Export:** a menu with the rows (selected, matching the filters, all) and the format (CSV, Excel, JSON). Large exports run as a job and notify when the file is ready.

**States:** Validation happens before anything is written; nothing is imported until the user confirms the review.

**Do**
- Use the spreadsheet's row numbers in errors, so people can find them.
- Keep the mapping when the user goes back.

**Don't**
""- Don't import partially without saying which rows were skipped.

**Accessibility**
- Each mapping select is named after its field ("Column for Email (required)"); the error table is labelled; the import progress bar has a name.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: no.

**On mobile:** don't use. Import and export are desktop tasks; offer “Export” as a share action at most.

**Covers:** Import: upload, map columns, review row errors, import; export with scope and format. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `ImportWizard`, `ExportButton` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
