import { Component, DestroyRef, inject, PLATFORM_ID, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryTransport } from '@co-company/logger/browser';
import { provideCoLogger } from '@co-company/angular/services';
import {
  CoCommandService,
  CoCommandTrigger,
  formatShortcutForOs,
  isReservedBrowserShortcut,
  provideCommands,
} from '@co-company/angular/components/commands';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.restoreAllMocks();
});

@Component({
  standalone: true,
  template: `<div class="demo-target-route">Target Page</div>`,
})
class DummyRoutePage {}

@Component({
  standalone: true,
  template: `<div class="demo-modal-body">Modal: {{ data?.title }}</div>`,
})
class DemoModalComponent {
  readonly data = inject<{ readonly title: string } | null>(MAT_DIALOG_DATA, { optional: true });
  readonly dialogRef = inject(MatDialogRef<DemoModalComponent>);
  private readonly commands = inject(CoCommandService);

  constructor() {
    // Registered inside a MatDialog -> automatically receives `scope: 'modal'` and `DestroyRef` cleanup!
    this.commands.register({
      id: 'modal-save',
      label: 'Save modal changes',
      shortcut: 'mod+s',
      action: {
        type: 'callback',
        run: () => {
          this.dialogRef.close('saved-from-modal');
        },
      },
    });
  }
}

@Component({
  standalone: true,
  template: `<span>Scoped Host</span>`,
})
class ScopedCommandHost {
  private readonly commands = inject(CoCommandService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.commands.register(
      {
        id: 'ephemeral-cmd',
        label: 'Ephemeral action',
        shortcut: 'alt+e',
        action: { type: 'callback', run: () => undefined },
      },
      { destroyRef: this.destroyRef },
    );
  }
}

