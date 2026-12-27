import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  buildComponentColorVars,
  computeContrastColor,
  isValidCssColor,
} from '@co-company/angular';
import { CoCommandTrigger } from '@co-company/angular/components/commands';
import { CoImage } from '@co-company/angular/components/image';
import { CoMediaCard } from '@co-company/angular/components/media-card';
import {
  CoAlert,
  CoBadge,
  CoButton,
  CoCard,
  CoColorPicker,
  CoProgressBar,
  CoSlider,
  CoTabs,
} from '@co-company/angular/components/ui';
import { CoCheckbox, CoInput, CoSelect, CoToggle } from '@co-company/angular/forms';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

@Component({
  standalone: true,
  imports: [
    CoButton,
    CoProgressBar,
    CoAlert,
    CoBadge,
    CoCard,
    CoTabs,
    CoSlider,
    CoColorPicker,
    CoImage,
    CoMediaCard,
    CoCommandTrigger,
    CoInput,
    CoSelect,
    CoToggle,
    CoCheckbox,
  ],
  template: `
    <co-button class="btn-custom" [color]="customColor()">Custom</co-button>
    <co-button class="btn-global" [color]="invalidOrEmpty()">Global</co-button>
    <co-progress-bar class="prog-override" variant="warning" [value]="60" [color]="customColor()" />
    <co-alert class="alert-error" variant="error" message="Critical failure" [color]="customColor()" />
    <co-badge class="badge-custom" text="Custom" [color]="customColor()" />
    <co-card class="card-custom" [color]="customColor()">Body</co-card>
    <co-tabs class="tabs-custom" [tabs]="[{ id: 'a', label: 'A' }]" [color]="customColor()" />
    <co-slider class="slider-custom" [value]="40" [color]="customColor()" />
    <co-color-picker class="picker-custom" [color]="customColor()" />
    <co-image class="img-custom" src="data:image/svg+xml,<svg/>" alt="Demo" [color]="customColor()" />
    <co-media-card class="mc-custom" title="Card" [color]="customColor()" />
    <co-command-trigger class="cmd-custom" [color]="customColor()" />
    <co-input class="input-custom" label="Name" [color]="customColor()" />
    <co-select class="select-custom" label="Role" [options]="[{ value: 'a', label: 'A' }]" [color]="customColor()" />
    <co-toggle class="toggle-custom" label="Active" [color]="customColor()" />
    <co-checkbox class="check-custom" label="Accept" [color]="customColor()" />
  `,
})
class ColorHostComponent {
  readonly customColor = signal<string | null>('#7C3AED');
  readonly invalidOrEmpty = signal<string | null>(null);
}

describe('@co-company/angular — Per-component [color] property & contrast derivation', () => {
  it('validates hex, rgb, hsl, and oklch colors and rejects invalid/unsafe values', () => {
    expect(isValidCssColor('#1652cc')).toBe(true);
    expect(isValidCssColor('#f0a')).toBe(true);
    expect(isValidCssColor('rgb(16, 185, 129)')).toBe(true);
    expect(isValidCssColor('rgba(16, 185, 129, 0.8)')).toBe(true);
    expect(isValidCssColor('hsl(220, 85%, 52%)')).toBe(true);
    expect(isValidCssColor('oklch(0.62 0.19 255)')).toBe(true);
    expect(isValidCssColor('oklch(75% 0.15 140 / 0.9)')).toBe(true);

    expect(isValidCssColor('')).toBe(false);
    expect(isValidCssColor('   ')).toBe(false);
    expect(isValidCssColor('not-a-color')).toBe(false);
    expect(isValidCssColor('#1652cc; background: red')).toBe(false);
    expect(isValidCssColor('url(javascript:alert(1))')).toBe(false);

    // Contrast derivation: light yellow -> dark text; deep violet -> light text
    expect(computeContrastColor('#fde047')).toBe('#1d1d1b');
    expect(computeContrastColor('#1652cc')).toBe('#f6f6f6');
    expect(computeContrastColor('oklch(0.85 0.12 95)')).toBe('#1d1d1b');
    expect(computeContrastColor('oklch(0.45 0.2 260)')).toBe('#f6f6f6');

    expect(buildComponentColorVars('invalid')).toEqual({});
    const vars = buildComponentColorVars('oklch(0.62 0.19 255)');
    expect(vars['--co-accent']).toBe('oklch(0.62 0.19 255)');
    expect(vars['--mat-sys-primary']).toBe('oklch(0.62 0.19 255)');
    expect(vars['--mat-slide-toggle-selected-handle-color']).toBe('#f6f6f6');
    expect(vars['--mat-slide-toggle-selected-hover-handle-color']).toBe('#f6f6f6');
    expect(vars['--mat-slide-toggle-selected-focus-handle-color']).toBe('#f6f6f6');
    expect(vars['--mat-slide-toggle-selected-pressed-handle-color']).toBe('#f6f6f6');
    expect(vars['--mat-slide-toggle-selected-icon-color']).toBe('oklch(0.62 0.19 255)');
    expect(vars['--co-status-error']).toBeUndefined();
  });

  it('applies isolated local color tokens across all component categories, ignores invalid colors, overrides semantic warning, and preserves error state', () => {
    const fixture = TestBed.createComponent(ColorHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const selectors = [
      '.btn-custom',
      '.prog-override',
      '.badge-custom',
      '.card-custom',
      '.tabs-custom',
      '.slider-custom',
      '.picker-custom',
      '.img-custom',
      '.mc-custom',
      '.cmd-custom',
      '.input-custom',
      '.select-custom',
      '.toggle-custom',
      '.check-custom',
    ];

    for (const sel of selectors) {
      const host = el.querySelector(sel) as HTMLElement;
      expect(host.style.getPropertyValue('--co-accent')).toBe('#7C3AED');
      expect(host.style.getPropertyValue('--mat-sys-primary')).toBe('#7C3AED');
      expect(host.getAttribute('data-co-color')).toBe('#7C3AED');
    }

    // Semantic variant override: CoProgressBar warning uses explicit color
    const progInner = el.querySelector('.prog-override .co-progress') as HTMLElement;
    expect(progInner.style.getPropertyValue('--co-progress-fill')).toBe('#7C3AED');

    // Error state preserves error color (CoAlert error ignores custom color override)
    const errAlert = el.querySelector('.alert-error .co-alert') as HTMLElement;
    expect(errAlert.style.getPropertyValue('--co-alert-accent')).toBe('');

    // Unset or invalid color leaves --co-accent unset so global accent applies
    const globalBtn = el.querySelector('.btn-global') as HTMLElement;
    expect(globalBtn.style.getPropertyValue('--co-accent')).toBe('');

    fixture.componentInstance.invalidOrEmpty.set('definitely-not-a-color');
    fixture.detectChanges();
    expect(globalBtn.style.getPropertyValue('--co-accent')).toBe('');

    // Dynamic update to rgb/hsl/oklch
    fixture.componentInstance.customColor.set('hsl(160, 75%, 38%)');
    fixture.detectChanges();
    expect((el.querySelector('.input-custom') as HTMLElement).style.getPropertyValue('--mat-sys-primary')).toBe(
      'hsl(160, 75%, 38%)',
    );

    // Clearing color restores global accent inheritance
    fixture.componentInstance.customColor.set(null);
    fixture.detectChanges();
    expect((el.querySelector('.input-custom') as HTMLElement).style.getPropertyValue('--co-accent')).toBe('');
    expect((el.querySelector('.input-custom') as HTMLElement).hasAttribute('data-co-color')).toBe(false);

    fixture.destroy();
  });
});
