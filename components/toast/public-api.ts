import { CoColorDirective } from '@co-company/angular/directives';
import {
  Component,
  computed,
  inject,
  Injectable,
  makeEnvironmentProviders,
  signal,
  type EnvironmentProviders,
} from '@angular/core';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBar,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import {
  CO_TOAST_CONFIG,
  type CoToastConfig,
  type DetailedToastData,
  type MaterialIcon,
  type SimpleToastData,
  type ToastAction,
  type ToastAppearance,
  type ToastPosition,
  type ToastServiceDetail,
  type ToastVariant,
} from '@co-company/angular';
import { CoButton, CoIcon } from '@co-company/angular/components/ui';

export { CO_TOAST_CONFIG, type CoToastConfig, type ToastAppearance };

/** Provides global default configuration for `CoToastService`. */
export function provideCoToast(config: CoToastConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CO_TOAST_CONFIG, useValue: config }]);
}

const VARIANT_ICON: Readonly<Record<ToastVariant, MaterialIcon>> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

const DEFAULT_POSITION: ToastPosition = { horizontal: 'end', vertical: 'top' };

const SHARED_TOAST_STYLES = `
  .co-toast-variant--info { --co-toast-accent: var(--co-status-info, #1652cc); }
  .co-toast-variant--success { --co-toast-accent: var(--co-status-success, #15803d); }
  .co-toast-variant--warning { --co-toast-accent: var(--co-status-warning, #b45309); }
  .co-toast-variant--error { --co-toast-accent: var(--co-status-error, #c91d26); }

  .co-toast-surface {
    box-sizing: border-box;
    border-radius: var(--co-toast-radius, var(--co-radius-md, 6px));
    background: var(--co-toast-bg, var(--co-surface-layer-1, #ffffff));
    color: var(--co-toast-text, var(--co-text-primary, #1d1d1b));
    border: 1px solid var(--co-toast-border, var(--co-border-subtle, #deded9));
    box-shadow: var(--co-toast-shadow, var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.14)));
    font-family: var(--co-toast-font, var(--co-font-sans, system-ui, sans-serif));
  }
  .co-toast-appearance--accent-left {
    border-left: var(--co-toast-border-left-width, 4px) solid var(--co-toast-accent, var(--co-status-info, #1652cc));
  }
  .co-toast-appearance--soft {
    background: color-mix(in srgb, var(--co-toast-accent) 13%, var(--co-toast-bg, var(--co-surface-layer-1, #ffffff)));
    border-color: color-mix(in srgb, var(--co-toast-accent) 30%, transparent);
  }
  .co-toast-appearance--minimal {
    background: var(--co-toast-bg, var(--co-surface-layer-1, #ffffff));
    border-color: var(--co-toast-border, var(--co-border-subtle, #deded9));
  }
  .co-toast-appearance--solid {
    background: var(--co-toast-accent, var(--co-status-info, #1652cc));
    border-color: transparent;
    color: light-dark(#ffffff, #141413);
    --co-toast-text: light-dark(#ffffff, #141413);
    --co-toast-muted: color-mix(in srgb, light-dark(#ffffff, #141413) 86%, transparent);
    --co-toast-helper: color-mix(in srgb, light-dark(#ffffff, #141413) 74%, transparent);
    --co-btn-text: light-dark(#ffffff, #141413);
    --co-btn-hover-bg: color-mix(in srgb, light-dark(#ffffff, #141413) 16%, transparent);
  }
  .co-toast-appearance--solid .co-toast-icon {
    --co-icon-color: currentColor;
  }
`;

