# Themes & accents

Every Flybyte app ships **two colour schemes** (light and dark, plus "auto" following the OS) and lets the user pick **one accent**. Schemes and accents are independent: any accent works in either scheme.

## Colour schemes

- Dark is the reference scheme: build and review there first, then check light.
- The theme toggle (sun/moon segmented control) sits top-right in every page header, next to the account button. Sign-in screens show it too.
- Never branch on the scheme in components. Use tokens; they change with the scheme.

## Accent presets

The accent drives `fb-primary` (and through it focus rings, active navigation, switches, sliders, radios, segmented controls, progress bars, the rail indicator and links inside previews). Gray is the default and the brand's neutral look.

Accents are numbered: **1–10** are the original presets, **11–20** their deep variants in the same order (swatch mixed 28 % toward black; Gray deep is a hand-tuned mid gray). `FLYBYTE_ACCENT_LIST` in `theme.ts` exports the numbered list for settings pickers.

| # | Preset | Key | Dark primary | Text on it | Light primary | Text on it |
|---|---|---|---|---|---|---|
| **1** | Red | `fbRed` | `#e53935` | white 4.2:1 | `#932422` | white 8.3:1 |
| **2** | Coral | `fbCoral` | `#ff6c5a` | ink 6.0:1 | `#a3453a` | white 6.1:1 |
| **3** | Orange | `fbOrange` | `#ff8a20` | ink 7.1:1 | `#a35814` | white 5.3:1 |
| **4** | Yellow | `fbYellow` | `#f5c518` | ink 10.2:1 | `#8e720e` | white 4.6:1 |
| **5** | Green | `fbGreen` | `#2ec56b` | ink 7.4:1 | `#1d7e44` | white 5.1:1 |
| **6** | Cyan | `fbCyan` | `#19d3e6` | ink 9.1:1 | `#0f818c` | white 4.6:1 |
| **7** | Blue | `fbBlue` | `#3c7bff` | white 3.8:1 | `#264fa3` | white 7.7:1 |
| **8** | Violet | `fbViolet` | `#7c5cff` | white 4.3:1 | `#4f3ba3` | white 8.4:1 |
| **9** | Pink | `fbPink` | `#d14bff` | white 3.4:1 | `#8630a3` | white 7.1:1 |
| **10** | Gray | `fbGray` | `#a3aab4` | ink 7.1:1 | `#5c636d` | white 6.1:1 |
| **11** | Red deep | `fbRedDeep` | `#a52926` | white 7.1:1 | `#6a1a18` | white 11.8:1 |
| **12** | Coral deep | `fbCoralDeep` | `#b84e41` | white 5.0:1 | `#76322a` | white 9.3:1 |
| **13** | Orange deep | `fbOrangeDeep` | `#b86317` | white 4.3:1 | `#763f0f` | white 8.4:1 |
| **14** | Yellow deep | `fbYellowDeep` | `#b08e11` | white 3.1:1 | `#715b0b` | white 6.6:1 |
| **15** | Green deep | `fbGreenDeep` | `#218e4d` | white 4.2:1 | `#155b31` | white 8.2:1 |
| **16** | Cyan deep | `fbCyanDeep` | `#1298a6` | white 3.5:1 | `#0c616a` | white 7.2:1 |
| **17** | Blue deep | `fbBlueDeep` | `#2b59b8` | white 6.5:1 | `#1c3976` | white 11.1:1 |
| **18** | Violet deep | `fbVioletDeep` | `#5942b8` | white 7.3:1 | `#392a76` | white 11.9:1 |
| **19** | Pink deep | `fbPinkDeep` | `#9636b8` | white 6.0:1 | `#602376` | white 10.5:1 |
| **20** | Gray deep | `fbGrayDeep` | `#6f767f` | white 4.6:1 | `#40454c` | white 9.7:1 |

- Dark scheme uses the swatch itself; light uses shade 7 so white text stays ≥4.5:1.
- White on Blue, Red, Violet and Pink (and Yellow deep, Cyan deep) in the dark scheme is below 4.5:1. Keep labels on filled accent buttons short and medium weight, or set `luminanceThreshold: 0.2` to switch those to ink text.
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
