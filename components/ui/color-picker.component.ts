import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CO_COLOR_PICKER_CONFIG } from '@co-company/angular';
import { CoColorDirective, CoFormControlBase } from '@co-company/angular/directives';
import { CoIcon } from './icon.component';
import { findFixedContainingBlock, getFixedContainingBlockBox } from './overlay-position.utils';

export type CoColorPickerVariant = 'pill' | 'field';
export type CoColorPickerSize = 'sm' | 'md' | 'lg';
export type CoColorPickerShape = 'default' | 'rounded' | 'pill';

interface HsvColor {
  readonly h: number; // 0..360
  readonly s: number; // 0..100
  readonly v: number; // 0..100
}

interface EyeDropperLike {
  open(): Promise<{ readonly sRGBHex: string }>;
}

const DEFAULT_COLOR_PRESETS: readonly string[] = [
  '#1652CC',
  '#5B93FF',
  '#0891B2',
  '#15803D',
  '#22C55E',
  '#D97706',
  '#F59E0B',
  '#E11D48',
  '#FB7185',
  '#7C3AED',
  '#1D1D1B',
  '#F6F6F6',
];

const POPOVER_EXIT_MS = 160;

function normalizeHex(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

function hexToHsv(hex: string): HsvColor {
  const norm = normalizeHex(hex) ?? '#1652CC';
  const r = Number.parseInt(norm.slice(1, 3), 16) / 255;
  const g = Number.parseInt(norm.slice(3, 5), 16) / 255;
  const b = Number.parseInt(norm.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

function hsvToHex(h: number, s: number, v: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const val = Math.min(100, Math.max(0, v)) / 100;

  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;

  let r: number;
  let g: number;
  let b: number;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toByte = (n: number): string =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();

  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

/**
 * Modern custom Color Picker (`co-color-picker`) with HSV saturation/brightness canvas,
 * interactive hue bar, live HEX input, curated preset swatches, optional EyeDropper API,
 * Reactive Forms support, smooth spring popover animation, and full CSS token parameterization.
 */
@Component({
  selector: 'co-color-picker',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.title]': 'null',
    '[class.co-color-host--field]': 'resolvedVariant() === "field"',
  },
  template: `
    <div
      #rootEl
      class="co-color-root"
      [class.co-color-root--field]="resolvedVariant() === 'field'"
      [class.co-color-root--open]="open()"
      [class.co-color-root--disabled]="isDisabled()"
      [class.co-color-root--invalid]="showError()"
    >
      @if (resolvedVariant() === 'field') {
        @if (displayLabel()) {
          <span class="co-color-field-label">
            {{ displayLabel() }}
            @if (required()) {
              <span aria-hidden="true">*</span>
            }
          </span>
        }
        <div #anchorEl class="co-color-field">
          <button
            type="button"
            class="co-color-swatch-btn"
            [disabled]="isDisabled()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-expanded]="open()"
            aria-haspopup="dialog"
            (click)="togglePopover()"
          >
            <span class="co-color-swatch" [style.background]="resolvedHex()"></span>
          </button>
          <input
            type="text"
            class="co-color-inline-hex"
            maxlength="7"
            spellcheck="false"
            [disabled]="isDisabled()"
            [required]="required()"
            [value]="hexDraft()"
            [attr.aria-label]="displayLabel() ? displayLabel() + ' HEX' : 'HEX color code'"
            (input)="onHexInput($event)"
            (blur)="commitHexDraft()"
            (keydown.enter)="commitHexDraft()"
          />
          <button
            type="button"
            class="co-color-caret-btn"
            [disabled]="isDisabled()"
            [attr.aria-label]="ariaLabel()"
            [attr.aria-expanded]="open()"
            (click)="togglePopover()"
          >
            <co-icon class="co-color-chevron" icon="expand_more" size="1.05rem" />
          </button>
        </div>
        @if (showError()) {
          <small class="co-color-error" role="alert">{{ errorMessage() }}</small>
        } @else if (hint()) {
          <small class="co-color-hint">{{ hint() }}</small>
        }
      } @else {
        <button
          #anchorEl
          type="button"
          class="co-color-pill"
          [class.co-color-pill--sm]="size() === 'sm'"
          [class.co-color-pill--md]="size() === 'md'"
          [class.co-color-pill--lg]="size() === 'lg'"
          [class.co-color-pill--rounded]="shape() === 'rounded'"
          [class.co-color-pill--pill]="shape() === 'pill'"
          [disabled]="isDisabled()"
          [attr.aria-label]="displayLabel() || ariaLabel()"
          [attr.aria-expanded]="open()"
          aria-haspopup="dialog"
          (click)="togglePopover()"
        >
          <span
            class="co-color-swatch"
            [class.co-color-swatch--circle]="shape() === 'pill'"
            [style.background]="resolvedHex()"
          ></span>
          @if (displayLabel()) {
            <span class="co-color-pill-label">{{ displayLabel() }}</span>
          }
          @if (resolvedShowHex()) {
            <span class="co-color-pill-hex">{{ resolvedHex() }}</span>
          }
          <co-icon class="co-color-chevron" icon="expand_more" size="1rem" />
        </button>
      }

      @if (rendered()) {
        <div
          #popoverEl
          class="co-color-popover"
          [class.co-color-popover--fixed]="useFixedPosition()"
          [class.co-color-popover--above]="openAbove()"
          [class.co-color-popover--closing]="closing()"
          [class.co-color-popover--align-right]="alignRight()"
          [style.top]="useFixedPosition() ? fixedStyle().top : null"
          [style.bottom]="useFixedPosition() ? fixedStyle().bottom : null"
          [style.left]="useFixedPosition() ? fixedStyle().left : null"
          [style.right]="useFixedPosition() ? fixedStyle().right : null"
          role="dialog"
          [attr.aria-label]="label() || ariaLabel()"
        >
          <!-- 2D Saturation / Brightness Picker -->
          <div
            #svPadEl
            class="co-color-sv"
            [style.background-color]="pureHueColor()"
            (pointerdown)="onSvPointerDown($event)"
          >
            <div class="co-color-sv-white" aria-hidden="true"></div>
            <div class="co-color-sv-black" aria-hidden="true"></div>
            <span
              class="co-color-sv-thumb"
              [style.left.%]="hsv().s"
              [style.top.%]="100 - hsv().v"
              [style.background]="resolvedHex()"
              aria-hidden="true"
            ></span>
          </div>

          <!-- Hue Rainbow Slider -->
          <div class="co-color-hue-row">
            <span class="co-color-preview-dot" [style.background]="resolvedHex()"></span>
            <div class="co-color-hue-shell">
              <div class="co-color-hue-track" aria-hidden="true">
                <span
                  class="co-color-hue-thumb"
                  [style.left.%]="(hsv().h / 360) * 100"
                  [style.background]="pureHueColor()"
                ></span>
              </div>
              <input
                type="range"
                class="co-color-hue-range"
                aria-label="Hue"
                min="0"
                max="360"
                step="1"
                [value]="hsv().h"
                (input)="onHueInput($event)"
              />
            </div>
            @if (canUseEyedropper()) {
              <button
                type="button"
                class="co-color-eyedropper"
                aria-label="Pick color from screen"
                (click)="openEyeDropper()"
              >
                <co-icon icon="colorize" size="1rem" />
              </button>
            }
          </div>

          <!-- HEX input -->
          <div class="co-color-hex-row">
            <span class="co-color-hex-tag">HEX</span>
            <input
              type="text"
              class="co-color-hex-input"
              maxlength="7"
              spellcheck="false"
              aria-label="HEX color value"
              [value]="hexDraft()"
              (input)="onHexInput($event)"
              (blur)="commitHexDraft()"
              (keydown.enter)="commitHexDraft()"
            />
          </div>

          <!-- Quick Presets -->
          @if (resolvedShowPresets() && resolvedPresets().length > 0) {
            <div class="co-color-presets" role="group" aria-label="Color presets">
              @for (swatch of resolvedPresets(); track swatch) {
                <button
                  type="button"
                  class="co-color-preset"
                  [class.co-color-preset--active]="isPresetActive(swatch)"
                  [style.background]="swatch"
                  [attr.aria-label]="'Select color ' + swatch"
                  [attr.aria-pressed]="isPresetActive(swatch)"
                  (click)="selectHex(swatch)"
                ></button>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
      }
      :host(.co-color-host--field) {
        display: block;
        width: 100%;
      }
      .co-color-root {
        position: relative;
        display: inline-flex;
        align-items: center;
        font-family: var(--co-color-picker-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-color-root--field {
        display: flex;
        flex-direction: column;
        align-items: stretch;
        width: 100%;
        gap: 0.35rem;
      }
      .co-color-root--disabled {
        opacity: 0.55;
        pointer-events: none;
      }

      /* Compact trigger aligned with CoButton sizes & radius tokens */
      .co-color-pill {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        height: 38px;
        padding: 0 0.72rem 0 0.62rem;
        border-radius: var(--co-radius-md, 6px);
        border: 1px solid var(--co-color-picker-border, var(--co-border-subtle, #deded9));
        background: var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.25;
        cursor: pointer;
        transition:
          border-color 160ms ease,
          background-color 160ms ease,
          color 160ms ease,
          box-shadow 160ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-color-pill--sm {
        height: 32px;
        padding: 0 0.58rem 0 0.52rem;
        font-size: 0.8rem;
        gap: 0.4rem;
      }
      .co-color-pill--lg {
        height: 44px;
        padding: 0 0.95rem 0 0.78rem;
        font-size: 0.95rem;
      }
      .co-color-pill--rounded {
        border-radius: var(--co-radius-lg, 12px);
      }
      .co-color-pill--pill {
        border-radius: var(--co-radius-pill, 9999px);
      }
      .co-color-pill:hover {
        border-color: var(--co-accent, #1652cc);
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-accent, #1652cc);
      }
      .co-color-pill:hover .co-color-chevron {
        color: var(--co-accent, #1652cc);
      }
      .co-color-pill:active {
        transform: scale(0.975);
      }
      .co-color-root--open .co-color-pill,
      .co-color-root--open .co-color-field {
        border-color: var(--co-accent, #1652cc);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--co-accent, #1652cc) 22%, transparent);
      }
      .co-color-root--invalid .co-color-field,
      .co-color-root--invalid .co-color-pill {
        border-color: var(--co-status-error, #c91d26);
      }
      .co-color-swatch {
        box-sizing: border-box;
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: var(--co-radius-sm, 4px);
        border: 1.5px solid color-mix(in srgb, var(--co-text-primary, #1d1d1b) 18%, transparent);
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2);
        flex-shrink: 0;
        transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-color-pill--sm .co-color-swatch {
        width: 14px;
        height: 14px;
      }
      .co-color-swatch--circle {
        border-radius: 50%;
      }
      .co-color-pill:hover .co-color-swatch {
        transform: scale(1.08);
      }
      .co-color-pill-label {
        display: inline-block;
        line-height: 1.25;
        white-space: nowrap;
      }
      .co-color-pill-hex {
        display: inline-block;
        line-height: 1.25;
        font-family: var(--co-font-mono, monospace);
        font-size: 0.74rem;
        color: var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46));
        letter-spacing: 0.02em;
      }
      .co-color-chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
        color: var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46));
        transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-color-root--open .co-color-chevron {
        transform: rotate(180deg);
      }

      /* Field trigger */
      .co-color-field-label {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
      }
      .co-color-field {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-height: 44px;
        padding: 0.4rem 0.65rem;
        border-radius: var(--co-form-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-form-border, var(--co-color-picker-border, var(--co-border-subtle, #deded9)));
        background: var(--co-form-bg, var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff)));
        transition: border-color 160ms ease, box-shadow 160ms ease;
      }
      .co-color-hint {
        font-size: 0.74rem;
        color: var(--co-form-muted, var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46)));
      }
      .co-color-error {
        font-size: 0.74rem;
        color: var(--co-status-error, #c91d26);
      }
      .co-color-swatch-btn,
      .co-color-caret-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.15rem;
        border: 0;
        background: transparent;
        cursor: pointer;
        border-radius: 999px;
      }
      .co-color-inline-hex {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-font-mono, monospace);
        font-size: 0.84rem;
        letter-spacing: 0.03em;
      }

      /* Animated Popover */
      .co-color-popover {
        position: absolute;
        top: calc(100% + 8px);
        left: 0;
        z-index: var(--co-z-popover, 1350);
        width: 248px;
        padding: 0.75rem;
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        border-radius: var(--co-color-picker-radius, var(--co-radius-lg, 10px));
        border: 1px solid var(--co-color-picker-border, var(--co-border-subtle, #deded9));
        background: var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
        box-shadow: var(--co-color-picker-shadow, var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28)));
        transform-origin: top left;
        animation: co-color-pop-in 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .co-color-popover--fixed {
        position: fixed;
        top: auto;
        right: auto;
        bottom: auto;
        left: auto;
        max-height: calc(100vh - 16px);
        overflow-y: auto;
      }
      .co-color-popover--align-right {
        left: auto;
        right: 0;
        transform-origin: top right;
      }
      .co-color-popover--above {
        top: auto;
        bottom: calc(100% + 8px);
        transform-origin: bottom left;
        animation-name: co-color-pop-in-above;
      }
      .co-color-popover--above.co-color-popover--align-right {
        transform-origin: bottom right;
      }
      .co-color-popover--closing {
        pointer-events: none;
        animation: co-color-pop-out 150ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }

      /* 2D Saturation / Value Canvas */
      .co-color-sv {
        position: relative;
        width: 100%;
        height: 132px;
        border-radius: var(--co-radius-sm, 6px);
        overflow: hidden;
        cursor: crosshair;
        touch-action: none;
        user-select: none;
      }
      .co-color-sv-white {
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, #ffffff 0%, rgba(255, 255, 255, 0) 100%);
      }
      .co-color-sv-black {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%);
      }
      .co-color-sv-thumb {
        position: absolute;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        border: 2px solid #ffffff;
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45), 0 2px 6px rgba(0, 0, 0, 0.35);
        transform: translate(-50%, -50%);
        pointer-events: none;
      }

      /* Hue Slider */
      .co-color-hue-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .co-color-preview-dot {
        width: 24px;
        height: 24px;
        border-radius: 999px;
        border: 1.5px solid color-mix(in srgb, var(--co-text-primary, #1d1d1b) 18%, transparent);
        flex-shrink: 0;
      }
      .co-color-hue-shell {
        position: relative;
        flex: 1;
        height: 18px;
        display: flex;
        align-items: center;
      }
      .co-color-hue-track {
        position: relative;
        width: 100%;
        height: 10px;
        border-radius: 999px;
        background: linear-gradient(
          90deg,
          #ff0000 0%,
          #ffff00 17%,
          #00ff00 33%,
          #00ffff 50%,
          #0000ff 67%,
          #ff00ff 83%,
          #ff0000 100%
        );
      }
      .co-color-hue-thumb {
        position: absolute;
        top: 50%;
        width: 14px;
        height: 14px;
        border-radius: 999px;
        border: 2px solid #ffffff;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
        transform: translate(-50%, -50%);
        pointer-events: none;
      }
      .co-color-hue-range {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
      .co-color-eyedropper {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-color-picker-border, var(--co-border-subtle, #deded9));
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 140ms ease, transform 140ms ease;
      }
      .co-color-eyedropper:hover {
        border-color: var(--co-accent, #1652cc);
      }
      .co-color-eyedropper:active {
        transform: scale(0.92);
      }

      /* HEX Input Row */
      .co-color-hex-row {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.3rem 0.55rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-color-picker-border, var(--co-border-subtle, #deded9));
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-color-hex-tag {
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        color: var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-color-hex-input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--co-color-picker-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-font-mono, monospace);
        font-size: 0.82rem;
        letter-spacing: 0.04em;
      }

      /* Preset Swatches */
      .co-color-presets {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 0.4rem;
      }
      .co-color-preset {
        width: 100%;
        aspect-ratio: 1 / 1;
        border-radius: 999px;
        border: 2px solid color-mix(in srgb, var(--co-text-primary, #1d1d1b) 16%, transparent);
        cursor: pointer;
        padding: 0;
        transition:
          transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 150ms ease,
          border-color 150ms ease;
      }
      .co-color-preset:hover {
        transform: scale(1.12);
      }
      .co-color-preset:active {
        transform: scale(0.94);
      }
      .co-color-preset--active {
        border-color: var(--co-accent, #1652cc);
        box-shadow: 0 0 0 2px var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff)),
          0 0 0 4px var(--co-accent, #1652cc);
      }

      @keyframes co-color-pop-in {
        from {
          opacity: 0;
          transform: translate3d(0, -6px, 0) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
      }
      @keyframes co-color-pop-in-above {
        from {
          opacity: 0;
          transform: translate3d(0, 6px, 0) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
      }
      @keyframes co-color-pop-out {
        from {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
        to {
          opacity: 0;
          transform: translate3d(0, -4px, 0) scale(0.97);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-color-popover,
        .co-color-pill,
        .co-color-swatch,
        .co-color-preset {
          animation: none !important;
          transition: none;
        }
      }
    `,
  ],
})
export class CoColorPicker extends CoFormControlBase<string> {
  private readonly colorPickerConfig = inject(CO_COLOR_PICKER_CONFIG, { optional: true });
  private readonly rootEl = viewChild<ElementRef<HTMLElement>>('rootEl');
  private readonly anchorEl = viewChild<ElementRef<HTMLElement>>('anchorEl');
  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');
  private readonly svPadEl = viewChild<ElementRef<HTMLElement>>('svPadEl');

  readonly variant = input<CoColorPickerVariant | undefined>(undefined);
  /** Trigger size for compact mode (`sm`: 32px, `md`: 38px, `lg`: 44px — matches `CoButton`). */
  readonly size = input<CoColorPickerSize>('md');
  /** Trigger corner shape (`default` follows `--co-radius-md`, `rounded`, or `pill`). */
  readonly shape = input<CoColorPickerShape>('default');
  readonly presets = input<readonly string[] | undefined>(undefined);
  readonly showHex = input<boolean | undefined>(undefined);
  readonly showPresets = input<boolean | undefined>(undefined);
  readonly showEyedropper = input<boolean | undefined>(undefined);
  readonly hint = input<string>('');
  readonly ariaLabel = input<string>('Select color');

  readonly resolvedVariant = computed<CoColorPickerVariant>(
    () => this.variant() ?? this.colorPickerConfig?.variant ?? 'pill',
  );
  readonly resolvedPresets = computed<readonly string[]>(
    () => this.presets() ?? this.colorPickerConfig?.presets ?? DEFAULT_COLOR_PRESETS,
  );
  readonly resolvedShowHex = computed<boolean>(
    () => this.showHex() ?? this.colorPickerConfig?.showHex ?? true,
  );
  readonly resolvedShowPresets = computed<boolean>(
    () => this.showPresets() ?? this.colorPickerConfig?.showPresets ?? true,
  );
  readonly resolvedShowEyedropper = computed<boolean>(
    () => this.showEyedropper() ?? this.colorPickerConfig?.showEyedropper ?? true,
  );

  protected readonly open = signal<boolean>(false);
  protected readonly rendered = signal<boolean>(false);
  protected readonly closing = signal<boolean>(false);
  protected readonly alignRight = signal<boolean>(false);
  protected readonly openAbove = signal<boolean>(false);
  protected readonly useFixedPosition = signal<boolean>(false);
  protected readonly fixedStyle = signal<{
    readonly top: string | null;
    readonly bottom: string | null;
    readonly left: string | null;
    readonly right: string | null;
  }>({ top: null, bottom: null, left: null, right: null });
  protected readonly hsv = signal<HsvColor>(hexToHsv('#1652CC'));
  protected readonly hexDraft = signal<string>('#1652CC');

  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private svCleanup: (() => void) | null = null;

  protected readonly resolvedHex = computed(
    () => normalizeHex(this.currentValue()) ?? hsvToHex(this.hsv().h, this.hsv().s, this.hsv().v),
  );

  protected readonly pureHueColor = computed(() => hsvToHex(this.hsv().h, 100, 100));

  protected readonly canUseEyedropper = computed(() => {
    if (!this.isBrowser || !this.resolvedShowEyedropper()) return false;
    return typeof (globalThis as { EyeDropper?: unknown }).EyeDropper === 'function';
  });

  constructor() {
    super();

    effect(() => {
      const norm = normalizeHex(this.currentValue());
      if (!norm) return;
      untracked(() => {
        this.hexDraft.set(norm);
        const currentFromHsv = hsvToHex(this.hsv().h, this.hsv().s, this.hsv().v);
        if (currentFromHsv !== norm) {
          this.hsv.set(hexToHsv(norm));
        }
      });
    });

    // Popover enter/exit animation lifecycle
    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        this.clearCloseTimer();
        if (isOpen) {
          this.closing.set(false);
          this.rendered.set(true);
          this.updateAlignment();
        } else if (this.rendered()) {
          if (!this.isBrowser || this.prefersReducedMotion()) {
            this.closing.set(false);
            this.rendered.set(false);
          } else {
            this.closing.set(true);
            this.closeTimer = setTimeout(() => {
              this.closeTimer = null;
              this.closing.set(false);
              this.rendered.set(false);
            }, POPOVER_EXIT_MS);
          }
        }
      });
    });

    if (this.isBrowser) {
      const onDocPointerDown = (ev: PointerEvent) => {
        if (!this.open()) return;
        const root = this.rootEl()?.nativeElement;
        if (root && !root.contains(ev.target as Node)) {
          this.open.set(false);
        }
      };
      const onDocKeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape' && this.open()) {
          ev.preventDefault();
          this.open.set(false);
        }
      };
      const onCaptureScroll = (ev: Event) => {
        if (!this.open()) return;
        const target = ev.target as Node | null;
        if (target && this.popoverEl()?.nativeElement.contains(target)) {
          return;
        }
        this.updateAlignment();
      };
      const onWinResize = () => {
        if (this.open()) {
          this.updateAlignment();
        }
      };
      const win = this.document.defaultView;
      this.document.addEventListener('pointerdown', onDocPointerDown);
      this.document.addEventListener('keydown', onDocKeydown);
      this.document.addEventListener('scroll', onCaptureScroll, true);
      win?.addEventListener('resize', onWinResize);
      this.destroyRef.onDestroy(() => {
        this.document.removeEventListener('pointerdown', onDocPointerDown);
        this.document.removeEventListener('keydown', onDocKeydown);
        this.document.removeEventListener('scroll', onCaptureScroll, true);
        win?.removeEventListener('resize', onWinResize);
      });
    }

    this.destroyRef.onDestroy(() => {
      this.clearCloseTimer();
      this.svCleanup?.();
    });
  }

  protected override getEmptyValue(): string {
    return '#1652CC';
  }

  protected override normalizeIncomingValue(raw: unknown): string {
    if (typeof raw === 'string') {
      const norm = normalizeHex(raw);
      return norm ?? raw;
    }
    return '#1652CC';
  }

  protected override onExternalValueSync(val: string): void {
    const norm = normalizeHex(val);
    if (!norm) return;
    this.hsv.set(hexToHsv(norm));
    this.hexDraft.set(norm);
  }

  togglePopover(): void {
    if (this.isDisabled() || this.isReadonly()) return;
    this.open.update((v) => !v);
    if (!this.open()) {
      this.markTouched();
    }
  }

  close(): void {
    if (this.open()) {
      this.open.set(false);
      this.markTouched();
    }
  }

  selectHex(hex: string): void {
    const norm = normalizeHex(hex);
    if (!norm) return;
    this.hsv.set(hexToHsv(norm));
    this.hexDraft.set(norm);
    this.emitColor(norm);
  }

  protected isPresetActive(swatch: string): boolean {
    return normalizeHex(swatch) === this.resolvedHex();
  }

  protected onHueInput(event: Event): void {
    const hue = Number((event.target as HTMLInputElement).value);
    const next: HsvColor = { ...this.hsv(), h: hue };
    this.hsv.set(next);
    const hex = hsvToHex(next.h, next.s, next.v);
    this.hexDraft.set(hex);
    this.emitColor(hex);
  }

  protected onHexInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.hexDraft.set(raw);
    const norm = normalizeHex(raw);
    if (norm) {
      this.hsv.set(hexToHsv(norm));
      this.emitColor(norm);
    }
  }

  protected commitHexDraft(): void {
    this.markTouched();
    const norm = normalizeHex(this.hexDraft());
    if (norm) {
      this.hexDraft.set(norm);
      this.hsv.set(hexToHsv(norm));
      this.emitColor(norm);
    } else {
      this.hexDraft.set(this.resolvedHex());
    }
  }

  protected onSvPointerDown(event: PointerEvent): void {
    if (!this.isBrowser) return;
    event.preventDefault();
    this.updateSvFromClient(event.clientX, event.clientY);

    const win = this.document.defaultView;
    if (!win) return;
    const onMove = (ev: PointerEvent) => this.updateSvFromClient(ev.clientX, ev.clientY);
    const onUp = () => {
      win.removeEventListener('pointermove', onMove);
      win.removeEventListener('pointerup', onUp);
      this.svCleanup = null;
    };
    win.addEventListener('pointermove', onMove);
    win.addEventListener('pointerup', onUp);
    this.svCleanup = onUp;
  }

  protected async openEyeDropper(): Promise<void> {
    if (!this.canUseEyedropper()) return;
    try {
      const Ctor = (globalThis as { EyeDropper?: new () => EyeDropperLike }).EyeDropper;
      if (!Ctor) return;
      const result = await new Ctor().open();
      if (result?.sRGBHex) {
        this.selectHex(result.sRGBHex);
      }
    } catch {
      // User cancelled EyeDropper selection
    }
  }

  private updateSvFromClient(clientX: number, clientY: number): void {
    const pad = this.svPadEl()?.nativeElement;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const s = Math.round(Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) * 100);
    const v = Math.round(Math.min(1, Math.max(0, 1 - (clientY - rect.top) / rect.height)) * 100);
    const next: HsvColor = { ...this.hsv(), s, v };
    this.hsv.set(next);
    const hex = hsvToHex(next.h, next.s, next.v);
    this.hexDraft.set(hex);
    this.emitColor(hex);
  }

  private emitColor(hex: string): void {
    this.commitUserValue(hex);
    this.markTouched();
  }

  private updateAlignment(): void {
    if (!this.isBrowser) {
      this.useFixedPosition.set(false);
      this.openAbove.set(false);
      return;
    }
    const anchor = this.anchorEl()?.nativeElement ?? this.rootEl()?.nativeElement;
    const win = this.document.defaultView;
    const vw = win?.innerWidth ?? 0;
    const vh = win?.innerHeight ?? 0;
    if (!anchor || vw <= 0 || vh <= 0) {
      this.useFixedPosition.set(false);
      this.openAbove.set(false);
      return;
    }
    const rect = anchor.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      this.useFixedPosition.set(false);
      this.openAbove.set(false);
      return;
    }

    const popoverWidth = this.popoverEl()?.nativeElement.offsetWidth || 248;
    const estimatedHeight =
      this.popoverEl()?.nativeElement.offsetHeight ||
      (this.resolvedShowPresets() && this.resolvedPresets().length > 0 ? 316 : 238);
    const gap = 8;
    const margin = 8;

    const spaceBelow = vh - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const placeAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const preferRight =
      rect.left + popoverWidth + margin > vw && rect.right - popoverWidth >= margin;

    this.openAbove.set(placeAbove);
    this.alignRight.set(preferRight);
    this.useFixedPosition.set(true);

    const root = this.rootEl()?.nativeElement ?? anchor;
    const cb = findFixedContainingBlock(root);
    if (cb) {
      const box = getFixedContainingBlockBox(cb);
      const vertical = placeAbove
        ? { top: null, bottom: `${box.bottom - rect.top + gap}px` }
        : { top: `${rect.bottom + gap - box.top}px`, bottom: null };
      const horizontal = preferRight
        ? { left: null, right: `${box.right - rect.right}px` }
        : { left: `${rect.left - box.left}px`, right: null };
      this.fixedStyle.set({ ...vertical, ...horizontal });
      return;
    }

    const vertical = placeAbove
      ? { top: null, bottom: `${Math.max(margin, vh - rect.top + gap)}px` }
      : { top: `${Math.max(margin, Math.min(vh - margin - 40, rect.bottom + gap))}px`, bottom: null };

    const horizontal = preferRight
      ? { left: null, right: `${Math.max(margin, vw - rect.right)}px` }
      : { left: `${Math.max(margin, Math.min(vw - popoverWidth - margin, rect.left))}px`, right: null };

    this.fixedStyle.set({ ...vertical, ...horizontal });
  }

  private clearCloseTimer(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
