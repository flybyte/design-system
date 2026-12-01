// Flybyte UI — appearance controls for apps: colour scheme (light / dark / automatic) and accent.
// Three placements, same controls:
//   AppearanceButton   header button (top right) with a popover — like the showcase's accent picker
//   AccountMenu        avatar menu with an "Appearance" submenu
//   AppearanceSheet    mobile: a Settings row that opens a BottomSheet
// Wire them to your state: scheme → useMantineColorScheme().setColorScheme, accent → useFlybyteTheme(accent).
import React, { useEffect, useState } from 'react';
import type { FlybyteDensity } from './platform';
import { Avatar, Button, Checkbox, Group, Menu, Popover, SegmentedControl, Stack, Text, UnstyledButton, VisuallyHidden } from '@mantine/core';
import { IconDeviceDesktop, IconLogout, IconMoon, IconPalette, IconSettings, IconSun, IconUser } from '@tabler/icons-react';
import { FLYBYTE_ACCENTS, FLYBYTE_ACCENT_LIST, type FlybyteAccent } from './theme';
import { BottomSheet, MobileListItem } from './mobile';

export type SchemeChoice = 'light' | 'dark' | 'auto';
export type AppearanceProps = {
  scheme: SchemeChoice; onSchemeChange: (s: SchemeChoice) => void;
  accent: FlybyteAccent; onAccentChange: (a: FlybyteAccent) => void;
  /** Optional: when both are set, the panel also offers Compact / Comfortable (see applyDensity in platform.ts). */
  density?: FlybyteDensity; onDensityChange?: (d: FlybyteDensity) => void;
};

const fill = (k: string) => (FLYBYTE_ACCENTS as any)[k]?.[4];
const byNumber = (n: number) => FLYBYTE_ACCENT_LIST.find((a) => a.number === n);
const current = (accent: string) => FLYBYTE_ACCENT_LIST.find((a) => a.key === accent) || FLYBYTE_ACCENT_LIST[0];
/** "5 · Cyan" (deep variants: "15 · Cyan deep"). */
export const accentName = (accent: string) => { const c = current(accent); return `${c.number} · ${c.label}`; };
const SCHEME_LABEL: Record<SchemeChoice, string> = { light: 'Light', dark: 'Dark', auto: 'Automatic' };

/** Light / Dark / Automatic. */
export function SchemeControl({ scheme, onSchemeChange, fullWidth }: Pick<AppearanceProps, 'scheme' | 'onSchemeChange'> & { fullWidth?: boolean }) {
  const item = (value: SchemeChoice, Icon: any) => ({ value, label: <Group gap={6} wrap="nowrap" justify="center"><Icon size={15} stroke={1.75} /><span>{SCHEME_LABEL[value]}</span></Group> });
  return (
    <SegmentedControl aria-label="Colour scheme" fullWidth={fullWidth} value={scheme} onChange={(v) => onSchemeChange(v as SchemeChoice)}
      data={[item('light', IconSun), item('dark', IconMoon), item('auto', IconDeviceDesktop)]} />
  );
}

/** Compact icon-only scheme switch (Light / Dark / Automatic) for places without an account menu, such as the sign-in page.
 *  Each icon carries a hidden text label, so screen readers announce "Light", "Dark", "Automatic". */
export function SchemeToggle({ scheme, onSchemeChange }: Pick<AppearanceProps, 'scheme' | 'onSchemeChange'>) {
  const item = (value: SchemeChoice, Icon: any) => ({ value, label: <Group gap={0} justify="center" wrap="nowrap"><Icon size={14} stroke={1.75} aria-hidden /><VisuallyHidden>{SCHEME_LABEL[value]}</VisuallyHidden></Group> });
  return <SegmentedControl size="xs" radius="xl" aria-label="Colour scheme" value={scheme} onChange={(v) => onSchemeChange(v as SchemeChoice)}
    data={[item('light', IconSun), item('dark', IconMoon), item('auto', IconDeviceDesktop)]} />;
}

/** The nine accent presets by hue, plus "Darker colours" for the deep variants (11–19). */
export function AccentSwatches({ accent, onAccentChange, size = 26 }: Pick<AppearanceProps, 'accent' | 'onAccentChange'> & { size?: number }) {
  const cur = current(accent);
  const deep = cur.number > 10;
  return (
    <Stack gap="sm">
      <div className="fb-appear-swatches" role="group" aria-label="Accent colour">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const a = byNumber(deep ? n + 10 : n)!;
          const active = a.key === accent;
          return (
            <UnstyledButton key={a.key} className="fb-appear-swatch" aria-pressed={active} aria-label={`${a.number}. ${a.label}`}
              onClick={() => onAccentChange(a.key as FlybyteAccent)} style={{ '--sw': fill(a.key), '--sw-size': `${size}px` } as React.CSSProperties}>
              <span className="fb-appear-dot" /><span className="fb-appear-n">{n}</span>
            </UnstyledButton>
          );
        })}
      </div>
      <Checkbox checked={deep} label={<>Darker colours <Text span ff="monospace" size="xs" c="dimmed">(11–19)</Text></>}
        onChange={(e) => onAccentChange(byNumber(e.currentTarget.checked ? (cur.number % 10) + 10 : cur.number % 10)!.key as FlybyteAccent)} />
    </Stack>
  );
}

/** Scheme + accent, stacked: the content of the popover, the sheet and the settings page. */
/** Compact (dense, default) or Comfortable (larger controls and rows). */
export function DensityControl({ density, onDensityChange, fullWidth }: { density: FlybyteDensity; onDensityChange: (d: FlybyteDensity) => void; fullWidth?: boolean }) {
  return <SegmentedControl aria-label="Density" fullWidth={fullWidth} value={density} onChange={(v) => onDensityChange(v as FlybyteDensity)} data={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }]} />;
}