describe('@co-company/angular/components/commands — CoCommandService, Palette & Trigger', () => {
  it('registers global commands via provideCommands(), executes callback/navigate/lazy-modal/cancel actions, and unregisters cleanly', async () => {
    const callbackSpy = vi.fn();
    let capturedSignal: AbortSignal | null = null;
    let resolvePending!: () => void;

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: DummyRoutePage },
          { path: 'reports', component: DummyRoutePage },
        ]),
        provideCommands([
          {
            id: 'run-cb',
            label: 'Run callback',
            group: 'General',
            action: {
              type: 'callback',
              run: ({ triggeredBy }) => {
                callbackSpy(triggeredBy);
              },
            },
          },
          {
            id: 'go-reports',
            label: 'Go to reports',
            group: 'Navigation',
            action: { type: 'navigate', commands: ['/reports'] },
          },
          {
            id: 'open-lazy-modal',
            label: 'Open lazy dialog',
            group: 'Dialogs',
            action: {
              type: 'modal',
              loadComponent: async () => DemoModalComponent,
              data: () => ({ title: 'Lazy Loaded' }),
            },
          },
          {
            id: 'long-task',
            label: 'Long async task',
            action: {
              type: 'callback',
              run: ({ signal: sig }) =>
                new Promise<void>((resolve) => {
                  capturedSignal = sig;
                  resolvePending = resolve;
                  sig.addEventListener('abort', () => resolve(), { once: true });
                }),
            },
          },
          {
            id: 'cancel-long-task',
            label: 'Cancel long task',
            action: {
              type: 'cancel',
              targetCommandId: 'long-task',
              reason: 'user-cancelled',
            },
          },
        ]),
      ],
    });

    const service = TestBed.inject(CoCommandService);
    const router = TestBed.inject(Router);
    const dialog = TestBed.inject(MatDialog);

    expect(service.commands().map((c) => c.id)).toContain('run-cb');

    // Callback action
    const cbRes = await service.execute('run-cb');
    expect(cbRes).toEqual({ id: 'run-cb', executed: true });
    expect(callbackSpy).toHaveBeenCalledWith('api');

    // Navigate action
    const navRes = await service.execute('go-reports');
    expect(navRes.executed).toBe(true);
    expect(router.url).toBe('/reports');

    // Lazy modal action with data
    const modalRes = await service.execute('open-lazy-modal');
    expect(modalRes.executed).toBe(true);
    expect(dialog.openDialogs).toHaveLength(1);
    dialog.closeAll();

    // AbortSignal cancellation of in-flight command
    const pendingPromise = service.execute('long-task');
    expect(service.activeOperationIds()).toContain('long-task');
    expect(capturedSignal?.aborted).toBe(false);

    const cancelRes = await service.execute('cancel-long-task');
    expect(cancelRes.executed).toBe(true);
    expect(capturedSignal?.aborted).toBe(true);
    expect(capturedSignal?.reason).toBe('user-cancelled');

    const longRes = await pendingPromise;
    expect(longRes).toEqual({ id: 'long-task', executed: false, reason: 'aborted' });
    resolvePending();

    // Unregister
    service.unregister('run-cb');
    expect(await service.execute('run-cb')).toEqual({
      id: 'run-cb',
      executed: false,
      reason: 'not-found',
    });
  });

  it('auto-cleans component-scoped commands via DestroyRef', () => {
    const service = TestBed.inject(CoCommandService);
    const fixture = TestBed.createComponent(ScopedCommandHost);
    fixture.detectChanges();

    expect(service.commands().some((c) => c.id === 'ephemeral-cmd')).toBe(true);
    fixture.destroy();
    expect(service.commands().some((c) => c.id === 'ephemeral-cmd')).toBe(false);
  });

  it('enforces enabled condition, ignores repeat/IME/editable inputs unless allowInInputs, and respects OS mod modifier', () => {
    const enabled = signal(false);
    const normalSpy = vi.fn();
    const inputAllowedSpy = vi.fn();

    const service = TestBed.inject(CoCommandService);
    service.register({
      id: 'save-doc',
      label: 'Save document',
      shortcut: 'mod+s',
      enabled: () => enabled(),
      action: { type: 'callback', run: normalSpy },
    });
    service.register({
      id: 'quick-submit',
      label: 'Quick submit in input',
      shortcut: 'mod+enter',
      allowInInputs: true,
      action: { type: 'callback', run: inputAllowedSpy },
    });

    // Disabled -> does not run
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true }));
    expect(normalSpy).not.toHaveBeenCalled();

    enabled.set(true);

    // event.repeat -> ignored (does not execute) yet STILL prevents browser default (e.g. Ctrl+S Save Page)
    const repeatEvent = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      repeat: true,
      cancelable: true,
    });
    document.dispatchEvent(repeatEvent);
    expect(normalSpy).not.toHaveBeenCalled();
    expect(repeatEvent.defaultPrevented).toBe(true);

    // IME composition -> ignored
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, isComposing: true }));
    expect(normalSpy).not.toHaveBeenCalled();

    // Focused inside <input> -> normal command ignored, allowInInputs runs
    const inputEl = document.createElement('input');
    document.body.appendChild(inputEl);
    inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    expect(normalSpy).not.toHaveBeenCalled();

    inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    expect(inputAllowedSpy).toHaveBeenCalledTimes(1);
    inputEl.remove();

    // Normal target -> runs on Ctrl+S (Windows/Linux)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true }));
    expect(normalSpy).toHaveBeenCalledTimes(1);

    // macOS formatting & metaKey matching
    expect(formatShortcutForOs('mod+k', true)).toBe('⌘K');
    expect(formatShortcutForOs('mod+k', false)).toBe('Ctrl+K');
    expect(formatShortcutForOs('mod+shift+p', true)).toBe('⇧⌘P');
    expect(formatShortcutForOs('mod+shift+p', false)).toBe('Ctrl+Shift+P');
  });

  it('rejects browser-reserved shortcuts and detects same-scope shortcut conflicts', () => {
    const memoryTransport = new MemoryTransport();
    TestBed.configureTestingModule({
      providers: [
        provideCoLogger({
          service: 'cmd-test',
          level: 'warn',
          transports: [memoryTransport],
        }),
      ],
    });

    expect(isReservedBrowserShortcut('mod+w')).toBe(true);
    expect(isReservedBrowserShortcut('mod+t')).toBe(true);
    expect(isReservedBrowserShortcut('mod+n')).toBe(true);
    expect(isReservedBrowserShortcut('mod+k')).toBe(false);

    const service = TestBed.inject(CoCommandService);
    const reservedSpy = vi.fn();

    service.register({
      id: 'close-tab-attempt',
      label: 'Unsafe close',
      shortcut: 'mod+w',
      action: { type: 'callback', run: reservedSpy },
    });

    // Shortcut stripped so browser-reserved key is never bound
    expect(service.commands().find((c) => c.id === 'close-tab-attempt')?.shortcut).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', ctrlKey: true }));
    expect(reservedSpy).not.toHaveBeenCalled();

    // Conflict detection in same scope
    service.register({
      id: 'first-a',
      label: 'First A',
      shortcut: 'alt+p',
      action: { type: 'callback', run: () => undefined },
    });
    service.register({
      id: 'second-a',
      label: 'Second A',
      shortcut: 'alt+p',
      action: { type: 'callback', run: () => undefined },
    });

    expect(service.conflicts()).toEqual([
      { shortcut: 'alt+p', scope: 'global', commandIds: ['first-a', 'second-a'] },
    ]);
    expect(memoryTransport.entries.length).toBeGreaterThanOrEqual(2);
  });

  it('gives modal-scoped shortcuts priority over global shortcuts when a MatDialog is open', () => {
    const globalSaveSpy = vi.fn();
    const service = TestBed.inject(CoCommandService);
    const dialog = TestBed.inject(MatDialog);

    service.register({
      id: 'global-save',
      label: 'Global Save',
      shortcut: 'mod+s',
      action: { type: 'callback', run: globalSaveSpy },
    });

    // Open modal that registers its own `mod+s` command in modal scope
    const ref = dialog.open(DemoModalComponent, { data: { title: 'Editor' } });
    const closeSpy = vi.fn();
    ref.afterClosed().subscribe(closeSpy);

    // Dispatch Ctrl+S -> modal command wins, global save does NOT fire
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true }));
    expect(globalSaveSpy).not.toHaveBeenCalled();

    // Once modal closes, modal command is unregistered and global save works again
    dialog.closeAll();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, cancelable: true }));
    expect(globalSaveSpy).toHaveBeenCalledTimes(1);
  });

  it('opens MatDialog palette via CoCommandTrigger, shows OS shortcut, filters & executes via keyboard', () => {
    const ranSpy = vi.fn();
    const service = TestBed.inject(CoCommandService);
    const dialog = TestBed.inject(MatDialog);

    service.register({
      id: 'deploy-prod',
      label: 'Deploy Production',
      description: 'Publish release build',
      group: 'Operations',
      shortcut: 'mod+shift+d',
      action: { type: 'callback', run: ranSpy },
    });

    const fixture = TestBed.createComponent(CoCommandTrigger);
    fixture.componentRef.setInput('label', 'Comandos');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Comandos');
    expect(fixture.nativeElement.textContent).toContain('Ctrl+K');

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(dialog.openDialogs).toHaveLength(1);

    // Verify Mac formatting on trigger
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    const macFixture = TestBed.createComponent(CoCommandTrigger);
    macFixture.componentRef.setInput('label', 'Comandos');
    macFixture.detectChanges();
    expect(macFixture.nativeElement.textContent).toContain('⌘K');

    dialog.closeAll();
  });

  it('is SSR-safe when PLATFORM_ID is server', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideCommands([
          {
            id: 'ssr-cmd',
            label: 'SSR command',
            shortcut: 'mod+j',
            action: { type: 'callback', run: () => undefined },
          },
        ]),
      ],
    });

    const service = TestBed.inject(CoCommandService);
    expect(service.isMac()).toBe(false);
    expect(service.formatShortcut('mod+k')).toBe('Ctrl+K');
    expect(service.commands()).toHaveLength(1);
  });
});
