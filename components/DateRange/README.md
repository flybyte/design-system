Picking periods and moments: `DatePickerInput type="range"` with presets, `DateTimePicker`, and `TimePicker format="24h"` pairs (not `TimeInput`: the browser's time field shows AM/PM in English locales).

- Dates display as "3 Dec 2026"; times are 24-hour ("22:00"). A range always shows both ends; `allowSingleDateInRange` lets a one-day range.
- Presets for the ranges people pick most (Today, Last 7 / 30 / 90 days) sit beside the calendar.
- From/To time pairs sit side by side with equal widths.

**Don't**
- Don't use ambiguous numeric dates (03/12/26); spell the month.

**Accessibility**
- Every input has a visible label; the calendar is keyboard-navigable (arrows, Page Up/Down, Enter).

<!-- generated:platforms -->
**Platforms:** Web: yes · Desktop app: yes · Mobile app: adapt.

**On mobile:** Presets as Chips first. Automatic: the range calendar opens as a bottom sheet.

**Covers:** Date range, date and time, time inputs. Source: `code/extras.tsx`.
<!-- /generated:platforms -->
