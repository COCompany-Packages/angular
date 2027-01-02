import { Component, inject, Input, TemplateRef, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { provideCoAngular } from '@co-company/angular';
import {
  CO_MODAL_DATA,
  CoConfirmDialogService,
  CoModalRef,
  CoModalService,
  type CoModalTemplateContext,
  provideCoModal,
} from '@co-company/angular/components/modals';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  document.querySelectorAll('.cdk-overlay-container').forEach((el) => {
    el.innerHTML = '';
  });
});

@Component({
  selector: 'co-test-custom-body',
  standalone: true,
  template: `
    <div class="test-custom-body">
      <p class="data-msg">{{ data?.message }}</p>
      <p class="input-tag">{{ tag }}</p>
      <button type="button" class="save-btn" (click)="save()">Save</button>
    </div>
  `,
})
class TestCustomModalBody {
  readonly data = inject<{ readonly message: string } | undefined>(CO_MODAL_DATA, {
    optional: true,
  });
  readonly modalRef = inject(CoModalRef<string, TestCustomModalBody>);
  @Input() tag = 'default-tag';

  save(): void {
    this.modalRef.close(`saved:${this.tag}`);
  }
}

@Component({
  selector: 'co-test-template-host',
  standalone: true,
  template: `
    <ng-template #tpl let-payload let-close="close">
      <div class="tpl-body">
        <span class="tpl-name">{{ payload.name }}</span>
        <button type="button" class="tpl-done" (click)="close('tpl-ok')">Done</button>
      </div>
    </ng-template>
  `,
})
class TestTemplateHost {
  @ViewChild('tpl', { static: true })
  tpl!: TemplateRef<CoModalTemplateContext<{ name: string }, string>>;
}

describe('@co-company/angular — CoModalService & CoModalShell', () => {
  it('opens a custom component with CO_MODAL_DATA, signal inputs, CoModalShell chrome, tokens, and busy/beforeClose guards', async () => {
    let allowClose = false;

    TestBed.configureTestingModule({
      providers: [provideCoModal({ backdropBlur: true })],
    });

    const modals = TestBed.inject(CoModalService);
    expect(modals.openCount()).toBe(0);
    expect(modals.hasOpenModals()).toBe(false);

    const ref = modals.open<TestCustomModalBody, { message: string }, string>(TestCustomModalBody, {
      title: 'Edit Resource',
      subtitle: 'Custom standalone body',
      icon: 'edit',
      size: 'md',
      data: { message: 'Hello modal' },
      inputs: { tag: 'v1.8.1' },
      tokens: { '--co-modal-radius': '14px' },
      beforeClose: () => allowClose,
    });

    expect(modals.openCount()).toBe(1);
    expect(modals.hasOpenModals()).toBe(true);
    expect(ref.componentInstance).toBeInstanceOf(TestCustomModalBody);

    const panel = document.querySelector('.co-modal-dialog-panel') as HTMLElement | null;
    expect(panel).not.toBeNull();
    expect(document.querySelector('.co-modal-title')?.textContent?.trim()).toBe('Edit Resource');
    expect(document.querySelector('.data-msg')?.textContent?.trim()).toBe('Hello modal');
    expect(document.querySelector('.input-tag')?.textContent?.trim()).toBe('v1.8.1');

    const hostEl = document.querySelector('co-modal-host') as HTMLElement;
    expect(hostEl.style.getPropertyValue('--co-modal-radius')).toBe('14px');

    ref.updateTitle('Updated Title');
    expect(ref.title()).toBe('Updated Title');

    // Busy blocks close
    ref.setBusy(true);
    ref.close('blocked');
    await Promise.resolve();
    expect(modals.openCount()).toBe(1);

    // beforeClose guard returning false blocks close
    ref.setBusy(false);
    ref.close('still-blocked');
    await Promise.resolve();
    expect(modals.openCount()).toBe(1);

    // Allow close and trigger component save()
    allowClose = true;
    const closedPromise = ref.afterClosed();
    ref.componentInstance!.save();
    const result = await closedPromise;
    expect(result).toBe('saved:v1.8.1');
    expect(modals.openCount()).toBe(0);
    expect(modals.hasOpenModals()).toBe(false);
  });

  it('opens an inline TemplateRef via openTemplate() and resolves its close value', async () => {
    TestBed.configureTestingModule({
      imports: [TestTemplateHost],
    });

    const hostFixture = TestBed.createComponent(TestTemplateHost);
    hostFixture.detectChanges();

    const modals = TestBed.inject(CoModalService);
    const ref = modals.openTemplate(hostFixture.componentInstance.tpl, {
      title: 'Template Modal',
      data: { name: 'C. O. Company' },
    });

    expect(document.querySelector('.tpl-name')?.textContent?.trim()).toBe('C. O. Company');

    const closedPromise = ref.afterClosed();
    const btn = document.querySelector('.tpl-done') as HTMLButtonElement;
    btn.click();

    expect(await closedPromise).toBe('tpl-ok');
  });

  it('supports confirm(), CoConfirmDialogService, alert(), and validated prompt()', async () => {
    TestBed.configureTestingModule({
      providers: [provideCoAngular({ modal: { position: 'top', backdropBlur: false } })],
    });

    const modals = TestBed.inject(CoModalService);
    const confirmSvc = TestBed.inject(CoConfirmDialogService);

    // 1. Confirm via CoConfirmDialogService (delegates to CoModalService)
    const confirmPromise = confirmSvc.confirm({
      title: 'Delete record?',
      message: 'This action cannot be undone.',
      destructive: true,
      confirmText: 'Delete',
      cancelText: 'Keep',
    });
    expect(document.querySelector('.co-modal-dialog-panel--top')).not.toBeNull();
    const buttons = Array.from(document.querySelectorAll('.co-confirm-actions button'));
    (buttons[1] as HTMLButtonElement).click();
    expect(await confirmPromise).toBe(true);

    // 2. Alert
    const alertPromise = modals.alert({
      title: 'Published',
      message: 'Release is live.',
      variant: 'success',
      confirmText: 'Got it',
    });
    const alertBtn = document.querySelector('.co-alert-modal-actions button') as HTMLButtonElement;
    alertBtn.click();
    await alertPromise;

    // 3. Prompt with validation
    const promptPromise = modals.prompt({
      title: 'Rename project',
      label: 'Project name',
      required: true,
      validator: (val) => (val.length < 3 ? 'Min 3 chars' : null),
    });

    const inputEl = document.querySelector('#co-prompt-input') as HTMLInputElement;
    const formEl = document.querySelector('.co-prompt-form') as HTMLFormElement;

    // Submit empty -> stays open with error
    formEl.dispatchEvent(new Event('submit', { cancelable: true }));
    await Promise.resolve();
    expect(modals.openCount()).toBe(1);

    // Enter valid name and submit
    inputEl.value = 'StreamFlow';
    inputEl.dispatchEvent(new Event('input'));
    formEl.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(await promptPromise).toBe('StreamFlow');
    expect(modals.openCount()).toBe(0);
  });
});
