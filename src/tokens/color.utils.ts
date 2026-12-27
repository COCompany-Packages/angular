const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RGB_COLOR_RE =
  /^rgba?\(\s*([+-]?\d*\.?\d+%?)\s*[,\s]\s*([+-]?\d*\.?\d+%?)\s*[,\s]\s*([+-]?\d*\.?\d+%?)(?:\s*[,/]\s*([+-]?\d*\.?\d+%?))?\s*\)$/i;
const HSL_COLOR_RE =
  /^hsla?\(\s*([+-]?\d*\.?\d+(?:deg|rad|grad|turn)?)\s*[,\s]\s*([+-]?\d*\.?\d+%)\s*[,\s]\s*([+-]?\d*\.?\d+%)(?:\s*[,/]\s*([+-]?\d*\.?\d+%?))?\s*\)$/i;
const OKLCH_COLOR_RE =
  /^oklch\(\s*([+-]?\d*\.?\d+%?)\s+([+-]?\d*\.?\d+%?)\s+([+-]?\d*\.?\d+(?:deg|rad|grad|turn)?|none)(?:\s*\/\s*([+-]?\d*\.?\d+%?))?\s*\)$/i;

const UNSAFE_CSS_CHARS_RE = /[;{}<>]|url\s*\(/i;

/**
 * List of CSS custom properties managed locally by `CoColorDirective` / `applyColorVarsToElement`.
 * Error tokens (`--co-status-error`, `--mat-sys-error`) are intentionally excluded so error states
 * always preserve their semantic error color.
 */
export const CO_MANAGED_COLOR_VARS: readonly string[] = [
  '--co-accent',
  '--co-accent-hover',
  '--co-accent-subtle',
  '--co-accent-contrast',
  '--co-color-primary',
  '--co-focus-ring',
  '--co-btn-accent',
  '--co-form-accent',
  '--co-slider-accent',
  '--co-progress-fill',
  '--co-progress-buffer',
  '--co-tabs-active-text',
  '--co-tabs-active-bg',
  '--co-tabs-indicator',
  '--co-chip-active-border',
  '--co-chip-active-text',
  '--co-chip-active-bg',
  '--co-stepper-accent',
  '--co-cmd-accent',
  '--co-search-border-focus',
  '--co-list-marker-color',
  '--co-bt-active-text',
  '--co-player-accent',
  '--co-player-accent-contrast',
  '--co-chart-color-1',
  '--co-chart-color-2',
  // Angular Material 3 system & component tokens (Angular Material >= 22)
  '--mat-sys-primary',
  '--mat-sys-on-primary',
  '--mat-sys-primary-container',
  '--mat-sys-on-primary-container',
  '--mat-form-field-filled-focus-active-indicator-color',
  '--mat-form-field-filled-focus-label-text-color',
  '--mat-form-field-filled-caret-color',
  '--mat-form-field-outlined-focus-outline-color',
  '--mat-form-field-outlined-focus-label-text-color',
  '--mat-form-field-outlined-caret-color',
  '--mat-form-field-focus-select-arrow-color',
  '--mat-select-focused-arrow-color',
  '--mat-checkbox-selected-icon-color',
  '--mat-checkbox-selected-hover-icon-color',
  '--mat-checkbox-selected-focus-icon-color',
  '--mat-checkbox-selected-checkmark-color',
  '--mat-checkbox-selected-focus-state-layer-color',
  '--mat-checkbox-selected-hover-state-layer-color',
  '--mat-checkbox-selected-pressed-state-layer-color',
  '--mat-radio-selected-icon-color',
  '--mat-radio-selected-hover-icon-color',
  '--mat-radio-selected-focus-icon-color',
  '--mat-radio-selected-pressed-icon-color',
  '--mat-radio-checked-ripple-color',
  '--mat-slide-toggle-selected-track-color',
  '--mat-slide-toggle-selected-hover-track-color',
  '--mat-slide-toggle-selected-focus-track-color',
  '--mat-slide-toggle-selected-pressed-track-color',
  '--mat-slide-toggle-selected-handle-color',
  '--mat-slide-toggle-selected-hover-handle-color',
  '--mat-slide-toggle-selected-focus-handle-color',
  '--mat-slide-toggle-selected-pressed-handle-color',
  '--mat-slide-toggle-selected-icon-color',
  '--mat-slide-toggle-selected-hover-state-layer-color',
  '--mat-slide-toggle-selected-focus-state-layer-color',
  '--mat-slide-toggle-selected-pressed-state-layer-color',
  '--mat-option-selected-state-label-text-color',
  '--mat-datepicker-calendar-date-selected-state-background-color',
  '--mat-datepicker-calendar-date-selected-state-text-color',
  '--mat-datepicker-calendar-date-in-range-state-background-color',
  '--mat-datepicker-calendar-date-today-outline-color',
  '--mat-ripple-color',
];

/**
 * SSR-safe validator for CSS colors (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`).
 * Rejects empty strings, malformed inputs, and unsafe CSS characters.
 */
export function isValidCssColor(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || UNSAFE_CSS_CHARS_RE.test(trimmed)) return false;

  const matchesGrammar =
    HEX_COLOR_RE.test(trimmed) ||
    RGB_COLOR_RE.test(trimmed) ||
    HSL_COLOR_RE.test(trimmed) ||
    OKLCH_COLOR_RE.test(trimmed);

  if (!matchesGrammar) return false;

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    return CSS.supports('color', trimmed);
  }
  return true;
}

