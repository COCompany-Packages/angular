import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { provideCommands } from '@co-company/angular/components/commands';
import {
  CoContextMenuDirective,
  CoContextMenuService,
  provideContextMenu,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';
import { CoImage } from '@co-company/angular/components/image';
import { CoTable } from '@co-company/angular/components/table';
import type { TableConfig } from '@co-company/angular';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

@Component({
  standalone: true,
  template: `<div>Navigated</div>`,
})
class DummyNavPage {}

@Component({
  standalone: true,
  imports: [CoContextMenuDirective, CoImage, ReactiveFormsModule],
  template: `
    <div
      class="parent-zone"
      [coContextMenu]="parentItems"
      [coContextMenuData]="{ zone: 'parent' }"
    >
      <button
        type="button"
        class="btn-with-menu"
        [coContextMenu]="childInheritItems"
        [coContextMenuData]="{ id: 'btn-1' }"
      >
        With menu
      </button>

      <button type="button" class="btn-without-menu">Without menu</button>

      <button
        type="button"
        class="btn-replace"
        [coContextMenu]="childReplaceItems"
        coContextMenuMode="replace"
      >
        Replace parent
      </button>
    </div>

    <div class="plain-zone">Plain area without registration</div>

    <input class="text-field" type="text" [formControl]="textCtrl" maxlength="10" />
    <input class="readonly-field" type="text" value="Read only text" readonly />
    <input class="disabled-field" type="text" value="Disabled text" disabled />
    <input class="password-field" type="password" value="s3cr3t!" />

    <div class="protected-img-wrap">
      <co-image
        src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>"
        alt="Secret diagram"
        [protected]="true"
      />
    </div>
  `,
})
class ContextMenuHost {
  readonly lastAction = signal<string>('');
  readonly textCtrl = new FormControl('Hello world');

  readonly parentItems: readonly CoContextMenuItem<{ readonly zone: string }>[] = [
    {
      id: 'parent-info',
      label: 'Parent Info',
      handler: (ctx) => this.lastAction.set(`parent:${ctx.data?.zone}`),
    },
  ];

  readonly childInheritItems: readonly CoContextMenuItem<{ readonly id: string }>[] = [
    {
      id: 'child-edit',
      label: 'Edit Button',
      icon: 'edit',
      shortcut: 'mod+e',
      handler: (ctx) => this.lastAction.set(`edit:${ctx.data?.id}`),
    },
    {
      id: 'child-sub',
      label: 'More actions',
      children: [
        {
          id: 'child-sub-1',
          label: 'Duplicate',
          handler: () => this.lastAction.set('duplicate'),
        },
      ],
    },
  ];

  readonly childReplaceItems: readonly CoContextMenuItem[] = [
    {
      id: 'only-this',
      label: 'Exclusive Action',
      handler: () => this.lastAction.set('exclusive'),
    },
  ];
}

describe('@co-company/angular/components/context-menu — CoContextMenu', () => {
  it('resolves contextual inheritance, replace mode, sibling isolation, and persistent scope without blocking native menu unnecessarily', () => {
    TestBed.configureTestingModule({
      imports: [ContextMenuHost],
      providers: [
        provideRouter([{ path: 'target', component: DummyNavPage }]),
        provideContextMenu(
          { persistentScope: '.parent-zone' },
          [{ id: 'global-help', label: 'Help', icon: 'help', handler: () => undefined }],
        ),
      ],
    });

    const fixture = TestBed.createComponent(ContextMenuHost);
    fixture.detectChanges();
    const service = TestBed.inject(CoContextMenuService);
    const el = fixture.nativeElement as HTMLElement;

    // 1. Button WITH options inherits parent + persistent
    const btnWith = el.querySelector('.btn-with-menu') as HTMLElement;
    const ev1 = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 60 });
    btnWith.dispatchEvent(ev1);
    expect(ev1.defaultPrevented).toBe(true);
    expect(service.isOpen()).toBe(true);

    const renderedLabels = Array.from(document.querySelectorAll('.co-menu-item-label')).map((n) =>
      n.textContent?.trim(),
    );
    expect(renderedLabels).toEqual(['Edit Button', 'More actions', 'Parent Info', 'Help']);

    // Click contextual item -> executes handler with row/element data and closes
    (document.querySelector('.co-menu-item') as HTMLButtonElement).click();
    expect(fixture.componentInstance.lastAction()).toBe('edit:btn-1');
    expect(service.isOpen()).toBe(false);

    // 2. Sibling button WITHOUT options gets parent + persistent, NEVER sibling's items
    const btnWithout = el.querySelector('.btn-without-menu') as HTMLElement;
    const resolvedSibling = service.resolveForTarget(btnWithout);
    expect(resolvedSibling.items.map((i) => i.label)).toEqual(['Parent Info', 'Help']);

    // 3. Replace mode hides ancestor items (only own + persistent)
    const btnReplace = el.querySelector('.btn-replace') as HTMLElement;
    const resolvedReplace = service.resolveForTarget(btnReplace);
    expect(resolvedReplace.items.map((i) => i.label)).toEqual(['Exclusive Action', 'Help']);

    // 4. Plain zone outside persistentScope with no selection -> native menu NOT prevented
    const plain = el.querySelector('.plain-zone') as HTMLElement;
    const evPlain = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    plain.dispatchEvent(evPlain);
    expect(evPlain.defaultPrevented).toBe(false);
    expect(service.isOpen()).toBe(false);

    // 5. Shift + right-click bypasses custom menu and allows native menu
    const evShift = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, shiftKey: true });
    btnWith.dispatchEvent(evShift);
    expect(evShift.defaultPrevented).toBe(false);
    expect(service.isOpen()).toBe(false);

    fixture.destroy();
  });

  it('handles text/input editing rules (readonly, disabled, password, maxlength, Angular Forms input event, clipboard fallback) and protected images', async () => {
    TestBed.configureTestingModule({
      imports: [ContextMenuHost],
      providers: [provideContextMenu({ enableTextEditing: true })],
    });

    const fixture = TestBed.createComponent(ContextMenuHost);
    fixture.detectChanges();
    const service = TestBed.inject(CoContextMenuService);
    const el = fixture.nativeElement as HTMLElement;

    // Mock Clipboard API
    const writeText = vi.fn().mockResolvedValue(undefined);
    const readText = vi.fn().mockResolvedValue('123456789012345');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText, readText },
    });

    // Standard input: Cut, Copy, Paste, Select All; Paste respects maxlength=10 and updates FormControl
    const textInput = el.querySelector('.text-field') as HTMLInputElement;
    textInput.focus();
    textInput.setSelectionRange(0, 5); // "Hello"
    const textItems = service.resolveForTarget(textInput).items;
    expect(textItems.map((i) => i.id)).toEqual([
      'co-ctx-cut',
      'co-ctx-copy',
      'co-ctx-paste',
      'co-ctx-select-all',
    ]);
    expect(textItems.find((i) => i.id === 'co-ctx-cut')?.disabled).toBe(false);

    // Trigger Paste -> replaces "Hello" (5 chars) + " world" (6 chars) = remaining capacity 4 chars -> truncated to maxlength 10
    const pasteItem = textItems.find((i) => i.id === 'co-ctx-paste');
    pasteItem?.action?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(textInput.value.length).toBeLessThanOrEqual(10);
    expect(fixture.componentInstance.textCtrl.value).toBe(textInput.value);

    // Readonly input: ONLY Copy and Select All
    const readonlyInput = el.querySelector('.readonly-field') as HTMLInputElement;
    const roItems = service.resolveForTarget(readonlyInput).items;
    expect(roItems.map((i) => i.id)).toEqual(['co-ctx-copy', 'co-ctx-select-all']);

    // Disabled input: NO editing options
    const disabledInput = el.querySelector('.disabled-field') as HTMLInputElement;
    expect(service.resolveForTarget(disabledInput).items).toEqual([]);

    // Password input: NEVER Copy or Cut
    const pwdInput = el.querySelector('.password-field') as HTMLInputElement;
    const pwdIds = service.resolveForTarget(pwdInput).items.map((i) => i.id);
    expect(pwdIds).not.toContain('co-ctx-copy');
    expect(pwdIds).not.toContain('co-ctx-cut');
    expect(pwdIds).toContain('co-ctx-paste');
    expect(pwdIds).toContain('co-ctx-select-all');

    // Protected CoImage: never offers copy/download
    const protectedImg = el.querySelector('.protected-img-wrap img') as HTMLElement;
    expect(service.resolveForTarget(protectedImg).context.isProtectedImage).toBe(true);
    expect(service.resolveForTarget(protectedImg).items).toEqual([]);

    // Clipboard permission denied -> informs user suggesting Ctrl+V
    readText.mockRejectedValueOnce(new Error('Permission denied'));
    const pasteAgain = service.resolveForTarget(textInput).items.find((i) => i.id === 'co-ctx-paste');
    pasteAgain?.action?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(service.clipboardNotice()).toContain('Ctrl+V');

    fixture.destroy();
  });

  it('reuses CoCommandService actions, closes on Escape/navigation, and preserves existing CoTable row menu', async () => {
    const cmdSpy = vi.fn();
    TestBed.configureTestingModule({
      imports: [CoTable],
      providers: [
        provideRouter([{ path: 'next', component: DummyNavPage }]),
        provideCommands([
          {
            id: 'ctx-shared-cmd',
            label: 'Shared Command',
            action: { type: 'callback', run: cmdSpy },
          },
        ]),
        provideContextMenu(),
      ],
    });

    const service = TestBed.inject(CoContextMenuService);
    const router = TestBed.inject(Router);

    const targetEl = document.createElement('div');
    document.body.appendChild(targetEl);
    const unregister = service.registerElement(targetEl, {
      items: [{ id: 'run-shared', label: 'Run Shared', commandId: 'ctx-shared-cmd' }],
    });

    service.openAt(20, 20, targetEl);
    expect(service.isOpen()).toBe(true);
    (document.querySelector('.co-menu-item') as HTMLButtonElement).click();
    await Promise.resolve();
    expect(cmdSpy).toHaveBeenCalledOnce();

    // Open again and close on Escape
    service.openAt(20, 20, targetEl);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(service.isOpen()).toBe(false);

    // Open again and close on Router navigation
    service.openAt(20, 20, targetEl);
    await router.navigate(['/next']);
    expect(service.isOpen()).toBe(false);

    unregister();
    targetEl.remove();

    // Verify CoTable existing CoMenu still works without regression
    const rowSpy = vi.fn();
    const tableFix = TestBed.createComponent(CoTable<{ id: string; name: string }>);
    const cfg: TableConfig<{ id: string; name: string }> = {
      data: [{ id: '1', name: 'Row Alpha' }],
      columns: { name: { header: 'Name', cell: (r) => r.name } },
      actions: [{ name: 'Inspect', icon: 'visibility', action: rowSpy }],
    };
    tableFix.componentRef.setInput('config', cfg);
    tableFix.detectChanges();

    const trigger = tableFix.nativeElement.querySelector('.co-menu-trigger') as HTMLButtonElement;
    expect(trigger).not.toBeNull();
    trigger.click();
    tableFix.detectChanges();
    const rowItem = tableFix.nativeElement.querySelector('.co-menu-item') as HTMLButtonElement;
    expect(rowItem.textContent).toContain('Inspect');
    rowItem.click();
    expect(rowSpy).toHaveBeenCalledWith({ id: '1', name: 'Row Alpha' });
    tableFix.destroy();
  });
});