@Component({
  selector: 'co-simple-toast',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoIcon],
  template: `
    <div [class]="hostClasses()" [style]="data.tokens ?? null" role="status">
      <co-icon
        class="co-toast-icon"
        [icon]="icon()"
        size="1.25rem"
        [color]="appearance() === 'solid' ? 'currentColor' : 'var(--co-toast-accent)'"
      />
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
    SHARED_TOAST_STYLES,
    `
      .co-toast {
        display: flex;
        align-items: center;
        gap: 0.625rem;
        padding: var(--co-toast-padding, 0.625rem 0.75rem 0.625rem 1rem);
        min-width: var(--co-toast-min-width, 260px);
        max-width: var(--co-toast-max-width, 440px);
      }
      .co-toast-msg {
        flex: 1;
        font-size: 0.875rem;
        line-height: 1.4;
      }
    `,
  ],
})
export class CoSimpleToast {
  readonly data = inject<SimpleToastData>(MAT_SNACK_BAR_DATA);
  readonly snackBarRef = inject(MatSnackBarRef<CoSimpleToast>);
  protected readonly icon = computed(() => VARIANT_ICON[this.data.variant]);
  protected readonly appearance = computed<ToastAppearance>(
    () => this.data.appearance ?? 'accent-left',
  );
  protected readonly hostClasses = computed(
    () =>
      `co-toast co-toast-surface co-toast--${this.data.variant} co-toast-variant--${this.data.variant} co-toast-appearance--${this.appearance()}`,
  );
}

@Component({
  selector: 'co-detailed-toast',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoButton, CoIcon],
  template: `
    <div [class]="hostClasses()" [style]="data.tokens ?? null">
      <div class="co-dt-header">
        <co-icon
          class="co-toast-icon"
          [icon]="icon()"
          size="1.25rem"
          [color]="appearance() === 'solid' ? 'currentColor' : 'var(--co-toast-accent)'"
        />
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
    SHARED_TOAST_STYLES,
    `
      .co-detailed-toast {
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        padding: 0.75rem 0.875rem;
        min-width: min(300px, calc(100vw - 2rem));
        max-width: var(--co-toast-max-width, 460px);
      }
      .co-dt-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .co-dt-title {
        flex: 1;
        font-size: 0.9rem;
      }
      .co-dt-msg {
        margin: 0;
        font-size: 0.85rem;
        color: var(--co-toast-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-dt-source {
        font-size: 0.75rem;
        color: var(--co-toast-helper, var(--co-text-helper, #61615c));
      }
      .co-dt-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
        margin-top: 0.25rem;
      }
    `,
  ],
})
export class CoDetailedToast {
  readonly data = inject<DetailedToastData>(MAT_SNACK_BAR_DATA);
  readonly snackBarRef = inject(MatSnackBarRef<CoDetailedToast>);
  protected readonly expanded = signal<boolean>(true);
  protected readonly icon = computed(() => VARIANT_ICON[this.data.variant]);
  protected readonly appearance = computed<ToastAppearance>(
    () => this.data.appearance ?? 'accent-left',
  );
  protected readonly hostClasses = computed(
    () =>
      `co-detailed-toast co-toast-surface co-detailed-toast--${this.data.variant} co-toast-variant--${this.data.variant} co-toast-appearance--${this.appearance()}`,
  );

  protected runAction(action: ToastAction): void {
    action.callback();
    this.snackBarRef.dismiss();
  }
}

@Injectable({ providedIn: 'root' })
export class CoToastService {
  private readonly snackBar = inject(MatSnackBar);
  private readonly config = inject(CO_TOAST_CONFIG, { optional: true });

  simple(
    message: string,
    variant: ToastVariant = 'info',
    position?: ToastPosition,
    durationMs?: number,
    appearance?: ToastAppearance,
    options?: {
      readonly tokens?: Readonly<Record<string, string>>;
      readonly panelClass?: string | readonly string[];
    },
  ): MatSnackBarRef<CoSimpleToast> {
    const resolvedPos = position ?? this.config?.position ?? DEFAULT_POSITION;
    const resolvedDuration = durationMs ?? this.config?.durationMs ?? 5000;
    const resolvedAppearance = appearance ?? this.config?.appearance ?? 'accent-left';
    const extraClasses = options?.panelClass
      ? Array.isArray(options.panelClass)
        ? [...options.panelClass]
        : [options.panelClass]
      : [];

    return this.snackBar.openFromComponent(CoSimpleToast, {
      data: {
        message,
        variant,
        appearance: resolvedAppearance,
        ...(this.config?.closeAriaLabel ? { closeAriaLabel: this.config.closeAriaLabel } : {}),
        ...(options?.tokens ? { tokens: options.tokens } : {}),
      } satisfies SimpleToastData,
      duration: resolvedDuration,
      horizontalPosition: resolvedPos.horizontal,
      verticalPosition: resolvedPos.vertical,
      panelClass: ['co-toast-panel-reset', ...extraClasses],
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
      position,
      persistent = false,
      appearance,
      tokens,
      panelClass,
    } = config;
    const resolvedPos = position ?? this.config?.position ?? DEFAULT_POSITION;
    const resolvedDuration = this.config?.detailedDurationMs ?? 6000;
    const resolvedAppearance = appearance ?? this.config?.appearance ?? 'accent-left';
    const extraClasses = panelClass
      ? Array.isArray(panelClass)
        ? [...panelClass]
        : [panelClass]
      : [];

    return this.snackBar.openFromComponent(CoDetailedToast, {
      data: {
        title,
        message,
        source,
        variant,
        appearance: resolvedAppearance,
        expandable,
        actions: actions?.slice(0, 5),
        ...(this.config?.closeAriaLabel ? { closeAriaLabel: this.config.closeAriaLabel } : {}),
        ...(this.config?.sourcePrefix ? { sourcePrefix: this.config.sourcePrefix } : {}),
        ...(tokens ? { tokens } : {}),
      } satisfies DetailedToastData,
      duration: persistent ? undefined : resolvedDuration,
      horizontalPosition: resolvedPos.horizontal,
      verticalPosition: resolvedPos.vertical,
      panelClass: ['co-toast-panel-reset', ...extraClasses],
    });
  }
}
