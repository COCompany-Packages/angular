import { ChangeDetectionStrategy, Component, computed, inject, input, model, output, signal } from '@angular/core';
import { CO_LABELS_CONFIG, type MaterialIcon } from '@co-company/angular';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoButton } from './button.component';
import { CoIcon } from './icon.component';

export type CoAlertVariant = 'info' | 'success' | 'warning' | 'error' | 'neutral' | 'accent';
export type CoAlertMode = 'simple' | 'detailed';

const DEFAULT_ALERT_ICON: Readonly<Record<CoAlertVariant, MaterialIcon>> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
  neutral: 'notifications',
  accent: 'auto_awesome',
};

/**
 * Inline semantic Alert / Banner component (`co-alert`) supporting `simple` (compact single-line)
 * and `detailed` (title, description, smooth collapsible details, CTA buttons, and dismiss)
 * modes across `info`, `success`, `warning`, `error`, and `neutral` variants.
 */
@Component({
  selector: 'co-alert',
  standalone: true,
  imports: [CoButton, CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  host: { '[attr.title]': 'null' },
  template: `
    @if (!dismissed()) {
      <section
        class="co-alert"
        [class]="'co-alert co-alert--' + variant() + ' co-alert--' + mode() + (dismissible() ? ' co-alert--dismissible' : '')"
        [style.--co-alert-accent]="customColor() || null"
        [style.--co-alert-bg]="customBgStyle()"
        [style.--co-alert-border]="customBorderStyle()"
        [attr.role]="variant() === 'error' || variant() === 'warning' ? 'alert' : 'status'"
        aria-live="polite"
      >
        <div class="co-alert-icon" aria-hidden="true">
          <co-icon [icon]="resolvedIcon()" [size]="mode() === 'simple' ? '1.15rem' : '1.35rem'" />
        </div>

        <div class="co-alert-content">
          @if (mode() === 'detailed' && title()) {
            <strong class="co-alert-title">{{ title() }}</strong>
          }
          @if (message()) {
            <p class="co-alert-message">{{ message() }}</p>
          }
          <ng-content />

          @if (mode() === 'detailed' && details()) {
            <div class="co-alert-details-wrap">
              <button
                type="button"
                class="co-alert-details-toggle"
                [class.co-alert-details-toggle--open]="detailsExpanded()"
                [attr.aria-expanded]="detailsExpanded()"
                (click)="detailsExpanded.set(!detailsExpanded())"
              >
                <span>{{ detailsExpanded() ? resolvedHideDetailsLabel() : resolvedShowDetailsLabel() }}</span>
                <span class="co-alert-chevron" aria-hidden="true">
                  <co-icon icon="expand_more" size="1rem" />
                </span>
              </button>
              <div
                class="co-alert-details-collapse"
                [class.co-alert-details-collapse--open]="detailsExpanded()"
                [attr.aria-hidden]="!detailsExpanded()"
              >
                <div class="co-alert-details-inner">
                  @if (detailsExpanded()) {
                    <p class="co-alert-details">{{ details() }}</p>
                  }
                </div>
              </div>
            </div>
          }
        </div>

        <div class="co-alert-actions">
          @if (secondaryActionLabel()) {
            <co-button
              class="co-alert-btn co-alert-btn--secondary"
              variant="outline"
              size="sm"
              shape="pill"
              (clicked)="secondaryActionClick.emit()"
            >
              {{ secondaryActionLabel() }}
            </co-button>
          }
          @if (actionLabel()) {
            <co-button
              class="co-alert-btn co-alert-btn--primary"
              variant="solid"
              size="sm"
              shape="pill"
              (clicked)="actionClick.emit()"
            >
              {{ actionLabel() }}
            </co-button>
          }
          <ng-content select="[coAlertActions]" />
          @if (dismissible()) {
            <co-button
              class="co-alert-close"
              variant="ghost"
              size="sm"
              shape="circle"
              icon="close"
              [ariaLabel]="resolvedCloseAriaLabel()"
              (clicked)="dismiss()"
            />
          }
        </div>
      </section>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-alert;
      }
      .co-alert {
        position: relative;
        box-sizing: border-box;
        width: 100%;
        display: flex;
        align-items: center;
        gap: var(--co-space-3, 0.75rem);
        padding: 0.85rem 1.1rem;
        border-radius: var(--co-alert-radius, var(--co-radius-lg, 10px));
        border: 1px solid var(--co-alert-border, transparent);
        background: var(--co-alert-bg, var(--co-status-info-bg, #e8effc));
        color: var(--co-alert-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-alert-font, var(--co-font-sans, system-ui, sans-serif));
        animation: co-alert-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-alert--simple {
        padding: 0.6rem 0.95rem;
      }
      .co-alert--detailed .co-alert-icon {
        align-self: flex-start;
        margin-top: 0.1rem;
      }
      .co-alert--info {
        --co-alert-bg: var(--co-status-info-bg, #e8effc);
        --co-alert-accent: var(--co-status-info, #1652cc);
        --co-alert-border: color-mix(in srgb, var(--co-status-info, #1652cc) 22%, transparent);
      }
      .co-alert--success {
        --co-alert-bg: var(--co-status-success-bg, #dcfce7);
        --co-alert-accent: var(--co-status-success, #15803d);
        --co-alert-border: color-mix(in srgb, var(--co-status-success, #15803d) 24%, transparent);
      }
      .co-alert--warning {
        --co-alert-bg: var(--co-status-warning-bg, #fef3c7);
        --co-alert-accent: var(--co-status-warning, #b45309);
        --co-alert-border: color-mix(in srgb, var(--co-status-warning, #b45309) 28%, transparent);
      }
      .co-alert--error {
        --co-alert-bg: var(--co-status-error-bg, #fdecec);
        --co-alert-accent: var(--co-status-error, #c91d26);
        --co-alert-border: color-mix(in srgb, var(--co-status-error, #c91d26) 26%, transparent);
      }
      .co-alert--neutral {
        --co-alert-bg: var(--co-surface-layer-2, #ecece9);
        --co-alert-accent: var(--co-text-secondary, #4a4a46);
        --co-alert-border: var(--co-border-subtle, #deded9);
      }
      .co-alert--accent {
        --co-alert-bg: var(--co-accent-subtle, rgba(22, 82, 204, 0.14));
        --co-alert-accent: var(--co-accent, #1652cc);
        --co-alert-border: color-mix(in srgb, var(--co-accent, #1652cc) 26%, transparent);
      }
      .co-alert-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--co-alert-accent, var(--co-accent, #1652cc));
        flex-shrink: 0;
      }
      .co-alert-content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .co-alert-title {
        font-size: var(--co-font-size-sm, 0.875rem);
        font-weight: var(--co-font-weight-semibold, 600);
        line-height: 1.35;
        color: var(--co-alert-text, var(--co-text-primary, #1d1d1b));
      }
      .co-alert-message {
        margin: 0;
        font-size: 0.825rem;
        font-weight: var(--co-font-weight-regular, 400);
        line-height: 1.45;
        color: var(--co-alert-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-alert--simple .co-alert-message {
        color: var(--co-alert-text, var(--co-text-primary, #1d1d1b));
      }
      .co-alert-details-wrap {
        margin-top: 0.25rem;
      }
      .co-alert-details-toggle {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        border: 0;
        background: transparent;
        padding: 0;
        color: var(--co-alert-accent, var(--co-accent, #1652cc));
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 500;
        cursor: pointer;
      }
      .co-alert-details-toggle > span:first-child {
        display: inline-block;
        line-height: 1.25;
      }
      .co-alert-details-toggle:hover {
        text-decoration: underline;
      }
      .co-alert-chevron {
        display: inline-flex;
        align-items: center;
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-alert-details-toggle--open .co-alert-chevron {
        transform: rotate(180deg);
      }
      .co-alert-details-collapse {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        transition:
          grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 200ms ease;
      }
      .co-alert-details-collapse--open {
        grid-template-rows: 1fr;
        opacity: 1;
      }
      .co-alert-details-inner {
        overflow: hidden;
      }
      .co-alert-details {
        margin: 0.4rem 0 0;
        padding: 0.55rem 0.7rem;
        border-radius: var(--co-radius-sm, 4px);
        background: color-mix(in srgb, var(--co-surface-layer-1, #ffffff) 65%, transparent);
        font-size: 0.78rem;
        line-height: 1.45;
        color: var(--co-alert-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-alert-actions {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
        flex-shrink: 0;
      }
      .co-alert-btn {
        --co-btn-accent: var(--co-alert-accent, var(--co-accent, #1652cc));
      }
      .co-alert-btn--secondary {
        --co-btn-bg: transparent;
        --co-btn-border: color-mix(in srgb, var(--co-alert-accent, #1652cc) 40%, transparent);
        --co-btn-text: var(--co-alert-accent, var(--co-accent, #1652cc));
        --co-btn-hover-bg: color-mix(in srgb, var(--co-alert-accent, #1652cc) 10%, transparent);
      }
      .co-alert-close {
        --co-btn-text: var(--co-alert-accent, var(--co-text-secondary, #4a4a46));
        --co-btn-hover-bg: color-mix(in srgb, var(--co-alert-accent, #1652cc) 14%, transparent);
      }
      @keyframes co-alert-in {
        from {
          opacity: 0;
          transform: translate3d(0, -6px, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @container co-alert (max-width: 640px) {
        .co-alert {
          flex-wrap: wrap;
          align-items: flex-start;
          padding: 0.85rem 0.95rem;
        }
        .co-alert--simple {
          padding: 0.65rem 0.85rem;
        }
        .co-alert--dismissible .co-alert-content {
          padding-right: 2rem;
        }
        .co-alert-actions {
          width: 100%;
          box-sizing: border-box;
          flex-shrink: 1;
          justify-content: flex-start;
          padding-left: calc(1.35rem + var(--co-space-3, 0.75rem));
        }
        .co-alert--simple .co-alert-actions {
          padding-left: calc(1.15rem + var(--co-space-3, 0.75rem));
        }
        .co-alert-close {
          position: absolute;
          top: 0.55rem;
          right: 0.55rem;
        }
      }
      @container co-alert (max-width: 420px) {
        .co-alert-actions,
        .co-alert--simple .co-alert-actions {
          padding-left: 0;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-alert {
          animation: none;
        }
        .co-alert-details-collapse,
        .co-alert-chevron {
          transition: none;
        }
      }
    `,
  ],
})
export class CoAlert {
  protected readonly colorDir = inject(CoColorDirective);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly variant = input<CoAlertVariant>('info');
  readonly mode = input<CoAlertMode>('detailed');
  readonly title = input<string>('');
  readonly message = input<string>('');
  readonly details = input<string>('');
  readonly icon = input<MaterialIcon | null>(null);
  readonly actionLabel = input<string>('');
  readonly secondaryActionLabel = input<string>('');
  readonly dismissible = input<boolean>(false);
  readonly dismissed = model<boolean>(false);
  readonly showDetailsLabel = input<string | undefined>(undefined);
  readonly hideDetailsLabel = input<string | undefined>(undefined);
  readonly closeAriaLabel = input<string | undefined>(undefined);

