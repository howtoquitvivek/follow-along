import { describe, expect, it } from 'vitest';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function linearize(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('WCAG 2.2 AA Dusty-Blue & Semantic Contrast Verification', () => {
  const pairs: { label: string; fg: string; bg: string; minRatio: number }[] = [
    { label: 'Primary text on background', fg: '#111827', bg: '#F7F8FA', minRatio: 4.5 },
    { label: 'Primary text on white card', fg: '#111827', bg: '#FFFFFF', minRatio: 4.5 },
    { label: 'Primary text on muted surface', fg: '#111827', bg: '#F1F3F5', minRatio: 4.5 },
    { label: 'Secondary text on white card', fg: '#4B5563', bg: '#FFFFFF', minRatio: 4.5 },
    { label: 'Secondary text on background', fg: '#4B5563', bg: '#F7F8FA', minRatio: 4.5 },
    { label: 'Secondary text on muted surface', fg: '#4B5563', bg: '#F1F3F5', minRatio: 4.5 },
    { label: 'White text on primary dusty blue', fg: '#FFFFFF', bg: '#263D5A', minRatio: 4.5 },
    { label: 'Primary dusty blue on light accent', fg: '#263D5A', bg: '#A9BED0', minRatio: 4.5 },
    { label: 'Primary dusty blue on white card', fg: '#263D5A', bg: '#FFFFFF', minRatio: 4.5 },
    { label: 'Primary dusty blue on muted surface', fg: '#263D5A', bg: '#F1F3F5', minRatio: 4.5 },
    { label: 'Success text on success bg', fg: '#2E5A44', bg: '#EAF1ED', minRatio: 4.5 },
    { label: 'Warning text on warning bg', fg: '#7A4E1D', bg: '#F7EFE2', minRatio: 4.5 },
    { label: 'Error text on error bg', fg: '#93372E', bg: '#F7EAE8', minRatio: 4.5 },
    { label: 'Info text on info bg', fg: '#275382', bg: '#EBF2F8', minRatio: 4.5 },
  ];

  for (const pair of pairs) {
    it(`${pair.label} (${pair.fg} on ${pair.bg}) meets >= ${pair.minRatio}:1`, () => {
      const ratio = contrastRatio(pair.fg, pair.bg);
      expect(ratio).toBeGreaterThanOrEqual(pair.minRatio);
    });
  }
});
