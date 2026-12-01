A command and its output (`TerminalOutput` in `code/ai.tsx`), as an agent or a job ran it.

```tsx
<TerminalOutput cwd="~/billing-service" command="npm run migrate" output={out} exitCode={0} running={false} />
```

- Mono header with the working directory and command; exit code as a badge (0 = success, otherwise error); **Copy** copies command and output.
- Output scrolls inside (`maxHeight`, default 260px) and follows new lines while `running`. No ANSI colours: strip them before rendering.

**Do**
- Show the exact command that ran.
- Keep long output collapsed to a fixed height and offer the full log elsewhere.

**Don't**
- Don't render ANSI escape codes or HTML from output.

**Accessibility**
- The block is a `figure` named after the command; the output area is keyboard-scrollable and a `log` while running.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Lines wrap instead of scrolling sideways; keep the output height small.

**Covers:** A command and its output, exit code, copy. Source: `code/ai.tsx`.

**Status:** beta. The API may still change; feedback from real apps welcome.

**API:** `TerminalOutput` (props in `components/api.json` and on the showcase page).
<!-- /generated:platforms -->
