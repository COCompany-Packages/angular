import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import {
  applyColorVarsToElement,
  CO_LABELS_CONFIG,
  type AlertModalData,
  type MaterialIcon,
  type PromptModalData,
  type ToastVariant,
} from '@co-company/angular';
import { CoButton } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoModalShell } from './modal-shell.component';
import { CO_MODAL_DATA, CoModalRef } from './modal.tokens';

const VARIANT_ICONS: Readonly<Record<ToastVariant, MaterialIcon>> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

/**
 * Standalone single-action alert modal (`<co-alert-modal>`) opened via `CoModalService.alert()`.
 */
@Component({
  selector: 'co-alert-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoButton, CoModalShell],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <co-modal-shell
      [class]="'co-alert-shell--' + resolvedVariant()"
      [title]="data.title"
      [icon]="resolvedIcon()"
      [showCloseButton]="true"
      (closed)="modalRef.close()"
    >
      <p class="co-alert-modal-msg">{{ data.message }}</p>
      <div coModalFooter class="co-alert-modal-actions">
        <co-button
          [variant]="resolvedVariant() === 'error' ? 'danger' : 'solid'"
          (clicked)="modalRef.close()"
        >
          {{ confirmText() }}
        </co-button>
      </div>
    </co-modal-shell>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
        width: 100%;
      }
      .co-alert-shell--info {
        --co-accent: var(--co-status-info, #1652cc);
      }
      .co-alert-shell--success {
        --co-accent: var(--co-status-success, #15803d);
      }
      .co-alert-shell--warning {
        --co-accent: var(--co-status-warning, #b45309);
      }
      .co-alert-shell--error {
        --co-accent: var(--co-status-error, #c91d26);
      }
      .co-alert-modal-msg {
        margin: 0;
        font-size: 0.92rem;
        line-height: 1.55;
        color: var(--co-modal-muted, var(--co-text-secondary, #4a4a46));
        overflow-wrap: anywhere;
      }
      .co-alert-modal-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoAlertModal {
  readonly modalRef = inject(CoModalRef<void, CoAlertModal>);
  readonly data = inject<AlertModalData>(CO_MODAL_DATA);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly resolvedVariant = computed<ToastVariant>(
    () => this.data.variant ?? 'info',
  );

  protected readonly resolvedIcon = computed<MaterialIcon>(
    () => this.data.icon ?? VARIANT_ICONS[this.resolvedVariant()],
  );

  protected readonly confirmText = computed(
    () =>
      this.data.confirmText ||
      this.labels?.modal?.confirmText ||
      this.labels?.common?.confirm ||
      'OK',
  );

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }
}

/**
 * Standalone text-input prompt modal (`<co-prompt-modal>`) opened via `CoModalService.prompt()`.
 */
@Component({
  selector: 'co-prompt-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoButton, CoModalShell],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <form class="co-prompt-form" (submit)="onSubmit($event)">
      <co-modal-shell
        [title]="data.title"
        [subtitle]="data.message"
        [showCloseButton]="true"
        (closed)="modalRef.close(null)"
      >
        <div class="co-prompt-field">
          @if (data.label) {
            <label class="co-prompt-label" for="co-prompt-input">{{ data.label }}</label>
          }
          <input
            id="co-prompt-input"
            class="co-prompt-input"
            [class.co-prompt-input--invalid]="!!errorMessage()"
            [type]="data.inputType ?? 'text'"
            [value]="value()"
            [placeholder]="data.placeholder ?? ''"
            [attr.aria-invalid]="errorMessage() ? 'true' : null"
            (input)="onInput($event)"
          />
          @if (errorMessage()) {
            <small class="co-prompt-error" role="alert">{{ errorMessage() }}</small>
          }
        </div>

        <div coModalFooter class="co-prompt-actions">
          <co-button variant="ghost" (clicked)="modalRef.close(null)">
            {{ cancelText() }}
          </co-button>
          <co-button variant="solid" type="submit">
            {{ confirmText() }}
          </co-button>
        </div>
      </co-modal-shell>
    </form>
  `,
  styles: [
    `
      :host,
      .co-prompt-form {
        display: flex;
        flex-direction: column;
        min-width: 0;
        width: 100%;
      }
      .co-prompt-field {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }
      .co-prompt-label {
        font-size: 0.84rem;
        font-weight: 500;
        color: var(--co-modal-text, var(--co-text-primary, #1d1d1b));
      }
      .co-prompt-input {
        width: 100%;
        box-sizing: border-box;
        height: 40px;
        padding: 0 0.85rem;
        border-radius: var(--co-form-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-form-border, var(--co-border-subtle, #deded9));
        background: var(--co-form-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-form-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.9rem;
        transition: border-color 140ms ease, box-shadow 140ms ease;
      }
      .co-prompt-input:focus {
        outline: none;
        border-color: var(--co-accent, #1652cc);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--co-accent, #1652cc) 22%, transparent);
      }
      .co-prompt-input--invalid {
        border-color: var(--co-status-error, #c91d26);
      }
      .co-prompt-error {
        font-size: 0.78rem;
        color: var(--co-status-error, #c91d26);
      }
      .co-prompt-actions {
        display: inline-flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoPromptModal {
  readonly modalRef = inject(CoModalRef<string | null, CoPromptModal>);
  readonly data = inject<PromptModalData>(CO_MODAL_DATA);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly value = signal<string>(this.data.initialValue ?? '');
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly cancelText = computed(
    () =>
      this.data.cancelText ||
      this.labels?.modal?.cancelText ||
      this.labels?.common?.cancel ||
      'Cancel',
  );

  protected readonly confirmText = computed(
    () =>
      this.data.confirmText ||
      this.labels?.modal?.confirmText ||
      this.labels?.common?.confirm ||
      'Confirm',
  );

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    if (this.errorMessage()) {
      this.errorMessage.set(null);
    }
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const current = this.value();
    if (this.data.required && current.trim().length === 0) {
      this.errorMessage.set('This field is required.');
      return;
    }
    if (this.data.validator) {
      const err = this.data.validator(current);
      if (err) {
        this.errorMessage.set(err);
        return;
      }
    }
    this.modalRef.close(current);
  }
}
