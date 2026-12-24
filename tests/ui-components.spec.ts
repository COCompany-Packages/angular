import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CoAccordion,
  CoAlert,
  CoAvatar,
  CoAvatarGroup,
  CoChipFilter,
  CoColorPicker,
  CoCommandPalette,
  CoCopyButton,
  CoDrawer,
  CoProgressBar,
  CoSearchInput,
  CoSkeleton,
  CoStepper,
  CoTabs,
} from '@co-company/angular/components/ui';
import { CoAutocomplete, CoRadioGroup, CoTextarea } from '@co-company/angular/forms';
import { CoClipboardService } from '@co-company/angular/services';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.useRealTimers();
});

describe('@co-company/angular/components/ui — Extended Enterprise UI Suite', () => {
  it('renders CoAlert in simple and detailed modes with collapsible details, actions, and dismiss', () => {
    const fix = TestBed.createComponent(CoAlert);
    const actionSpy = vi.fn();
    const closedSpy = vi.fn();
    fix.componentInstance.actionClick.subscribe(actionSpy);
    fix.componentInstance.closed.subscribe(closedSpy);

    fix.componentRef.setInput('variant', 'info');
    fix.componentRef.setInput('mode', 'detailed');
    fix.componentRef.setInput('title', 'Close deals faster with eSignatures');
    fix.componentRef.setInput('message', 'Send and collect signatures directly from PDFs.');
    fix.componentRef.setInput('details', 'Includes audit trail and encrypted archives.');
    fix.componentRef.setInput('actionLabel', 'Try now');
    fix.componentRef.setInput('dismissible', true);
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('.co-alert-title')?.textContent).toContain('eSignatures');
    expect(fix.nativeElement.querySelector('.co-alert-details')).toBeNull();

    // Toggle collapsible details
    (fix.nativeElement.querySelector('.co-alert-details-toggle') as HTMLButtonElement).click();
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-alert-details')?.textContent).toContain('audit trail');

    // Action button
    (fix.nativeElement.querySelector('.co-alert-btn--primary') as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledOnce();

    // Dismiss button hides alert
    (fix.nativeElement.querySelector('.co-alert-close') as HTMLButtonElement).click();
    fix.detectChanges();
    expect(closedSpy).toHaveBeenCalledOnce();
    expect(fix.nativeElement.querySelector('.co-alert')).toBeNull();

    // Simple mode omits title block & custom color applies CSS vars
    fix.componentInstance.dismissed.set(false);
    fix.componentRef.setInput('mode', 'simple');
    fix.componentRef.setInput('variant', 'accent');
    fix.componentRef.setInput('color', '#7C3AED');
    fix.detectChanges();
    const alertEl = fix.nativeElement.querySelector('.co-alert') as HTMLElement;
    expect(fix.nativeElement.querySelector('.co-alert--simple')).not.toBeNull();
    expect(fix.nativeElement.querySelector('.co-alert--accent')).not.toBeNull();
    expect(alertEl.style.getPropertyValue('--co-alert-accent')).toBe('#7C3AED');
    expect(fix.nativeElement.querySelector('.co-alert-title')).toBeNull();
    fix.destroy();
  });

  it('renders CoAvatar with initials fallback and CoAvatarGroup overflow counter', () => {
    const avFix = TestBed.createComponent(CoAvatar);
    avFix.componentRef.setInput('name', 'Daniel Campaz');
    avFix.componentRef.setInput('presence', 'online');
    avFix.detectChanges();

    expect(avFix.nativeElement.querySelector('.co-avatar-initials')?.textContent?.trim()).toBe('DC');
    expect(avFix.nativeElement.querySelector('.co-avatar-presence--online')).not.toBeNull();
    avFix.destroy();

    const grpFix = TestBed.createComponent(CoAvatarGroup);
    grpFix.componentRef.setInput('max', 2);
    grpFix.componentRef.setInput('items', [
      { name: 'Ana Perez' },
      { name: 'Carlos Gomez' },
      { name: 'Laura Torres' },
      { name: 'Mateo Rios' },
    ]);
    grpFix.detectChanges();

    expect(grpFix.nativeElement.querySelectorAll('co-avatar').length).toBe(2);
    expect(grpFix.nativeElement.querySelector('.co-avatar-overflow')?.textContent?.trim()).toBe('+2');
    grpFix.destroy();
  });

  it('renders CoSkeleton variants and CoDrawer open/close lifecycle', async () => {
    vi.useFakeTimers();
    const skFix = TestBed.createComponent(CoSkeleton);
    skFix.componentRef.setInput('variant', 'text');
    skFix.componentRef.setInput('lines', 4);
    skFix.detectChanges();
    expect(skFix.nativeElement.querySelectorAll('.co-sk-line').length).toBe(4);
    skFix.destroy();

    const drFix = TestBed.createComponent(CoDrawer);
    drFix.componentRef.setInput('title', 'Record Details');
    drFix.componentInstance.open.set(true);
    drFix.detectChanges();
    expect(drFix.nativeElement.querySelector('.co-drawer-panel')).not.toBeNull();

    (drFix.nativeElement.querySelector('.co-drawer-close') as HTMLButtonElement).click();
    drFix.detectChanges();
    expect(drFix.componentInstance.open()).toBe(false);
    expect(drFix.nativeElement.querySelector('.co-drawer-panel--closing')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(260);
    drFix.detectChanges();
    expect(drFix.nativeElement.querySelector('.co-drawer-panel')).toBeNull();
    drFix.destroy();
  });

  it('debounces CoSearchInput and copies via CoCopyButton', async () => {
    vi.useFakeTimers();
    const sFix = TestBed.createComponent(CoSearchInput);
    const searchSpy = vi.fn();
    sFix.componentInstance.searchChange.subscribe(searchSpy);
    sFix.componentRef.setInput('debounceMs', 100);
    sFix.detectChanges();

    const input = sFix.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'stream';
    input.dispatchEvent(new Event('input'));
    expect(searchSpy).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(120);
    expect(searchSpy).toHaveBeenCalledWith('stream');
    sFix.destroy();

    TestBed.resetTestingModule();
    const copySpy = vi.fn().mockResolvedValue(true);
    TestBed.overrideProvider(CoClipboardService, { useValue: { copy: copySpy } });
    const cFix = TestBed.createComponent(CoCopyButton);
    cFix.componentRef.setInput('value', 'co_live_key_123');
    cFix.componentRef.setInput('variant', 'field');
    cFix.detectChanges();

    await cFix.componentInstance.copy();
    cFix.detectChanges();
    expect(copySpy).toHaveBeenCalledWith('co_live_key_123', undefined);
    expect(cFix.nativeElement.textContent).toContain('Copied');
    cFix.destroy();
  });

  it('handles CoChipFilter, CoTabs keyboard nav, CoAccordion, CoStepper, and CoCommandPalette', () => {
    // CoChipFilter
    const chipFix = TestBed.createComponent(CoChipFilter);
    chipFix.componentRef.setInput('options', [
      { value: 'vod', label: 'VOD' },
      { value: 'live', label: 'LIVE' },
    ]);
    chipFix.detectChanges();
    const chips = chipFix.nativeElement.querySelectorAll('.co-chip') as NodeListOf<HTMLButtonElement>;
    chips[0]!.click();
    chips[1]!.click();
    chipFix.detectChanges();
    expect(chipFix.componentInstance.selected()).toEqual(['vod', 'live']);
    chipFix.componentInstance.clear();
    expect(chipFix.componentInstance.selected()).toEqual([]);
    chipFix.destroy();

    // CoTabs
    const tabFix = TestBed.createComponent(CoTabs);
    tabFix.componentRef.setInput('tabs', [
      { id: 'overview', label: 'Overview', content: 'Summary text' },
      { id: 'metrics', label: 'Metrics', content: 'Metrics text' },
    ]);
    tabFix.detectChanges();
    expect(tabFix.componentInstance.activeTabId()).toBe('overview');
    const tablist = tabFix.nativeElement.querySelector('[role="tablist"]') as HTMLElement;
    tablist.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    tabFix.detectChanges();
    expect(tabFix.componentInstance.activeTabId()).toBe('metrics');
    tabFix.destroy();

    // CoAccordion
    const accFix = TestBed.createComponent(CoAccordion);
    accFix.componentRef.setInput('items', [
      { id: 'a1', title: 'Security', content: 'OIDC enabled' },
      { id: 'a2', title: 'Billing', content: 'Monthly invoices' },
    ]);
    accFix.detectChanges();
    const triggers = accFix.nativeElement.querySelectorAll('.co-acc-trigger') as NodeListOf<HTMLButtonElement>;
    triggers[0]!.click();
    accFix.detectChanges();
    expect(accFix.componentInstance.expandedIds()).toEqual(['a1']);
    triggers[1]!.click();
    accFix.detectChanges();
    expect(accFix.componentInstance.expandedIds()).toEqual(['a2']);
    accFix.destroy();

    // CoStepper
    const stepFix = TestBed.createComponent(CoStepper);
    const finishSpy = vi.fn();
    stepFix.componentInstance.finished.subscribe(finishSpy);
    stepFix.componentRef.setInput('steps', [
      { id: 's1', label: 'Account', description: 'Configure profile' },
      { id: 's2', label: 'Confirm', description: 'Review settings' },
    ]);
    stepFix.detectChanges();
    stepFix.componentInstance.next();
    stepFix.detectChanges();
    expect(stepFix.componentInstance.activeStepIndex()).toBe(1);
    stepFix.componentInstance.finish();
    expect(finishSpy).toHaveBeenCalledOnce();
    stepFix.destroy();

    // CoCommandPalette
    const cmdFix = TestBed.createComponent(CoCommandPalette);
    const selectSpy = vi.fn();
    cmdFix.componentInstance.commandSelect.subscribe(selectSpy);
    cmdFix.componentRef.setInput('commands', [
      { id: 'theme', label: 'Toggle theme', group: 'UI' },
      { id: 'docs', label: 'Open API docs', group: 'Help' },
    ]);
    cmdFix.componentInstance.open.set(true);
    cmdFix.detectChanges();
    const input = cmdFix.nativeElement.querySelector('.co-cmd-input') as HTMLInputElement;
    input.value = 'docs';
    input.dispatchEvent(new Event('input'));
    cmdFix.detectChanges();
    expect(cmdFix.nativeElement.querySelectorAll('.co-cmd-item').length).toBe(1);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(selectSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'docs' }));
    expect(cmdFix.componentInstance.open()).toBe(false);
    cmdFix.destroy();
  });

  it('supports CoTextarea counter and CoRadioGroup card selection', () => {
    const taCtrl = new FormControl('Hello C. O. Company', [Validators.required]);
    const taFix = TestBed.createComponent(CoTextarea);
    taFix.componentRef.setInput('name', 'Notes');
    taFix.componentRef.setInput('control', taCtrl);
    taFix.componentRef.setInput('maxLength', 120);
    taFix.detectChanges();
    expect(taFix.nativeElement.textContent).toContain('19 / 120');
    taFix.destroy();

    const radioCtrl = new FormControl<string | null>('pro');
    const rFix = TestBed.createComponent(CoRadioGroup);
    rFix.componentRef.setInput('name', 'Plan');
    rFix.componentRef.setInput('variant', 'cards');
    rFix.componentRef.setInput('control', radioCtrl);
    rFix.componentRef.setInput('options', [
      { value: 'starter', label: 'Starter', description: 'Up to 5 seats' },
      { value: 'pro', label: 'Pro', description: 'Unlimited seats' },
    ]);
    rFix.detectChanges();
    const cards = rFix.nativeElement.querySelectorAll('.co-radio-card') as NodeListOf<HTMLButtonElement>;
    cards[0]!.click();
    rFix.detectChanges();
    expect(radioCtrl.value).toBe('starter');
    rFix.destroy();
  });

  it('supports CoColorPicker popover, presets, HEX input, hue slider, and FormControl sync', async () => {
    vi.useFakeTimers();
    const ctrl = new FormControl<string | null>('#1652cc');
    const fix = TestBed.createComponent(CoColorPicker);
    const spy = vi.fn();
    fix.componentInstance.value.subscribe(spy);
    fix.componentRef.setInput('label', 'Live Color');
    fix.componentRef.setInput('control', ctrl);
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('.co-color-pill-hex')?.textContent?.trim()).toBe(
      '#1652CC',
    );
    expect(fix.nativeElement.querySelector('.co-color-popover')).toBeNull();

    // Open popover
    (fix.nativeElement.querySelector('.co-color-pill') as HTMLButtonElement).click();
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-color-popover')).not.toBeNull();

    // Pick a preset swatch
    const presetBtns = fix.nativeElement.querySelectorAll(
      '.co-color-preset',
    ) as NodeListOf<HTMLButtonElement>;
    presetBtns[4]!.click(); // #22C55E
    fix.detectChanges();
    expect(fix.componentInstance.value()).toBe('#22C55E');
    expect(ctrl.value).toBe('#22C55E');
    expect(spy).toHaveBeenCalledWith('#22C55E');

    // Type a custom 3-digit shorthand HEX
    const hexInput = fix.nativeElement.querySelector('.co-color-hex-input') as HTMLInputElement;
    hexInput.value = '#0fa';
    hexInput.dispatchEvent(new Event('input'));
    fix.detectChanges();
    expect(fix.componentInstance.value()).toBe('#00FFAA');

    // Close popover smoothly
    fix.componentInstance.close();
    fix.detectChanges();
    await vi.advanceTimersByTimeAsync(200);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-color-popover')).toBeNull();
    fix.destroy();

    // Verify native Angular Reactive Forms (formControlName via ControlValueAccessor)
    TestBed.resetTestingModule();
    @Component({
      standalone: true,
      imports: [ReactiveFormsModule, CoColorPicker],
      template: `
        <form [formGroup]="form">
          <co-color-picker variant="field" name="Brand Color" formControlName="color" />
        </form>
      `,
    })
    class ColorFormHost {
      readonly form = new FormGroup({
        color: new FormControl('#1652CC', [Validators.required]),
      });
    }

    const hostFix = TestBed.createComponent(ColorFormHost);
    hostFix.detectChanges();
    const inlineHex = hostFix.nativeElement.querySelector(
      '.co-color-inline-hex',
    ) as HTMLInputElement;
    expect(inlineHex.value).toBe('#1652CC');

    inlineHex.value = '#7c3aed';
    inlineHex.dispatchEvent(new Event('input'));
    hostFix.detectChanges();
    expect(hostFix.componentInstance.form.controls.color.value).toBe('#7C3AED');

    // Programmatic FormControl.setValue updates picker via writeValue
    hostFix.componentInstance.form.controls.color.setValue('#0891b2');
    hostFix.detectChanges();
    expect(inlineHex.value).toBe('#0891B2');

    // Disabling FormControl disables picker via setDisabledState
    hostFix.componentInstance.form.controls.color.disable();
    hostFix.detectChanges();
    expect(inlineHex.disabled).toBe(true);
    hostFix.destroy();
  });

  it('supports CoAutocomplete filtering, selection, clear, and Reactive Forms binding', () => {
    @Component({
      standalone: true,
      imports: [ReactiveFormsModule, CoAutocomplete],
      template: `
        <form [formGroup]="form">
          <co-autocomplete
            name="Region"
            formControlName="region"
            [options]="regions"
            [clearable]="true"
          />
        </form>
      `,
    })
    class AutocompleteHost {
      readonly regions = [
        { value: 'us-east', label: 'US East', description: 'Virginia' },
        { value: 'sa-east', label: 'SA East', description: 'Sao Paulo' },
        { value: 'eu-west', label: 'EU West', description: 'Ireland' },
      ];
      readonly form = new FormGroup({
        region: new FormControl<string | null>('sa-east'),
      });
    }

    const fix = TestBed.createComponent(AutocompleteHost);
    fix.detectChanges();
    const input = fix.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('SA East');

    // Clear button resets FormControl value to null
    const clearBtn = fix.nativeElement.querySelector('.co-ac-clear') as HTMLButtonElement;
    clearBtn.click();
    fix.detectChanges();
    expect(fix.componentInstance.form.controls.region.value).toBeNull();
    expect(input.value).toBe('');

    // Typing exact label and blurring selects matching option
    input.value = 'US East';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fix.detectChanges();
    expect(fix.componentInstance.form.controls.region.value).toBe('us-east');
    fix.destroy();
  });

  it('renders CoProgressBar in determinate, buffer, and indeterminate modes with ARIA attributes', () => {
    const fix = TestBed.createComponent(CoProgressBar);
    fix.componentRef.setInput('label', 'Upload progress');
    fix.componentRef.setInput('value', 68);
    fix.componentRef.setInput('showValue', true);
    fix.componentRef.setInput('variant', 'success');
    fix.detectChanges();

    const track = fix.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
    expect(track.getAttribute('aria-valuenow')).toBe('68');
    expect(track.getAttribute('aria-valuemax')).toBe('100');
    expect(fix.nativeElement.querySelector('.co-progress-value')?.textContent?.trim()).toBe('68%');
    expect((fix.nativeElement.querySelector('.co-progress-bar') as HTMLElement).style.width).toBe(
      '68%',
    );

    // Buffer mode
    fix.componentRef.setInput('mode', 'buffer');
    fix.componentRef.setInput('bufferValue', 85);
    fix.detectChanges();
    expect(
      (fix.nativeElement.querySelector('.co-progress-buffer') as HTMLElement).style.width,
    ).toBe('85%');

    // Indeterminate mode removes aria-valuenow and hides percentage text
    fix.componentRef.setInput('mode', 'indeterminate');
    fix.detectChanges();
    expect(track.getAttribute('aria-valuenow')).toBeNull();
    expect(fix.nativeElement.querySelector('.co-progress-bar--indeterminate')).not.toBeNull();
    fix.destroy();
  });
});
