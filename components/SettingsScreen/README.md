Template for account and workspace settings: section navigation on the left, one section at a time on the right (max width 720px), title + one-line description per section, fields in two columns where they pair (first/last name, language/time zone). Editing shows a sticky save bar ("You have unsaved changes" · Discard · **Save changes**). Destructive actions sit last in a danger zone with an outline danger button.

**Layout rules**: each section is a stack of SectionCards; numeric rules read as sentences ("Lock the account after 5 failed sign-ins"); leaving with unsaved changes asks "Discard unsaved changes?".

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Built in: the sections are a MobileList; each opens full screen with Back; Save and Discard sit at the bottom. See **MobileList**.

**Covers:** Template: settings with sidebar. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