  protected readonly resolvedShowDetailsLabel = computed(
    () => this.showDetailsLabel() ?? this.labels?.alert?.showDetails ?? 'Show details',
  );
  protected readonly resolvedHideDetailsLabel = computed(
    () => this.hideDetailsLabel() ?? this.labels?.alert?.hideDetails ?? 'Hide details',
  );
  protected readonly resolvedCloseAriaLabel = computed(
    () =>
      this.closeAriaLabel() ??
      this.labels?.alert?.closeAriaLabel ??
      this.labels?.common?.close ??
      'Dismiss alert',
  );

  readonly actionClick = output<void>();
  readonly secondaryActionClick = output<void>();
  readonly closed = output<void>();

  protected readonly detailsExpanded = signal<boolean>(false);

  protected readonly customColor = computed(() =>
    this.variant() === 'error' ? null : this.colorDir.resolvedColor(),
  );
  protected readonly customBgStyle = computed(() => {
    const c = this.customColor();
    return c ? `color-mix(in srgb, ${c} 15%, transparent)` : null;
  });
  protected readonly customBorderStyle = computed(() => {
    const c = this.customColor();
    return c ? `color-mix(in srgb, ${c} 28%, transparent)` : null;
  });

  protected readonly resolvedIcon = computed<MaterialIcon>(
    () => this.icon() ?? DEFAULT_ALERT_ICON[this.variant()],
  );

  protected dismiss(): void {
    this.dismissed.set(true);
    this.closed.emit();
  }
}
