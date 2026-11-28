// Flybyte UI — runtime accent switching (presets + custom color).
import { useMemo } from 'react';
import { mergeThemeOverrides, type MantineThemeOverride } from '@mantine/core';
import { generateColors } from '@mantine/colors-generator'; // npm i @mantine/colors-generator chroma-js
import { flybyteTheme, type FlybyteAccent } from './theme';

/** Build the theme for the user's accent. Persist `accent` and `customHex` per workspace or per user. */
export function useFlybyteTheme(accent: FlybyteAccent, customHex?: string): MantineThemeOverride {
  return useMemo(() => {
    if (accent === 'fbCustom' && customHex) {
      return mergeThemeOverrides(flybyteTheme, { primaryColor: 'fbCustom', colors: { fbCustom: generateColors(customHex) } });
    }
    return mergeThemeOverrides(flybyteTheme, { primaryColor: accent });
  }, [accent, customHex]);
}

/* Usage:
   const theme = useFlybyteTheme(settings.accent, settings.customHex);
   <MantineProvider theme={theme} cssVariablesResolver={flybyteCssVariables} defaultColorScheme="auto">
     <div className={clsx(settings.glow && 'fb-glow', settings.frosted && 'fb-frosted', settings.boldFocus && 'fb-bold-focus')}>…</div>
   </MantineProvider>
*/