export function AppearancePanel(p: AppearanceProps & { fullWidth?: boolean }) {
  return (
    <Stack gap="md">
      <div><Text size="xs" fw={700} c="dimmed" tt="uppercase" mb={6}>Theme</Text><SchemeControl {...p} /></div>
      <div><Text size="xs" fw={700} c="dimmed" tt="uppercase" mb={6}>Accent</Text><AccentSwatches {...p} /></div>
      {p.density && p.onDensityChange && <div><Text size="xs" fw={700} c="dimmed" tt="uppercase" mb={6}>Density</Text><DensityControl density={p.density} onDensityChange={p.onDensityChange} fullWidth={p.fullWidth} /></div>}
    </Stack>
  );
}

/** Header button (top right) with the appearance popover. */
export function AppearanceButton(p: AppearanceProps & { defaultOpened?: boolean; withinPortal?: boolean }) {
  return (
    <Popover position="bottom-end" width={380} shadow="lg" defaultOpened={p.defaultOpened} withinPortal={p.withinPortal ?? true} trapFocus>
      <Popover.Target>
        <Button leftSection={<span className="fb-appear-chip" style={{ background: fill(p.accent) }} />} aria-label={`Appearance ${current(p.accent).number}: ${SCHEME_LABEL[p.scheme]} theme, accent ${accentName(p.accent)}`}>
          Appearance <Text span ff="monospace" size="xs" c="dimmed" ml={6}>{current(p.accent).number}</Text>
        </Button>
      </Popover.Target>
      <Popover.Dropdown aria-label="Appearance"><AppearancePanel {...p} /></Popover.Dropdown>
    </Popover>
  );
}

/** Avatar menu with an "Appearance" submenu: theme as radio items, accent as swatches. */
export function AccountMenu(p: AppearanceProps & { name: string; email: string; onSignOut?: () => void; demoOpen?: boolean }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState(false);
  // Previews: open once fonts and layout have settled, so the dropdowns are placed against the final layout.
  useEffect(() => {
    if (!p.demoOpen) return;
    let live = true;
    document.fonts.ready.then(() => requestAnimationFrame(() => { if (live) { setOpen(true); window.setTimeout(() => live && setSub(true), 300); } }));
    return () => { live = false; };
  }, [p.demoOpen]);
  const initials = p.name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <Menu opened={open} onChange={setOpen} width={240} position="bottom-end" trapFocus={!p.demoOpen} returnFocus>
      <Menu.Target>
        <UnstyledButton aria-label={`${initials}: ${p.name}, account`} className="fb-appear-avatar"><Avatar size={30} radius="xl" color="initials" name={p.name} aria-hidden>{initials}</Avatar></UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label><Text size="sm" fw={600} c="var(--fb-text)">{p.name}</Text><Text size="xs" c="dimmed">{p.email}</Text></Menu.Label>
        <Menu.Divider />
        <Menu.Item leftSection={<IconUser size={16} stroke={1.75} />}>Profile</Menu.Item>
        <Menu.Item leftSection={<IconSettings size={16} stroke={1.75} />}>Settings</Menu.Item>
        <Menu.Sub opened={sub} onChange={setSub} position="left-start" offset={4}>
          <Menu.Sub.Target>
            <Menu.Sub.Item leftSection={<IconPalette size={16} stroke={1.75} />} rightSection={<span className="fb-appear-chip" style={{ background: fill(p.accent) }} />}>Appearance</Menu.Sub.Item>
          </Menu.Sub.Target>
          <Menu.Sub.Dropdown w={300}>
            <Menu.Label>Theme</Menu.Label>
            <Menu.RadioGroup value={p.scheme} onChange={(v) => p.onSchemeChange(v as SchemeChoice)}>
              <Menu.RadioItem value="light" rightSection={<IconSun size={16} stroke={1.75} />} closeMenuOnClick={false}>Light</Menu.RadioItem>
              <Menu.RadioItem value="dark" rightSection={<IconMoon size={16} stroke={1.75} />} closeMenuOnClick={false}>Dark</Menu.RadioItem>
              <Menu.RadioItem value="auto" rightSection={<IconDeviceDesktop size={16} stroke={1.75} />} closeMenuOnClick={false}>Automatic</Menu.RadioItem>
            </Menu.RadioGroup>
            <Menu.Divider />
            <Menu.Label>Accent</Menu.Label>
            <div className="fb-appear-menu-swatches"><AccentSwatches accent={p.accent} onAccentChange={p.onAccentChange} size={20} /></div>
          </Menu.Sub.Dropdown>
        </Menu.Sub>
        <Menu.Divider />
        <Menu.Item color="fbErr" leftSection={<IconLogout size={16} stroke={1.75} />} onClick={p.onSignOut}>Sign out</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/** Mobile: a Settings row ("Appearance · Automatic · 5") that opens the panel in a BottomSheet. */
export function AppearanceSheet(p: AppearanceProps & { demoOpen?: boolean }) {
  const [open, setOpen] = useState(!!p.demoOpen);
  return (
    <>
      <MobileListItem title="Appearance" leading={<span className="fb-mtile"><IconPalette size={18} stroke={1.75} /></span>}
        trailing={<Group gap={6} wrap="nowrap"><Text size="sm" c="dimmed">{SCHEME_LABEL[p.scheme]}</Text><span className="fb-appear-chip" style={{ background: fill(p.accent) }} /></Group>}
        chevron onClick={() => setOpen(true)} />
      <BottomSheet opened={open} onClose={() => setOpen(false)} title="Appearance" demoStill={p.demoOpen}>
        <AppearancePanel {...p} fullWidth />
      </BottomSheet>
    </>
  );
}