/**
 * Normalizes a valid CSS color or returns `null` when empty or invalid.
 */
export function normalizeCssColor(raw: string | null | undefined): string | null {
  if (!isValidCssColor(raw)) return null;
  return raw!.trim();
}

function linearizeChannel(channel255: number): number {
  const c = Math.max(0, Math.min(1, channel255 / 255));
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

function parseHexToRgb(hex: string): readonly [number, number, number] | null {
  const clean = hex.slice(1);
  if (clean.length === 3 || clean.length === 4) {
    const r = parseInt(clean[0]! + clean[0]!, 16);
    const g = parseInt(clean[1]! + clean[1]!, 16);
    const b = parseInt(clean[2]! + clean[2]!, 16);
    return [r, g, b];
  }
  if (clean.length === 6 || clean.length === 8) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function parseRgbChannel(token: string): number {
  if (token.endsWith('%')) {
    return (parseFloat(token) / 100) * 255;
  }
  return parseFloat(token);
}

function hslToRgb(hDeg: number, sPct: number, lPct: number): readonly [number, number, number] {
  const h = (((hDeg % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(1, sPct / 100));
  const l = Math.max(0, Math.min(1, lPct / 100));
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(h + 1 / 3) * 255),
    Math.round(hue2rgb(h) * 255),
    Math.round(hue2rgb(h - 1 / 3) * 255),
  ];
}

/**
 * Computes an accessible foreground contrast color (`#1d1d1b` or `#f6f6f6`)
 * for any valid CSS color (`hex`, `rgb`, `hsl`, `oklch`).
 */
export function computeContrastColor(color: string): '#1d1d1b' | '#f6f6f6' {
  const trimmed = color.trim();

  if (HEX_COLOR_RE.test(trimmed)) {
    const rgb = parseHexToRgb(trimmed);
    if (rgb) {
      return relativeLuminance(rgb[0], rgb[1], rgb[2]) > 0.34 ? '#1d1d1b' : '#f6f6f6';
    }
  }

  const rgbMatch = RGB_COLOR_RE.exec(trimmed);
  if (rgbMatch) {
    const r = parseRgbChannel(rgbMatch[1]!);
    const g = parseRgbChannel(rgbMatch[2]!);
    const b = parseRgbChannel(rgbMatch[3]!);
    return relativeLuminance(r, g, b) > 0.34 ? '#1d1d1b' : '#f6f6f6';
  }

  const hslMatch = HSL_COLOR_RE.exec(trimmed);
  if (hslMatch) {
    const h = parseFloat(hslMatch[1]!);
    const s = parseFloat(hslMatch[2]!);
    const l = parseFloat(hslMatch[3]!);
    const [r, g, b] = hslToRgb(h, s, l);
    return relativeLuminance(r, g, b) > 0.34 ? '#1d1d1b' : '#f6f6f6';
  }

  const oklchMatch = OKLCH_COLOR_RE.exec(trimmed);
  if (oklchMatch) {
    const rawL = oklchMatch[1]!;
    const lightness = rawL.endsWith('%') ? parseFloat(rawL) / 100 : parseFloat(rawL);
    return lightness >= 0.64 ? '#1d1d1b' : '#f6f6f6';
  }

  return '#f6f6f6';
}

/**
 * Derives a complete map of local CSS custom properties (library + Angular Material M3 tokens)
 * from an explicit component `color`. Returns an empty object when `color` is empty or invalid
 * so the element falls back to the global theme accent.
 */
export function buildComponentColorVars(
  rawColor: string | null | undefined,
): Readonly<Record<string, string>> {
  const c = normalizeCssColor(rawColor);
  if (!c) return {};

  const contrast = computeContrastColor(c);
  const hover = `color-mix(in srgb, ${c} 85%, light-dark(#000000, #ffffff))`;
  const subtle = `color-mix(in srgb, ${c} 16%, transparent)`;
  const buffer = `color-mix(in srgb, ${c} 28%, transparent)`;
  const chart2 = `color-mix(in srgb, ${c} 62%, light-dark(#ffffff, #e2e8f0))`;

  return {
    '--co-accent': c,
    '--co-accent-hover': hover,
    '--co-accent-subtle': subtle,
    '--co-accent-contrast': contrast,
    '--co-color-primary': c,
    '--co-focus-ring': `0 0 0 2px ${c}`,
    '--co-btn-accent': c,
    '--co-form-accent': c,
    '--co-slider-accent': c,
    '--co-progress-fill': c,
    '--co-progress-buffer': buffer,
    '--co-tabs-active-text': c,
    '--co-tabs-active-bg': subtle,
    '--co-tabs-indicator': c,
    '--co-chip-active-border': c,
    '--co-chip-active-text': c,
    '--co-chip-active-bg': subtle,
    '--co-stepper-accent': c,
    '--co-cmd-accent': c,
    '--co-search-border-focus': c,
    '--co-list-marker-color': c,
    '--co-bt-active-text': c,
    '--co-player-accent': c,
    '--co-player-accent-contrast': contrast,
    '--co-chart-color-1': c,
    '--co-chart-color-2': chart2,
    '--mat-sys-primary': c,
    '--mat-sys-on-primary': contrast,
    '--mat-sys-primary-container': subtle,
    '--mat-sys-on-primary-container': c,
    '--mat-form-field-filled-focus-active-indicator-color': c,
    '--mat-form-field-filled-focus-label-text-color': c,
    '--mat-form-field-filled-caret-color': c,
    '--mat-form-field-outlined-focus-outline-color': c,
    '--mat-form-field-outlined-focus-label-text-color': c,
    '--mat-form-field-outlined-caret-color': c,
    '--mat-form-field-focus-select-arrow-color': c,
    '--mat-select-focused-arrow-color': c,
    '--mat-checkbox-selected-icon-color': c,
    '--mat-checkbox-selected-hover-icon-color': hover,
    '--mat-checkbox-selected-focus-icon-color': c,
    '--mat-checkbox-selected-checkmark-color': contrast,
    '--mat-checkbox-selected-focus-state-layer-color': c,
    '--mat-checkbox-selected-hover-state-layer-color': c,
    '--mat-checkbox-selected-pressed-state-layer-color': c,
    '--mat-radio-selected-icon-color': c,
    '--mat-radio-selected-hover-icon-color': hover,
    '--mat-radio-selected-focus-icon-color': c,
    '--mat-radio-selected-pressed-icon-color': c,
    '--mat-radio-checked-ripple-color': c,
    '--mat-slide-toggle-selected-track-color': c,
    '--mat-slide-toggle-selected-hover-track-color': hover,
    '--mat-slide-toggle-selected-focus-track-color': c,
    '--mat-slide-toggle-selected-pressed-track-color': hover,
    '--mat-slide-toggle-selected-handle-color': contrast,
    '--mat-slide-toggle-selected-hover-handle-color': contrast,
    '--mat-slide-toggle-selected-focus-handle-color': contrast,
    '--mat-slide-toggle-selected-pressed-handle-color': contrast,
    '--mat-slide-toggle-selected-icon-color': c,
    '--mat-slide-toggle-selected-hover-state-layer-color': c,
    '--mat-slide-toggle-selected-focus-state-layer-color': c,
    '--mat-slide-toggle-selected-pressed-state-layer-color': c,
    '--mat-option-selected-state-label-text-color': c,
    '--mat-datepicker-calendar-date-selected-state-background-color': c,
    '--mat-datepicker-calendar-date-selected-state-text-color': contrast,
    '--mat-datepicker-calendar-date-in-range-state-background-color': subtle,
    '--mat-datepicker-calendar-date-today-outline-color': c,
    '--mat-ripple-color': subtle,
  };
}

/**
 * Applies or clears local color CSS custom properties on an element (host or CDK overlay pane).
 * Safe to call during SSR (no-op if element/style is unavailable).
 */
export function applyColorVarsToElement(
  el: HTMLElement | null | undefined,
  rawColor: string | null | undefined,
): boolean {
  if (!el || !el.style) return false;
  const vars = buildComponentColorVars(rawColor);
  const keys = Object.keys(vars);
  if (keys.length === 0) {
    for (const prop of CO_MANAGED_COLOR_VARS) {
      el.style.removeProperty(prop);
    }
    el.removeAttribute('data-co-color');
    return false;
  }
  for (const [prop, value] of Object.entries(vars)) {
    el.style.setProperty(prop, value);
  }
  el.setAttribute('data-co-color', vars['--co-accent']!);
  return true;
}

/**
 * Propagates a component's explicit `color` onto CDK overlay panes matching `panelClass`
 * (e.g. `MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`, `MatDialog`).
 */
export function propagateColorToOverlay(
  doc: Document | null | undefined,
  panelClass: string,
  rawColor: string | null | undefined,
): void {
  if (!doc || !panelClass) return;
  const target = doc.querySelector<HTMLElement>(`.${panelClass}`);
  if (target) {
    applyColorVarsToElement(target, rawColor);
  }
}
