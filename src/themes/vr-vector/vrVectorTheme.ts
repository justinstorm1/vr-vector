import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

/** VR Vector draws dark only, like the public site. */
export const colorModes = ['dark'] as const;

const ink = {
  body: '#080d16',
  surface: '#111b2b',
  raised: '#182438',
  border: '#223047',
  text: '#f4f7fb',
  muted: '#98a6ba',
  cyan: '#00d4f0',
  danger: '#ff8a8a',
};

/**
 * The admin's theme: neutral's components on the site's own palette, type
 * and corners, so the editor reads as part of VR Vector.
 */
export const vrVectorTheme = defineTheme({
  name: 'vr-vector',
  extends: neutralTheme,
  typography: {
    scale: {base: 15, ratio: 1.2},
    body: {
      family: 'var(--font-inter)',
      fallbacks: 'ui-sans-serif, system-ui, sans-serif',
    },
    heading: {
      family: 'var(--font-space-grotesk)',
      fallbacks: 'var(--font-inter), ui-sans-serif, system-ui, sans-serif',
      weights: {1: 'semibold', 2: 'semibold', 3: 'semibold', 4: 'semibold'},
    },
  },
  radius: {base: 3, multiplier: 1},
  tokens: {
    '--color-background-body': ink.body,
    '--color-background-surface': ink.surface,
    '--color-background-card': ink.surface,
    '--color-background-popover': ink.raised,
    '--color-background-muted': ink.raised,
    '--color-border': ink.border,
    '--color-border-control': ink.border,
    '--color-text-primary': ink.text,
    '--color-text-secondary': ink.muted,
    '--color-icon-primary': ink.text,
    '--color-icon-secondary': ink.muted,
    '--color-accent': ink.cyan,
    '--color-text-accent': ink.cyan,
    '--color-icon-accent': ink.cyan,
    '--color-accent-muted': '#00d4f029',
    '--color-on-accent': ink.body,
    '--color-error': ink.danger,
    '--color-text-error': ink.danger,
  },
});
