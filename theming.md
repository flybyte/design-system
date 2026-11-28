# Themes & accents

Every Flybyte app ships **two colour schemes** (light and dark, plus "auto" following the OS) and lets the user pick **one accent**. Schemes and accents are independent: any accent works in either scheme.

## Colour schemes

- Dark is the reference scheme: build and review there first, then check light.
- The theme toggle (sun/moon segmented control) sits top-right in every page header, next to the account button. Sign-in screens show it too.
- Never branch on the scheme in components. Use tokens; they change with the scheme.

## Accent presets

The accent drives `fb-primary` (and through it focus rings, active navigation, switches, sliders, radios, segmented controls, progress bars, the rail indicator and links inside previews). Gray is the default and the brand's neutral look.

Accents are numbered by hue: **1–9** are the presets (Red, Orange, Yellow, Green, Cyan, Blue, Violet, Pink, Gray), **11–19** their deep variants in the same order, so a deep variant is always its preset + 10 (swatch mixed 28 % toward black; Gray deep is a hand-tuned mid gray). `FLYBYTE_ACCENT_LIST` in `theme.ts` exports the numbered list for settings pickers.

| # | Preset | Key | Fill (both schemes) | Text on the fill | Accent as text, light | Accent as text, dark |
|---|---|---|---|---|---|---|
| **1** | Red | `fbRed` | `#e53935` | white 4.2:1 | shade 7 `#932422` 7.9:1 | shade 3 `#ed7472` 5.7:1 |
| **2** | Orange | `fbOrange` | `#ff8a20` | ink 7.1:1 | shade 7 `#a35814` 5.0:1 | shade 3 `#ffad63` 8.9:1 |
| **3** | Yellow | `fbYellow` | `#f5c518` | ink 10.2:1 | shade 8 `#715b0b` 6.2:1 | shade 3 `#f8d65d` 11.5:1 |
| **4** | Green | `fbGreen` | `#2ec56b` | ink 7.4:1 | shade 7 `#1d7e44` 4.8:1 | shade 3 `#6dd697` 9.1:1 |
| **5** | Cyan | `fbCyan` | `#19d3e6` | ink 9.1:1 | shade 8 `#0c6771` 6.2:1 | shade 3 `#5ee0ee` 10.4:1 |
| **6** | Blue | `fbBlue` | `#3c7bff` | ink 4.3:1 | shade 7 `#264fa3` 7.2:1 | shade 3 `#76a3ff` 6.6:1 |
| **7** | Violet | `fbViolet` | `#7c5cff` | white 4.3:1 | shade 7 `#4f3ba3` 7.9:1 | shade 3 `#a38dff` 6.1:1 |
| **8** | Pink | `fbPink` | `#d14bff` | ink 4.9:1 | shade 7 `#8630a3` 6.7:1 | shade 3 `#df81ff` 6.8:1 |
| **9** | Gray | `fbGray` | `#a3aab4` | ink 7.1:1 | shade 7 `#5c636d` 5.7:1 | shade 3 `#bcc1c8` 9.0:1 |
| **11** | Red deep | `fbRedDeep` | `#a52926` | white 7.1:1 | shade 7 `#6a1a18` 11.1:1 | shade 2 `#d69f9d` 7.2:1 |
| **12** | Orange deep | `fbOrangeDeep` | `#b86317` | white 4.3:1 | shade 7 `#763f0f` 7.9:1 | shade 3 `#cd925d` 6.1:1 |
| **13** | Yellow deep | `fbYellowDeep` | `#b08e11` | ink 5.3:1 | shade 7 `#715b0b` 6.2:1 | shade 3 `#c8b058` 7.6:1 |
| **14** | Green deep | `fbGreenDeep` | `#218e4d` | white 4.2:1 | shade 7 `#155b31` 7.7:1 | shade 3 `#64b082` 6.3:1 |
| **15** | Cyan deep | `fbCyanDeep` | `#1298a6` | ink 4.8:1 | shade 7 `#0c616a` 6.7:1 | shade 3 `#59b7c1` 7.0:1 |
| **16** | Blue deep | `fbBlueDeep` | `#2b59b8` | white 6.5:1 | shade 7 `#1c3976` 10.4:1 | shade 3 `#6b8bcd` 4.8:1 |
| **17** | Violet deep | `fbVioletDeep` | `#5942b8` | white 7.3:1 | shade 7 `#392a76` 11.2:1 | shade 3 `#8b7bcd` 4.5:1 |
| **18** | Pink deep | `fbPinkDeep` | `#9636b8` | white 6.0:1 | shade 7 `#602376` 9.9:1 | shade 3 `#b572cd` 4.9:1 |
| **19** | Gray deep | `fbGrayDeep` | `#6f767f` | white 4.6:1 | shade 7 `#40454c` 9.1:1 | shade 3 `#8d939b` 5.3:1 |

- Both schemes fill with the base colour (shade 4). Text on the fill is white or ink, whichever contrasts more (`luminanceThreshold: 0.21`): ink on Orange, Yellow, Green, Cyan, Blue, Pink, Gray and Yellow/Cyan deep; white on the rest.
- Where the accent is used **as text or a thin line** (links, outline/subtle/light buttons, focus rings, active toggles) it uses `--fb-primary-text`: the nearest shade that reaches 4.5:1 on the page (usually shade 7 on light, shade 3 on dark; see the table).
- A few fills stay below 4.5:1 even with the better text colour (Red 4.2, Blue 4.3, Violet 4.3, Green deep 4.2, Orange deep 4.3): keep labels on filled accent buttons short and medium weight.
- **Orange** sits close to hint orange. Allow it, but apps with many "needs you" items should default to another accent.
- **Red** as accent still never means destructive. Destructive actions use `fb-danger` and say what they destroy.

## Custom accent

The dashed swatch after the presets shows the current custom colour and opens a colour picker (saturation area, hue slider, eyedropper, R/G/B inputs). The chosen hex becomes the 10-shade palette `fbCustom` via `generateColors(hex)` from `@mantine/colors-generator`. Reject colours whose shade 4 is under 3:1 against `fb-body` in dark (warn in the picker) so active states stay visible.

## What the accent changes

| Element | Accent use |
|---|---|
| Primary button | fill `fb-primary`, text `fb-on-primary` |
| Active nav item | gradient `fb-primary` 24% → 8% over `fb-body`, border `fb-primary` 55% |
| Rail indicator, theme toggle active, selected segment | `fb-primary` |
| Switch on, checkbox checked, radio dot, slider fill and thumb ring, progress | `fb-primary` |
| Focus ring | `fb-primary` (`fb-focus`) |
| Selected step label on a slider ("Standard") | `fb-primary` text |
| Glow effect (optional) | halo of `fb-primary` at 40% |

What it never changes: surfaces, text, borders, hint orange, status colours, destructive red, category hues.

## Workspace preferences

The Design settings page is the reference implementation: Accent colour, Glow effects, Frosted glass, Smooth animations, Bold focus rings, Font size (12–20px, default 15px, scales Mantine via `theme.scale = size / 15`), Density (Relaxed / Standard / Tight). Changes preview live in a preview panel and apply for everyone after Save; the header shows "● Unsaved changes" (hint dot) with Discard and Save.
