Structured inputs. `NumberInput` with `hideControls` (theme default); thousands separator `'` for CHF amounts, prefix for currency. Inline numbers inside a sentence use `size="xs" w={62}`. `MaskInput` for IBANs and codes, `PhoneInput` with `defaultCountry`, `PinInput` for verification codes.

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Automatic: no up/down controls. Set `inputMode="decimal"` so the number keypad opens. PinInput uses `type="number"` and one-time-code autofill.

**Covers:** NumberInput, MaskInput, PhoneInput, PinInput. Source: `code/examples.tsx`.
<!-- /generated:platforms -->
