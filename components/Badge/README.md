Badges label, count or flag things. Pick the variant by **meaning**, not by look:

| Meaning | Props | Example |
|---|---|---|
| Status of a thing | `variant="light"` + semantic colour + dot `leftSection` | Active, In progress, Pending, Failed, Draft |
| Waiting on the user (attention) | `color="fbHint" variant="filled"` | Needs you, 4 |
| Count | neutral `circle` (`size="sm"`) | 3, 12, 99+ |
| Category / tag | `variant="outline" color="gray"` | finance, v2.4.0 (mono for versions) |
| New / selected | accent (`variant="filled"`, primary colour) | New, Beta |
| Read-only / locked | neutral light + lock icon | Read-only |

Semantic colours: `fbOk` success/active · `fbInfo` in progress/informational · `fbWarn` pending/warning · `fbErr` failed/blocked · `gray` draft/neutral · `fbHint` attention. Status always carries a word, never colour alone. Default size `sm`/`md`; `lg`/`xl` only in hero areas.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Badge. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
