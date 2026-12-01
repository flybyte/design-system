A long form split into steps (`MultiStepForm` in `code/workflows.tsx`).

**Use when:** Setup and creation flows with 3–6 groups of fields that depend on each other.

**Don't use when:** Short forms (one screen) and settings people change one at a time.

**Behaviour**
- **Next** validates the current step; the error stays on the step and says what to fix.
- **Back** keeps everything entered. Visited steps can be reopened from the stepper.
- The last step reviews the entries; the submit button says what happens ("Create service").
- Long forms keep a draft ("Draft saved 14:02").

**States:** Submitting shows a loading button; success replaces the form with the result.

**Do**
""- Keep step names short nouns; put the hint in the description.

**Don't**
""- Don't validate a step before the user tried to leave it.

**Accessibility**
- The current step is a named section; validation errors are announced (`role="alert"`).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: "Step 2 of 3", the step name and a progress bar instead of the stepper; Back and Next full width. See **MobileHeader**.

**Covers:** Wizard: per-step validation, Back keeps entries, review step, draft saved. Source: `code/workflows.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `MultiStepForm` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
