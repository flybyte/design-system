Choose a model (`ModelSelector` in `code/ai.tsx`): grouped by provider, each with a one-line description and its capabilities.

```tsx
<ModelSelector models={models} value={model} onChange={setModel} />            // compact, in a toolbar
<ModelSelector models={models} value={model} onChange={setModel} compact={false} label="Model" />
```

- Options show name, description and capability badges (Fast, Reasoning, Images, Tools, Long context); unavailable models are disabled.
- Compact form (no visible label, `xs` size) for composers; full form with a visible label for settings.

**Do**
- Describe models by what they are good at, not by version numbers alone.

**Don't**
- Don't change the model silently; say it in a system `Message` when the agent or a policy switches it.

**Accessibility**
- A labelled Select (combobox) with keyboard search; the label is `aria-label` in the compact form.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: yes.

**Covers:** Choose a model: provider groups, description, capabilities. Source: `code/ai.tsx`.
<!-- /generated:platforms -->
