import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';
import { CoDocumentViewer } from '@co-company/angular/components/modals';
import {
  CO_FILE_ACCEPT_PRESETS,
  CoAccordion,
  CoAlert,
  CoAppShell,
  CoAvatar,
  CoAvatarGroup,
  CoBadge,
  CoButton,
  CoButtonGroup,
  CoButtonToggle,
  CoCard,
  CoChipFilter,
  CoColorPicker,
  CoCommandPalette,
  CoCopyButton,
  CoDrawer,
  CoFileIcon,
  CoList,
  CoMenu,
  CoProgressBar,
  CoSearchInput,
  CoSkeleton,
  CoSlider,
  CoStepper,
  CoTabs,
  CoUploadFile,
  getUploadFileKey,
  resolveFileTypeInfo,
  type CoUploadFileState,
  type CoUploadSummary,
} from '@co-company/angular/components/ui';
import {
  CoAutocomplete,
  CoCheckboxGroup,
  CoRadioGroup,
  CoTextarea,
} from '@co-company/angular/forms';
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
    (fix.nativeElement.querySelector('.co-alert-btn--primary button') as HTMLButtonElement).click();
    expect(actionSpy).toHaveBeenCalledOnce();

    // Dismiss button hides alert
    (fix.nativeElement.querySelector('.co-alert-close button') as HTMLButtonElement).click();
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

  it('toggles CoAppShell collapse icon/state and supports configurable expandOnHover', async () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    const fix = TestBed.createComponent(CoAppShell);
    const collapseSpy = vi.fn();
    fix.componentInstance.collapsedChange.subscribe(collapseSpy);
    fix.componentRef.setInput('navItems', [
      { label: 'Overview', route: '/', icon: 'dashboard', badge: 3 },
    ]);
    fix.componentRef.setInput('expandOnHover', true);
    fix.componentRef.setInput('hoverDelayMs', 50);
    fix.detectChanges();

    const shell = fix.nativeElement.querySelector('.co-shell') as HTMLElement;
    const sidebar = fix.nativeElement.querySelector('.co-shell-sidebar') as HTMLElement;
    const btn = fix.nativeElement.querySelector('.co-shell-collapse-btn') as HTMLButtonElement;

    // Initially expanded: shows chevron_left
    expect(shell.classList.contains('co-shell--collapsed')).toBe(false);
    expect(btn.textContent).toContain('chevron_left');

    // Click collapses immediately and switches icon to chevron_right
    btn.click();
    fix.detectChanges();
    expect(collapseSpy).toHaveBeenCalledWith(true);
    expect(shell.classList.contains('co-shell--collapsed')).toBe(true);
    expect(shell.classList.contains('co-shell--slot-collapsed')).toBe(true);
    expect(btn.textContent).toContain('chevron_right');

    // Custom collapse / expand icons override defaults reactively
    fix.componentRef.setInput('expandIcon', 'menu');
    fix.componentRef.setInput('collapseIcon', 'menu_open');
    fix.detectChanges();
    expect(btn.textContent).toContain('menu');
    btn.click();
    fix.detectChanges();
    expect(btn.textContent).toContain('menu_open');
    btn.click();
    fix.detectChanges();
    expect(btn.textContent).toContain('menu');

    // Moving cursor away clears post-click hover suppression, then hovering expands smoothly
    sidebar.dispatchEvent(new MouseEvent('mouseleave'));
    sidebar.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(60);
    fix.detectChanges();

    expect(shell.classList.contains('co-shell--collapsed')).toBe(false);
    expect(shell.classList.contains('co-shell--hover-overlay')).toBe(true);
    expect(shell.classList.contains('co-shell--slot-collapsed')).toBe(true);

    // Leaving collapses back smoothly
    sidebar.dispatchEvent(new MouseEvent('mouseleave'));
    await vi.advanceTimersByTimeAsync(100);
    fix.detectChanges();

    expect(shell.classList.contains('co-shell--collapsed')).toBe(true);
    expect(shell.classList.contains('co-shell--hover-overlay')).toBe(false);

    // Push mode expands both sidebar and reserved slot on hover
    fix.componentRef.setInput('hoverExpandMode', 'push');
    sidebar.dispatchEvent(new MouseEvent('mouseenter'));
    await vi.advanceTimersByTimeAsync(60);
    fix.detectChanges();
    expect(shell.classList.contains('co-shell--slot-collapsed')).toBe(false);
    expect(shell.classList.contains('co-shell--hover-overlay')).toBe(false);

    // Footer remains visible by default when collapsed, unless hideFooterWhenCollapsed is true
    expect(shell.classList.contains('co-shell--hide-footer-collapsed')).toBe(false);
    fix.componentRef.setInput('hideFooterWhenCollapsed', true);
    fix.detectChanges();
    expect(shell.classList.contains('co-shell--hide-footer-collapsed')).toBe(true);

    // Topbar is shown and sticky by default; both are configurable
    const body = fix.nativeElement.querySelector('.co-shell-body') as HTMLElement;
    expect(fix.nativeElement.querySelector('.co-shell-topbar')).not.toBeNull();
    expect(body.classList.contains('co-shell-body--scroll')).toBe(false);

    fix.componentRef.setInput('stickyTopbar', false);
    fix.detectChanges();
    expect(body.classList.contains('co-shell-body--scroll')).toBe(true);

    fix.componentRef.setInput('showTopbar', false);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-shell-topbar')).toBeNull();
    expect(body.classList.contains('co-shell-body--scroll')).toBe(false);

    fix.destroy();
  });

  it('opens CoMenu, executes action, closes smoothly, and supports danger/disabled items', async () => {
    vi.useFakeTimers();
    const actionSpy = vi.fn();
    const selectSpy = vi.fn();
    const fix = TestBed.createComponent(CoMenu);
    fix.componentInstance.itemSelect.subscribe(selectSpy);
    fix.componentRef.setInput('items', [
      { id: 'view', label: 'Ver perfil', icon: 'badge', action: actionSpy },
      { id: 'off', label: 'Desactivar', icon: 'pause_circle', danger: true, dividerBefore: true },
      { id: 'locked', label: 'Bloqueado', disabled: true },
    ]);
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('.co-menu-panel')).toBeNull();

    // Open menu
    (fix.nativeElement.querySelector('.co-menu-trigger') as HTMLButtonElement).click();
    fix.detectChanges();
    const items = fix.nativeElement.querySelectorAll('.co-menu-item') as NodeListOf<HTMLButtonElement>;
    expect(items.length).toBe(3);
    expect(items[1]!.classList.contains('co-menu-item--danger')).toBe(true);
    expect(items[2]!.disabled).toBe(true);

    // Clicking first item runs action and closes
    items[0]!.click();
    fix.detectChanges();
    expect(actionSpy).toHaveBeenCalledOnce();
    expect(selectSpy).toHaveBeenCalledWith(expect.objectContaining({ id: 'view' }));
    await vi.advanceTimersByTimeAsync(150);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-menu-panel')).toBeNull();

    // Menu inside a transformed containing block (e.g. video controls bar) anchors relative to the container
    const wrapper = document.createElement('div');
    wrapper.style.transform = 'translateY(0px)';
    wrapper.getBoundingClientRect = () =>
      ({ top: 100, left: 200, right: 900, bottom: 500, width: 700, height: 400 } as DOMRect);
    const hostEl = fix.nativeElement as HTMLElement;
    const origParent = hostEl.parentElement;
    wrapper.appendChild(hostEl);
    document.body.appendChild(wrapper);
    hostEl.getBoundingClientRect = () =>
      ({ top: 450, left: 820, right: 854, bottom: 484, width: 34, height: 34 } as DOMRect);
    fix.componentRef.setInput('position', 'above');
    fix.componentRef.setInput('align', 'end');
    fix.componentInstance.open();
    fix.detectChanges();
    const panel = hostEl.querySelector('.co-menu-panel') as HTMLElement;
    expect(panel.style.right).toBe('46px');
    expect(panel.style.bottom).toBe('56px');
    if (origParent) origParent.appendChild(hostEl);
    wrapper.remove();
    fix.destroy();
  });

  it('enables scrolling with viewport-bounded max-height on flat CoMenu and keeps submenu menus unclipped', () => {
    const fix = TestBed.createComponent(CoMenu);
    fix.componentRef.setInput('items', [
      { id: '1', label: 'Item 1' },
      { id: '2', label: 'Item 2' },
      { id: '3', label: 'Item 3' },
      { id: '4', label: 'Item 4' },
      { id: '5', label: 'Item 5' },
      { id: '6', label: 'Item 6' },
      { id: '7', label: 'Item 7' },
    ]);
    const hostEl = fix.nativeElement as HTMLElement;
    hostEl.getBoundingClientRect = () =>
      ({ top: 48, left: 200, right: 360, bottom: 82, width: 160, height: 34 } as DOMRect);
    fix.componentInstance.open();
    fix.detectChanges();
    const panel = hostEl.querySelector('.co-menu-panel') as HTMLElement;
    expect(panel.classList.contains('co-menu-panel--scrollable')).toBe(true);
    expect(panel.style.maxHeight).not.toBe('');

    fix.componentRef.setInput('items', [
      { id: 'parent', label: 'Parent', children: [{ id: 'child', label: 'Child' }] },
    ]);
    fix.detectChanges();
    expect(panel.classList.contains('co-menu-panel--scrollable')).toBe(false);
    expect(panel.style.maxHeight).toBe('');
    fix.destroy();
  });

  it('renders CoButton variants/loading, CoButtonToggle (group & standalone), and CoButtonGroup', () => {
    const clickSpy = vi.fn();
    const btnFix = TestBed.createComponent(CoButton);
    btnFix.componentInstance.clicked.subscribe(clickSpy);
    btnFix.componentRef.setInput('variant', 'outline');
    btnFix.componentRef.setInput('icon', 'bolt');
    btnFix.detectChanges();
    (btnFix.nativeElement.querySelector('.co-btn') as HTMLButtonElement).click();
    expect(clickSpy).toHaveBeenCalledOnce();

    btnFix.componentRef.setInput('loading', true);
    btnFix.detectChanges();
    expect(btnFix.nativeElement.querySelector('.co-btn-spinner')).not.toBeNull();
    expect((btnFix.nativeElement.querySelector('.co-btn') as HTMLButtonElement).disabled).toBe(true);
    btnFix.destroy();

    // CoButtonToggle group (single + multiple)
    const btFix = TestBed.createComponent(CoButtonToggle);
    btFix.componentRef.setInput('options', [
      { value: 'list', label: 'Lista', icon: 'view_list' },
      { value: 'grid', label: 'Cuadrícula', icon: 'grid_view' },
    ]);
    btFix.componentInstance.value.set('list');
    btFix.detectChanges();
    const opts = btFix.nativeElement.querySelectorAll('.co-bt-item') as NodeListOf<HTMLButtonElement>;
    opts[1]!.click();
    btFix.detectChanges();
    expect(btFix.componentInstance.value()).toBe('grid');
    btFix.destroy();

    // CoButtonToggle standalone pressed
    const singleFix = TestBed.createComponent(CoButtonToggle);
    singleFix.componentRef.setInput('label', 'Fijar');
    singleFix.componentRef.setInput('icon', 'push_pin');
    singleFix.detectChanges();
    (singleFix.nativeElement.querySelector('.co-bt-single') as HTMLButtonElement).click();
    singleFix.detectChanges();
    expect(singleFix.componentInstance.pressed()).toBe(true);
    singleFix.destroy();

    // CoButtonGroup host
    @Component({
      standalone: true,
      imports: [CoButtonGroup, CoButton],
      template: `
        <co-button-group [attached]="true" ariaLabel="Acciones">
          <co-button variant="outline">Uno</co-button>
          <co-button variant="outline">Dos</co-button>
        </co-button-group>
      `,
    })
    class GroupHost {}
    const grpFix = TestBed.createComponent(GroupHost);
    grpFix.detectChanges();
    expect(grpFix.nativeElement.querySelectorAll('co-button').length).toBe(2);
    expect(grpFix.nativeElement.querySelector('.co-btn-group--attached')).not.toBeNull();
    grpFix.destroy();
  });

  it('supports CoCheckboxGroup standard/cards, selectAll indeterminate, maxSelected, and Reactive Forms', () => {
    const ctrl = new FormControl<readonly string[] | null>(['logs']);
    const fix = TestBed.createComponent(CoCheckboxGroup<string>);
    fix.componentRef.setInput('name', 'Permisos');
    fix.componentRef.setInput('control', ctrl);
    fix.componentRef.setInput('showSelectAll', true);
    fix.componentRef.setInput('options', [
      { value: 'logs', label: 'Ver bitácora' },
      { value: 'billing', label: 'Facturación' },
      { value: 'admin', label: 'Administración' },
    ]);
    fix.detectChanges();

    const selectAllBtn = fix.nativeElement.querySelector('.co-cbg-select-all') as HTMLButtonElement;
    expect(selectAllBtn.getAttribute('aria-checked')).toBe('mixed');

    // Select all
    selectAllBtn.click();
    fix.detectChanges();
    expect(ctrl.value).toEqual(['logs', 'billing', 'admin']);
    expect(selectAllBtn.getAttribute('aria-checked')).toBe('true');

    // Unselect all
    selectAllBtn.click();
    fix.detectChanges();
    expect(ctrl.value).toEqual([]);

    // maxSelected disables remaining unchecked options
    fix.componentRef.setInput('maxSelected', 1);
    fix.detectChanges();
    const items = fix.nativeElement.querySelectorAll('.co-cbg-item') as NodeListOf<HTMLButtonElement>;
    items[0]!.click();
    fix.detectChanges();
    expect(ctrl.value).toEqual(['logs']);
    expect(items[1]!.disabled).toBe(true);
    fix.destroy();
  });

  it('renders CoList with semantic <ul> (dot default & icon) and <ol> (number, letter, roman)', () => {
    const clickSpy = vi.fn();
    const fix = TestBed.createComponent(CoList);
    fix.componentInstance.itemClick.subscribe(clickSpy);
    fix.componentRef.setInput('items', [
      { label: 'Primer elemento', description: 'Detalle 1' },
      { label: 'Segundo elemento', badge: 'Nuevo', badgeVariant: 'info' },
      { label: 'Tercer elemento' },
    ]);
    fix.detectChanges();

    // Default: <ul> with dot markers
    expect(fix.nativeElement.querySelector('ul.co-list')).not.toBeNull();
    expect(fix.nativeElement.querySelector('ol.co-list')).toBeNull();
    expect(fix.nativeElement.querySelectorAll('.co-list-marker--dot').length).toBe(3);

    // Ordered number: <ol> with 1, 2, 3
    fix.componentRef.setInput('marker', 'number');
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('ol.co-list')).not.toBeNull();
    const numMarkers = Array.from(
      fix.nativeElement.querySelectorAll('.co-list-marker--ordered') as NodeListOf<HTMLElement>,
    ).map((el) => el.textContent?.trim());
    expect(numMarkers).toEqual(['1', '2', '3']);

    // Ordered letter: <ol> with a, b, c
    fix.componentRef.setInput('marker', 'letter');
    fix.detectChanges();
    const letterMarkers = Array.from(
      fix.nativeElement.querySelectorAll('.co-list-marker--ordered') as NodeListOf<HTMLElement>,
    ).map((el) => el.textContent?.trim());
    expect(letterMarkers).toEqual(['a', 'b', 'c']);

    // Icon marker + interactive click
    fix.componentRef.setInput('marker', 'icon');
    fix.componentRef.setInput('icon', 'verified');
    fix.componentRef.setInput('interactive', true);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('ul.co-list')).not.toBeNull();
    expect(fix.nativeElement.querySelectorAll('.co-list-marker--icon').length).toBe(3);
    (fix.nativeElement.querySelector('.co-list-item') as HTMLElement).click();
    expect(clickSpy).toHaveBeenCalledWith(expect.objectContaining({ label: 'Primer elemento' }));
    fix.destroy();
  });

  it('supports CoBadge shapes (pill, rounded, square), size, bordered/monospace and CoButton shortcut/badge', () => {
    const badgeFix = TestBed.createComponent(CoBadge);
    badgeFix.componentRef.setInput('text', 'Ctrl+K');
    badgeFix.componentRef.setInput('shape', 'rounded');
    badgeFix.componentRef.setInput('size', 'sm');
    badgeFix.componentRef.setInput('bordered', true);
    badgeFix.componentRef.setInput('monospace', true);
    badgeFix.detectChanges();

    const badgeEl = badgeFix.nativeElement.querySelector('.co-badge') as HTMLElement;
    expect(badgeEl.classList.contains('co-badge--rounded')).toBe(true);
    expect(badgeEl.classList.contains('co-badge--sm')).toBe(true);
    expect(badgeEl.classList.contains('co-badge--bordered')).toBe(true);
    expect(badgeEl.classList.contains('co-badge--mono')).toBe(true);

    badgeFix.componentRef.setInput('shape', 'square');
    badgeFix.componentRef.setInput('color', '#7C3AED');
    badgeFix.detectChanges();
    expect(badgeEl.classList.contains('co-badge--square')).toBe(true);
    expect(badgeEl.style.getPropertyValue('--co-badge-custom-color')).toBe('#7C3AED');
    badgeFix.destroy();

    const btnFix = TestBed.createComponent(CoButton);
    btnFix.componentRef.setInput('icon', 'search');
    btnFix.componentRef.setInput('shortcut', 'Ctrl+K');
    btnFix.componentRef.setInput('badge', '4');
    btnFix.componentRef.setInput('badgeVariant', 'info');
    btnFix.componentRef.setInput('shape', 'pill');
    btnFix.detectChanges();

    expect(btnFix.nativeElement.querySelector('.co-btn--pill')).not.toBeNull();
    expect(btnFix.nativeElement.querySelector('.co-btn-shortcut .co-badge--rounded')?.textContent?.trim()).toBe('Ctrl+K');
    expect(btnFix.nativeElement.querySelector('.co-btn-badge .co-badge--info')?.textContent?.trim()).toBe('4');

    btnFix.componentRef.setInput('shape', 'rounded');
    btnFix.detectChanges();
    expect(btnFix.nativeElement.querySelector('.co-btn--rounded')).not.toBeNull();

    btnFix.componentRef.setInput('shape', 'circle');
    btnFix.detectChanges();
    expect(btnFix.nativeElement.querySelector('.co-btn--circle')).not.toBeNull();
    expect(btnFix.nativeElement.querySelector('.co-btn--icon-only')).not.toBeNull();
    btnFix.destroy();
  });

  it('supports CoSlider standalone, inline toolbar layout, and Reactive Forms binding', () => {
    @Component({
      standalone: true,
      imports: [ReactiveFormsModule, CoSlider],
      template: `
        <form [formGroup]="form">
          <co-slider
            label="Border Radius"
            unit="px"
            layout="inline"
            size="sm"
            [min]="0"
            [max]="20"
            formControlName="radius"
          />
        </form>
      `,
    })
    class SliderHost {
      readonly form = new FormGroup({
        radius: new FormControl<number>(6, { nonNullable: true }),
      });
    }

    const fix = TestBed.createComponent(SliderHost);
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('.co-slider--inline')).not.toBeNull();
    expect(fix.nativeElement.querySelector('.co-slider-value')?.textContent?.trim()).toBe('6px');

    const input = fix.nativeElement.querySelector('.co-slider-input') as HTMLInputElement;
    input.value = '14';
    input.dispatchEvent(new Event('input'));
    fix.detectChanges();

    expect(fix.componentInstance.form.controls.radius.value).toBe(14);
    expect(fix.nativeElement.querySelector('.co-slider-value')?.textContent?.trim()).toBe('14px');
    fix.destroy();
  });

  it('auto-expands matching CoAppShell nested children on direct URL entry and persists route state', async () => {
    const storageKey = 'co-test-shell-nav';
    window.sessionStorage.removeItem(storageKey);

    @Component({ standalone: true, template: '' })
    class DummyRoute {}

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: DummyRoute },
          { path: 'ui/alertas', component: DummyRoute },
          { path: 'formularios/selectores', component: DummyRoute },
        ]),
      ],
    });

    const router = TestBed.inject(Router);
    await router.navigateByUrl('/ui/alertas');

    const fix = TestBed.createComponent(CoAppShell);
    fix.componentRef.setInput('navStorageKey', storageKey);
    fix.componentRef.setInput('navItems', [
      { id: 'home', label: 'Inicio', route: '/', icon: 'dashboard', exact: true },
      {
        id: 'ui',
        label: 'UI y Feedback',
        icon: 'widgets',
        children: [{ label: 'Alertas', route: '/ui/alertas', icon: 'campaign' }],
      },
      {
        id: 'forms',
        label: 'Formularios',
        icon: 'edit_note',
        children: [{ label: 'Selectores', route: '/formularios/selectores', icon: 'tune' }],
      },
    ]);
    fix.detectChanges();

    // Direct URL entry to /ui/alertas auto-expands the "UI y Feedback" parent and marks "Alertas" active
    const groups = fix.nativeElement.querySelectorAll('.co-shell-nav-group');
    expect(groups[0]?.classList.contains('co-shell-nav-group--open')).toBe(true);
    expect(groups[1]?.classList.contains('co-shell-nav-group--open')).toBe(false);
    expect(fix.nativeElement.querySelector('.co-shell-nav-item--active')?.textContent).toContain('Alertas');

    // Navigating to a subitem in another group expands it and persists route in sessionStorage
    await router.navigateByUrl('/formularios/selectores');
    fix.detectChanges();
    expect(groups[1]?.classList.contains('co-shell-nav-group--open')).toBe(true);
    expect(fix.nativeElement.querySelector('.co-shell-nav-item--active')?.textContent).toContain('Selectores');
    const persisted = JSON.parse(window.sessionStorage.getItem(storageKey) ?? '{}') as {
      lastRoute?: string;
      expanded?: string[];
      collapsed?: boolean;
    };
    expect(persisted.lastRoute).toBe('/formularios/selectores');
    expect(persisted.expanded).toContain('forms');

    // Collapsing via the top toggle persists collapsed state and clicking a nav item does NOT pin/uncollapse it
    (fix.nativeElement.querySelector('.co-shell-collapse-btn') as HTMLButtonElement).click();
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-shell--collapsed')).not.toBeNull();
    const afterCollapse = JSON.parse(window.sessionStorage.getItem(storageKey) ?? '{}') as {
      collapsed?: boolean;
    };
    expect(afterCollapse.collapsed).toBe(true);

    // Click a nav item while collapsed -> remains collapsed (never pins open)
    (fix.nativeElement.querySelector('a.co-shell-nav-item') as HTMLAnchorElement).click();
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-shell--collapsed')).not.toBeNull();
    fix.destroy();
  });

  it('keeps CoCard overflow visible by default and only clips when flush is enabled', () => {
    const fix = TestBed.createComponent(CoCard);
    fix.detectChanges();

    const card = fix.nativeElement.querySelector('.co-card') as HTMLElement;
    expect(card).not.toBeNull();
    expect(card.classList.contains('co-card--flush')).toBe(false);
    expect(window.getComputedStyle(card).overflow).toBe('visible');

    fix.componentRef.setInput('flush', true);
    fix.detectChanges();
    expect(card.classList.contains('co-card--flush')).toBe(true);
    expect(window.getComputedStyle(card).overflow).toBe('hidden');
    fix.destroy();
  });

  it('positions CoColorPicker popover with fixed viewport coordinates and flips above near viewport bottom', () => {
    const fix = TestBed.createComponent(CoColorPicker);
    fix.componentRef.setInput('variant', 'field');
    fix.componentRef.setInput('label', 'Color del reproductor');
    fix.detectChanges();

    const anchor = fix.nativeElement.querySelector('.co-color-field') as HTMLElement;
    const trigger = fix.nativeElement.querySelector('.co-color-swatch-btn') as HTMLButtonElement;
    expect(anchor).not.toBeNull();

    // Near bottom of viewport -> should switch to fixed positioning and flip above
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
      top: window.innerHeight - 60,
      bottom: window.innerHeight - 16,
      left: 48,
      right: 320,
      width: 272,
      height: 44,
      x: 48,
      y: window.innerHeight - 60,
      toJSON: () => ({}),
    } as DOMRect);

    trigger.click();
    fix.detectChanges();

    const popover = fix.nativeElement.querySelector('.co-color-popover') as HTMLElement;
    expect(popover).not.toBeNull();
    expect(popover.classList.contains('co-color-popover--fixed')).toBe(true);
    expect(popover.classList.contains('co-color-popover--above')).toBe(true);
    expect(popover.style.bottom).toBe('68px');
    expect(popover.style.left).toBe('48px');
    fix.destroy();
  });

  it('resolves SVG file-type metadata across all categories including ambiguous extensions', () => {
    expect(resolveFileTypeInfo('report.pdf')).toMatchObject({ category: 'pdf', label: 'PDF' });
    expect(resolveFileTypeInfo('banner.png')).toMatchObject({ category: 'image', label: 'PNG' });
    expect(resolveFileTypeInfo('photo.jpeg')).toMatchObject({ category: 'image', label: 'JPG' });
    expect(resolveFileTypeInfo('data.csv')).toMatchObject({ category: 'spreadsheet', label: 'CSV' });
    expect(resolveFileTypeInfo('sheet.xlsx')).toMatchObject({ category: 'spreadsheet', label: 'XLSX' });
    expect(resolveFileTypeInfo('contract.docx')).toMatchObject({ category: 'document', label: 'DOCX' });
    expect(resolveFileTypeInfo('deck.pptx')).toMatchObject({ category: 'presentation', label: 'PPTX' });
    expect(resolveFileTypeInfo('design.psd')).toMatchObject({ category: 'design', label: 'PSD' });
    expect(resolveFileTypeInfo('track.mp3')).toMatchObject({ category: 'audio', label: 'MP3' });
    expect(resolveFileTypeInfo('clip.mp4')).toMatchObject({ category: 'video', label: 'MP4' });
    expect(resolveFileTypeInfo('live.m3u8')).toMatchObject({ category: 'streaming', label: 'M3U8' });
    expect(resolveFileTypeInfo('bundle.tar.gz')).toMatchObject({ category: 'archive', label: 'TGZ' });
    expect(resolveFileTypeInfo('notes.md')).toMatchObject({ category: 'text', label: 'MD' });
    expect(resolveFileTypeInfo('config.json')).toMatchObject({ category: 'data', label: 'JSON' });
    expect(resolveFileTypeInfo('index.ts')).toMatchObject({ category: 'code', label: 'TS' });
    expect(resolveFileTypeInfo('segment.ts', 'video/mp2t')).toMatchObject({ category: 'video', label: 'TS' });
    expect(resolveFileTypeInfo('dump.sqlite3')).toMatchObject({ category: 'database', label: 'SQLDB' });
    expect(resolveFileTypeInfo('server.pem')).toMatchObject({ category: 'security', label: 'PEM' });
    expect(resolveFileTypeInfo('invite.ics')).toMatchObject({ category: 'email', label: 'ICS' });
    expect(resolveFileTypeInfo('font.woff2')).toMatchObject({ category: 'font', label: 'WOFF2' });
    expect(resolveFileTypeInfo('scene.gltf')).toMatchObject({ category: 'model3d', label: 'GLTF' });
    expect(resolveFileTypeInfo('app.wasm')).toMatchObject({ category: 'binary', label: 'WASM' });
    expect(resolveFileTypeInfo('archive.xyz')).toMatchObject({ category: 'generic', label: 'XYZ' });
    expect(resolveFileTypeInfo('README')).toMatchObject({ category: 'generic', label: 'FILE' });
  });

  it('renders CoFileIcon SVG badge in CoFileIcon and inside CoUploadFile selected list', () => {
    const iconFix = TestBed.createComponent(CoFileIcon);
    iconFix.componentRef.setInput('filename', 'API-Stream-Flow.pdf');
    iconFix.detectChanges();
    const svgText = iconFix.nativeElement.querySelector('svg text')?.textContent?.trim();
    expect(svgText).toBe('PDF');
    iconFix.destroy();

    const uploadFix = TestBed.createComponent(CoUploadFile);
    const previewSpy = vi.fn();
    uploadFix.componentInstance.filePreview.subscribe(previewSpy);
    uploadFix.componentRef.setInput('accept', ['.pdf', '.png', '.csv', '.xlsx', '.docx']);
    uploadFix.componentRef.setInput('multiple', true);
    uploadFix.componentRef.setInput('allowPreview', true);
    uploadFix.detectChanges();

    const pdfFile = new File(['%PDF-1.7'], 'documentacion.pdf', { type: 'application/pdf' });
    const pngFile = new File(['png'], 'logo.png', { type: 'image/png' });
    const csvFile = new File(['a,b'], 'datos.csv', { type: 'text/csv' });
    const inputEl = uploadFix.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(inputEl, 'files', {
      configurable: true,
      value: [pdfFile, pngFile, csvFile],
    });
    inputEl.dispatchEvent(new Event('change'));
    uploadFix.detectChanges();

    const labels = Array.from(
      uploadFix.nativeElement.querySelectorAll('co-file-icon svg text'),
    ).map((el) => (el as SVGElement).textContent?.trim());
    expect(labels).toEqual(['PDF', 'PNG', 'CSV']);

    // Preview button emits the File without removing or confirming it
    const previewBtn = uploadFix.nativeElement.querySelector(
      'button[aria-label="Preview file: documentacion.pdf"]',
    ) as HTMLButtonElement;
    expect(previewBtn).not.toBeNull();
    previewBtn.click();
    expect(previewSpy).toHaveBeenCalledTimes(1);
    expect(previewSpy).toHaveBeenCalledWith(pdfFile);
    expect(uploadFix.componentInstance.selectedFiles().length).toBe(3);
    uploadFix.destroy();
  });

  it('renders CoVideoPlayer and CoAudioPlayer inside CoDocumentViewer using each file unique color', async () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:http://localhost/test-media');
    URL.revokeObjectURL = vi.fn();

    try {
      // Video (.mp4 -> #e11d48)
      TestBed.configureTestingModule({
        providers: [
          { provide: MatDialogRef, useValue: { close: vi.fn() } },
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'Demo Video',
              filename: 'clip.mp4',
              mimeType: 'video/mp4',
              blob: new Blob(['mp4'], { type: 'video/mp4' }),
            },
          },
        ],
      });
      const vFix = TestBed.createComponent(CoDocumentViewer);
      vFix.detectChanges();
      await Promise.resolve();
      vFix.detectChanges();

      expect(vFix.nativeElement.querySelector('co-video-player')).not.toBeNull();
      expect(vFix.nativeElement.querySelector('co-audio-player')).toBeNull();
      const vModal = vFix.nativeElement.querySelector('.co-doc-modal') as HTMLElement;
      expect(vModal.style.getPropertyValue('--co-player-accent').trim()).toBe('#e11d48');
      expect(vFix.nativeElement.querySelector('co-badge')?.textContent).toContain('MP4');
      vFix.destroy();

      TestBed.resetTestingModule();

      // Audio (.mp3 -> #0891b2)
      TestBed.configureTestingModule({
        providers: [
          { provide: MatDialogRef, useValue: { close: vi.fn() } },
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'Demo Audio',
              filename: 'track.mp3',
              mimeType: 'audio/mpeg',
              blob: new Blob(['mp3'], { type: 'audio/mpeg' }),
            },
          },
        ],
      });
      const aFix = TestBed.createComponent(CoDocumentViewer);
      aFix.detectChanges();
      await Promise.resolve();
      aFix.detectChanges();

      expect(aFix.nativeElement.querySelector('co-audio-player')).not.toBeNull();
      expect(aFix.nativeElement.querySelector('co-video-player')).toBeNull();
      const aModal = aFix.nativeElement.querySelector('.co-doc-modal') as HTMLElement;
      expect(aModal.classList.contains('co-doc-modal--audio')).toBe(true);
      expect(aModal.style.getPropertyValue('--co-player-accent').trim()).toBe('#0891b2');
      expect(aFix.nativeElement.querySelector('co-badge')?.textContent).toContain('MP3');
      expect(aFix.nativeElement.querySelector('button[title*="bar"]')).toBeNull();
      aFix.destroy();

      TestBed.resetTestingModule();

      // Image (.jpeg -> #0284c7) uses CoImage
      TestBed.configureTestingModule({
        providers: [
          { provide: MatDialogRef, useValue: { close: vi.fn() } },
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'Demo Photo',
              filename: 'foto.jpeg',
              mimeType: 'image/jpeg',
              blob: new Blob(['jpeg'], { type: 'image/jpeg' }),
            },
          },
        ],
      });
      const iFix = TestBed.createComponent(CoDocumentViewer);
      iFix.detectChanges();
      await Promise.resolve();
      iFix.detectChanges();

      expect(iFix.nativeElement.querySelector('co-image')).not.toBeNull();
      const iModal = iFix.nativeElement.querySelector('.co-doc-modal') as HTMLElement;
      expect(iModal.style.getPropertyValue('--co-player-accent').trim()).toBe('#0284c7');
      expect(iFix.nativeElement.querySelector('co-badge')?.textContent).toContain('JPG');

      // Zoom controls and pan transform
      const stage = iFix.nativeElement.querySelector('.co-doc-image-stage') as HTMLElement;
      const canvas = iFix.nativeElement.querySelector('.co-doc-image-canvas') as HTMLElement;
      const zoomInBtn = iFix.nativeElement.querySelector('button[aria-label="Zoom in"]') as HTMLButtonElement;
      const resetBtn = iFix.nativeElement.querySelector('button[aria-label="Reset zoom"]') as HTMLButtonElement;
      expect(resetBtn.textContent?.trim()).toBe('100%');
      zoomInBtn.click();
      iFix.detectChanges();
      expect(resetBtn.textContent?.trim()).toBe('150%');
      expect(stage.classList.contains('co-doc-image-stage--zoomed')).toBe(true);
      expect(canvas.style.transform).toContain('scale(1.5)');

      // Drag/pan updates translate3d while zoomed
      vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
        width: 400,
        height: 300,
        top: 0,
        left: 0,
        right: 400,
        bottom: 300,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      } as DOMRect);
      stage.dispatchEvent(
        Object.assign(new MouseEvent('pointerdown', { button: 0, clientX: 100, clientY: 100 }), {
          pointerId: 1,
        }),
      );
      stage.dispatchEvent(
        Object.assign(new MouseEvent('pointermove', { clientX: 140, clientY: 80 }), {
          pointerId: 1,
        }),
      );
      stage.dispatchEvent(Object.assign(new MouseEvent('pointerup'), { pointerId: 1 }));
      iFix.detectChanges();
      expect(canvas.style.transform).toBe('translate3d(40px, -20px, 0) scale(1.5)');

      resetBtn.click();
      iFix.detectChanges();
      expect(resetBtn.textContent?.trim()).toBe('100%');
      expect(canvas.style.transform).toBe('translate3d(0px, 0px, 0) scale(1)');
      iFix.destroy();

      TestBed.resetTestingModule();

      // Code (.ts -> #2563eb) previews as monospace text
      const tsBlob = new Blob(['export const hello = "world";\n'], { type: '' });
      TestBed.configureTestingModule({
        providers: [
          { provide: MatDialogRef, useValue: { close: vi.fn() } },
          {
            provide: MAT_DIALOG_DATA,
            useValue: {
              title: 'main.ts',
              filename: 'main.ts',
              mimeType: '',
              blob: tsBlob,
            },
          },
        ],
      });
      const tFix = TestBed.createComponent(CoDocumentViewer);
      tFix.detectChanges();
      await vi.waitFor(() => {
        tFix.detectChanges();
        expect(tFix.nativeElement.querySelector('.co-doc-pre')).not.toBeNull();
      });

      expect(tFix.nativeElement.querySelector('.co-doc-pre')?.textContent).toContain('export const hello');
      const tModal = tFix.nativeElement.querySelector('.co-doc-modal') as HTMLElement;
      expect(tModal.style.getPropertyValue('--co-player-accent').trim()).toBe('#2563eb');
      expect(tFix.nativeElement.querySelector('co-badge')?.textContent).toContain('TS');
      tFix.destroy();

      // Verify presets expose .ts, .jpeg, .pdf, etc. cleanly
      expect(CO_FILE_ACCEPT_PRESETS.code).toContain('.ts');
      expect(CO_FILE_ACCEPT_PRESETS.images).toContain('.jpeg');
      expect(CO_FILE_ACCEPT_PRESETS.all).toContain('.ts');
      expect(CO_FILE_ACCEPT_PRESETS.all).toContain('.jpeg');
      expect(CO_FILE_ACCEPT_PRESETS.all).toContain('.pdf');
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it('hides progress bars and summary when uploadStates is omitted, and shows per-file bars + totals + uploadResult when provided', () => {
    const fix = TestBed.createComponent(CoUploadFile);
    const results: CoUploadSummary[] = [];
    fix.componentInstance.uploadResult.subscribe((r) => results.push(r));
    fix.componentRef.setInput('accept', ['.pdf', '.png', '.csv']);
    fix.componentRef.setInput('multiple', true);
    fix.detectChanges();

    const f1 = new File(['pdf'], 'a.pdf', { type: 'application/pdf' });
    const f2 = new File(['png'], 'b.png', { type: 'image/png' });
    const inputEl = fix.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(inputEl, 'files', { configurable: true, value: [f1, f2] });
    inputEl.dispatchEvent(new Event('change'));
    fix.detectChanges();

    // Without [uploadStates], NO progress bars and NO summary should appear
    expect(fix.nativeElement.querySelectorAll('co-progress-bar').length).toBe(0);
    expect(fix.nativeElement.querySelector('.co-upload-summary')).toBeNull();

    // Provide per-file uploading state
    const uploading: Record<string, CoUploadFileState> = {
      [getUploadFileKey(f1)]: { progress: 60, status: 'uploading' },
      [getUploadFileKey(f2)]: { progress: 20, status: 'uploading' },
    };
    fix.componentRef.setInput('uploadStates', uploading);
    fix.detectChanges();
    expect(fix.nativeElement.querySelectorAll('co-progress-bar').length).toBe(2);
    expect(fix.nativeElement.querySelector('.co-upload-summary')?.textContent).toContain('2 Uploading');
    expect(results.length).toBe(0);

    // Settle one success and one error -> summary totals + single uploadResult emission
    const settled: Record<string, CoUploadFileState> = {
      [getUploadFileKey(f1)]: { progress: 100, status: 'success' },
      [getUploadFileKey(f2)]: { progress: 45, status: 'error', error: 'Network error' },
    };
    fix.componentRef.setInput('uploadStates', settled);
    fix.detectChanges();
    const summaryText = fix.nativeElement.querySelector('.co-upload-summary')?.textContent ?? '';
    expect(summaryText).toContain('1 Succeeded');
    expect(summaryText).toContain('1 Failed');
    expect(fix.nativeElement.querySelector('.co-file-error-text')?.textContent).toContain('Network error');
    expect(results).toEqual([
      {
        total: 2,
        succeeded: 1,
        failed: 1,
        pending: 0,
        allSettled: true,
        allSucceeded: false,
      },
    ]);
    fix.destroy();
  });

  it('CoAppShell supports topbar collapse, immediate hover-expand on sidebar, and clean reopen with two-way [(collapsed)]', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    @Component({
      standalone: true,
      imports: [CoAppShell],
      template: `
        <co-app-shell
          [navItems]="[{ id: 'd', label: 'Dashboard', icon: 'dashboard' }]"
          [(collapsed)]="isCollapsed"
          [collapsible]="true"
          [persistNavState]="false"
          [expandOnHover]="true"
          [hoverDelayMs]="0"
          collapseButtonPosition="topbar"
        >
          <div>Body</div>
        </co-app-shell>
      `,
    })
    class ShellHost {
      readonly isCollapsed = signal(false);
    }

    const fix = TestBed.createComponent(ShellHost);
    fix.detectChanges();

    const shellEl = fix.nativeElement.querySelector('.co-shell') as HTMLElement;
    const asideEl = fix.nativeElement.querySelector('.co-shell-sidebar') as HTMLElement;
    const topbarBtn = fix.nativeElement.querySelector(
      '.co-shell-topbar .co-shell-collapse-btn',
    ) as HTMLButtonElement;

    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(false);

    // 1. Collapse via topbar button (cursor is NOT inside aside)
    topbarBtn.click();
    fix.detectChanges();
    expect(fix.componentInstance.isCollapsed()).toBe(true);
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(true);

    // 2. Hover immediately over sidebar -> must expand without requiring a dummy mouseleave first
    asideEl.dispatchEvent(new MouseEvent('mouseenter'));
    fix.detectChanges();
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(false);
    expect(shellEl.classList.contains('co-shell--hover-overlay')).toBe(true);

    // 3. Leave sidebar -> returns to collapsed
    asideEl.dispatchEvent(new MouseEvent('mouseleave'));
    fix.detectChanges();
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(true);

    // 4. Click topbar button again -> re-opens cleanly
    topbarBtn.click();
    fix.detectChanges();
    expect(fix.componentInstance.isCollapsed()).toBe(false);
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(false);

    // 5. External signal toggle -> collapses and re-opens
    fix.componentInstance.isCollapsed.set(true);
    fix.detectChanges();
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(true);
    fix.componentInstance.isCollapsed.set(false);
    fix.detectChanges();
    expect(shellEl.classList.contains('co-shell--collapsed')).toBe(false);

    fix.destroy();
  });
});
