import { CoColorDirective } from '@co-company/angular/directives';
import { Component, computed, inject, Injectable, signal } from '@angular/core';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBar,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import type {
  DetailedToastData,
  MaterialIcon,
  SimpleToastData,
  ToastAction,
  ToastPosition,
  ToastServiceDetail,
  ToastVariant,
} from '@co-company/angular';
import { CoButton, CoIcon } from '@co-company/angular/components/ui';

const VARIANT_ICON: Readonly<Record<ToastVariant, MaterialIcon>> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

const DEFAULT_POSITION: ToastPosition = { horizontal: 'end', vertical: 'top' };

@Component({
  selector: 'co-simple-toast',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoIcon],
  template: `
    <div class="co-toast" [class]="'co-toast co-toast--' + data.variant" role="status">
      <co-icon class="co-toast-icon" [icon]="icon()" size="1.25rem" color="var(--co-toast-accent)" />
      <span class="co-toast-msg">{{ data.message }}</span>
      <co-button
        variant="ghost"
        size="sm"
        icon="close"
        [iconOnly]="true"
        [rounded]="true"
        [ariaLabel]="data.closeAriaLabel || 'Close notification'"
        (clicked)="snackBarRef.dismiss()"
      />
    </div>
  `,
  styles: [
    `
      .co-toast {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        padding: 0.625rem 0.75rem 0.625rem 1rem;
        border-radius: var(--co-radius-md, 8px);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-left: 4px solid var(--co-toast-accent, var(--co-status-info, #0284c7));
        box-shadow: var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.14));
        min-width: 260px;
        max-width: 440px;
      }
      .co-toast--info { --co-toast-accent: var(--co-status-info, #0284c7); }
      .co-toast--success { --co-toast-accent: var(--co-status-success, #15803d); }
      .co-toast--warning { --co-toast-accent: var(--co-status-warning, #b45309); }
      .co-toast--error { --co-toast-accent: var(--co-status-error, #dc2626); }
      .co-toast-msg { flex: 1; font-size: 0.875rem; line-height: 1.4; }
    `,
  ],
})
export class CoSimpleToast {
  readonly data = inject<SimpleToastData>(MAT_SNACK_BAR_DATA);
  readonly snackBarRef = inject(MatSnackBarRef<CoSimpleToast>);
  protected readonly icon = computed(() => VARIANT_ICON[this.data.variant]);
}

@Component({
  selector: 'co-detailed-toast',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoIcon],
  template: `
    <div class="co-detailed-toast" [class]="'co-detailed-toast co-detailed-toast--' + data.variant">
      <div class="co-dt-header">
        <co-icon class="co-toast-icon" [icon]="icon()" size="1.25rem" color="var(--co-toast-accent)" />
        <strong class="co-dt-title">{{ data.title }}</strong>
        @if (data.expandable) {
          <co-button
            variant="ghost"
            size="sm"
            [icon]="expanded() ? 'expand_less' : 'expand_more'"
            [iconOnly]="true"
            [rounded]="true"
            ariaLabel="Toggle notification details"
            (clicked)="expanded.set(!expanded())"
          />
        }
        <co-button
          variant="ghost"
          size="sm"
          icon="close"
          [iconOnly]="true"
          [rounded]="true"
          [ariaLabel]="data.closeAriaLabel || 'Close notification'"
          (clicked)="snackBarRef.dismiss()"
        />
      </div>
      @if (!data.expandable || expanded()) {
        <p class="co-dt-msg">{{ data.message }}</p>
        @if (data.source) {
          <small class="co-dt-source">{{ data.sourcePrefix || 'Source:' }} {{ data.source }}</small>
        }
        @if (data.actions && data.actions.length > 0) {
          <div class="co-dt-actions">
            @for (act of data.actions; track act.label) {
              <co-button variant="ghost" size="sm" (clicked)="runAction(act)">
                {{ act.label }}
              </co-button>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      .co-detailed-toast {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        padding: 0.75rem 0.875rem;
        border-radius: var(--co-radius-md, 8px);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-left: 4px solid var(--co-toast-accent, var(--co-status-info, #0284c7));
        box-shadow: var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.14));
        min-width: 300px;
        max-width: 460px;
      }
      .co-detailed-toast--info { --co-toast-accent: var(--co-status-info, #0284c7); }
      .co-detailed-toast--success { --co-toast-accent: var(--co-status-success, #15803d); }
      .co-detailed-toast--warning { --co-toast-accent: var(--co-status-warning, #b45309); }
      .co-detailed-toast--error { --co-toast-accent: var(--co-status-error, #dc2626); }
      .co-dt-header { display: flex; align-items: center; gap: 0.5rem; }
      .co-dt-title { flex: 1; font-size: 0.9rem; }
      .co-dt-msg { margin: 0; font-size: 0.85rem; color: var(--co-text-secondary, #4a525a); }
      .co-dt-source { font-size: 0.75rem; color: var(--co-text-helper, #6b7280); }
      .co-dt-actions { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.25rem; }
    `,
  ],
})
export class CoDetailedToast {
  readonly data = inject<DetailedToastData>(MAT_SNACK_BAR_DATA);
  readonly snackBarRef = inject(MatSnackBarRef<CoDetailedToast>);
  protected readonly expanded = signal<boolean>(true);
  protected readonly icon = computed(() => VARIANT_ICON[this.data.variant]);

  protected runAction(action: ToastAction): void {
    action.callback();
    this.snackBarRef.dismiss();
  }
}

@Injectable({ providedIn: 'root' })
export class CoToastService {
  private readonly snackBar = inject(MatSnackBar);

  simple(
    message: string,
    variant: ToastVariant = 'info',
    position: ToastPosition = DEFAULT_POSITION,
    durationMs = 5000,
  ): MatSnackBarRef<CoSimpleToast> {
    return this.snackBar.openFromComponent(CoSimpleToast, {
      data: { message, variant } satisfies SimpleToastData,
      duration: durationMs,
      horizontalPosition: position.horizontal,
      verticalPosition: position.vertical,
      panelClass: ['co-toast-panel-reset'],
    });
  }

  detailed(config: ToastServiceDetail): MatSnackBarRef<CoDetailedToast> {
    const {
      title,
      message,
      source,
      actions,
      expandable = true,
      variant = 'info',
      position = DEFAULT_POSITION,
      persistent = false,
    } = config;
    return this.snackBar.openFromComponent(CoDetailedToast, {
      data: {
        title,
        message,
        source,
        variant,
        expandable,
        actions: actions?.slice(0, 5),
      } satisfies DetailedToastData,
      duration: persistent ? undefined : 6000,
      horizontalPosition: position.horizontal,
      verticalPosition: position.vertical,
      panelClass: ['co-toast-panel-reset'],
    });
  }
}
