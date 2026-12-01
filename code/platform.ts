// Flybyte UI — platform detection. Sets data-platform on <html> so flybyte.css can apply the touch and
// platform rules, and gives components a hook to switch layouts (e.g. Sidebar on desktop, MobileTabBar on phones).
//
//   web      browser (desktop or phone); layout follows the viewport width
//   desktop  Electron app
//   mobile   Capacitor app on iOS or Android (touch sizes, safe areas, no hover)
import { useEffect, useState } from 'react';

export type FlybytePlatform = 'web' | 'desktop' | 'mobile';

export function detectPlatform(): FlybytePlatform {
  if (typeof window === 'undefined') return 'web';
  const w = window as any;
  if (w.Capacitor?.isNativePlatform?.()) return 'mobile';
  if (w.electron || w.process?.versions?.electron || /\bElectron\//.test(navigator.userAgent)) return 'desktop';
  return 'web';
}

/** Call once before rendering: `applyPlatform()`. Pass a platform to force one (tests, previews). */
export function applyPlatform(platform: FlybytePlatform = detectPlatform()): FlybytePlatform {
  const root = document.documentElement;
  root.dataset.platform = platform;
  // Touch sizing also applies to the web on touch-first devices (phones and tablets in the browser).
  root.dataset.pointer = window.matchMedia?.('(pointer: coarse)').matches ? 'coarse' : 'fine';
  return platform;
}

export function usePlatform(): FlybytePlatform {
  const [p, setP] = useState<FlybytePlatform>(() => (typeof document !== 'undefined' && (document.documentElement.dataset.platform as FlybytePlatform)) || detectPlatform());
  useEffect(() => {
    const obs = new MutationObserver(() => setP((document.documentElement.dataset.platform as FlybytePlatform) || 'web'));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-platform'] });
    return () => obs.disconnect();
  }, []);
  return p;
}

/** True when the phone layout should be used: on screens narrower than 768px, in the browser and in the Capacitor app.
 *  Tablets (≥ 768px) get the desktop layout with touch sizes; the Electron app never gets the phone layout. */
export function useMobileLayout(breakpoint = 768): boolean {
  const platform = usePlatform();
  const query = `(max-width: ${breakpoint - 0.02}px)`;
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return platform !== 'desktop' && narrow;
}

/* ------------------------------------------------------------------------------------------- density
   compact (default): the dense desktop layout. comfortable: larger controls and rows (36–40px), more space;
   easier to hit and to read. Sets data-density on <html>; flybyte.css does the rest. The user's choice is kept. */
export type FlybyteDensity = 'compact' | 'comfortable';
const DENSITY_KEY = 'fb-density';

/** Call once before rendering, after applyPlatform(). Without an argument it restores the user's last choice. */
export function applyDensity(density?: FlybyteDensity): FlybyteDensity {
  let d = density;
  if (!d) { try { d = (localStorage.getItem(DENSITY_KEY) as FlybyteDensity) || undefined; } catch { /* storage blocked */ } }
  const value: FlybyteDensity = d === 'comfortable' ? 'comfortable' : 'compact';
  document.documentElement.dataset.density = value;
  if (density) { try { localStorage.setItem(DENSITY_KEY, value); } catch { /* storage blocked */ } }
  return value;
}

/** The current density and a setter that applies and remembers it. */
export function useDensity(): [FlybyteDensity, (d: FlybyteDensity) => void] {
  const read = () => ((typeof document !== 'undefined' && document.documentElement.dataset.density) === 'comfortable' ? 'comfortable' : 'compact') as FlybyteDensity;
  const [d, setD] = useState<FlybyteDensity>(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setD(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-density'] });
    return () => obs.disconnect();
  }, []);
  return [d, (next) => { applyDensity(next); setD(next); }];
}
