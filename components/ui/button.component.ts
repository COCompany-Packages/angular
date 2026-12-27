import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { type BadgeVariant, type MaterialIcon } from '@co-company/angular';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoBadge, type CoBadgeShape } from './badge.component';
import { CoIcon } from './icon.component';

export type CoButtonVariant = 'solid' | 'outline' | 'soft' | 'ghost' | 'danger';
export type CoButtonSize = 'sm' | 'md' | 'lg';
export type CoButtonShape = 'default' | 'rounded' | 'pill' | 'circle';

/**
 * Institutional standalone button (`co-button`) supporting variants, sizes, leading/trailing icons,
 * icon-only mode, inline loading spinner, custom accent override, and smooth press micro-animation.
 */
@Component({
  selector: 'co-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoBadge, CoIcon],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  host: {
    '[class.co-btn-host--full]': 'fullWidth()',
  },
  template: `
    <button
      class="co-btn"
      [attr.type]="type()"
      [class.co-btn--solid]="variant() === 'solid'"
      [class.co-btn--outline]="variant() === 'outline'"
      [class.co-btn--soft]="variant() === 'soft'"
      [class.co-btn--ghost]="variant() === 'ghost'"
      [class.co-btn--danger]="variant() === 'danger'"
      [class.co-btn--sm]="size() === 'sm'"
      [class.co-btn--md]="size() === 'md'"
      [class.co-btn--lg]="size() === 'lg'"
      [class.co-btn--icon-only]="isIconOnly()"
      [class.co-btn--full]="fullWidth()"
      [class.co-btn--rounded]="resolvedShape() === 'rounded'"
      [class.co-btn--pill]="resolvedShape() === 'pill'"
      [class.co-btn--circle]="resolvedShape() === 'circle'"
      [class.co-btn--loading]="loading()"
      [style.--co-btn-accent]="customColor()"
      [disabled]="disabled() || loading()"
      [attr.aria-busy]="loading() || null"
      [attr.aria-label]="ariaLabel() || null"
      (click)="handleClick($event)"
    >
      @if (loading()) {
        <span class="co-btn-spinner" aria-hidden="true"></span>
      } @else if (icon() && iconPosition() === 'start') {
        <co-icon class="co-btn-icon" [icon]="icon()!" [size]="iconSize()" />
      }
      @if (!isIconOnly()) {
        <span class="co-btn-label"><ng-content /></span>
      }
      @if (!isIconOnly() && badge()) {
        <co-badge
          class="co-btn-badge"
          [text]="badge()!"
          [variant]="badgeVariant()"
          [color]="badgeColor()"
          [shape]="badgeShape()"
          size="sm"
          [bordered]="badgeBordered()"
        />
      }
      @if (!isIconOnly() && shortcut()) {
        <co-badge
          class="co-btn-shortcut"
          [text]="shortcut()!"
          variant="neutral"
          shape="rounded"
          size="sm"
          [bordered]="true"
          [monospace]="true"
        />
      }
      @if (!loading() && icon() && iconPosition() === 'end' && !isIconOnly()) {
        <co-icon class="co-btn-icon" [icon]="icon()!" [size]="iconSize()" />
      }
    </button>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
        font-family: var(--co-btn-font, var(--co-font-sans, system-ui, sans-serif));
      }
      :host(.co-btn-host--full) {
        display: flex;
        width: 100%;
      }
      .co-btn {
        box-sizing: border-box;
        appearance: none;
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        border: 1px solid transparent;
        border-radius: var(--co-btn-radius, var(--co-radius-md, 6px));
        font-family: inherit;
        font-weight: 500;
        line-height: 1.25;
        white-space: nowrap;
        text-decoration: none;
        cursor: pointer;
        user-select: none;
        --_accent: var(--co-btn-accent, var(--co-accent, #1652cc));
        transition:
          background 160ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 160ms cubic-bezier(0.22, 1, 0.36, 1),
          color 160ms ease,
          box-shadow 160ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-btn:active:not(:disabled) {
        transform: scale(0.975);
      }
      .co-btn:focus-visible {
        outline: 2px solid var(--_accent);
        outline-offset: 2px;
      }
      .co-btn:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .co-btn--full {
        width: 100%;
      }
      .co-btn--rounded {
        border-radius: var(--co-radius-lg, 12px);
      }
      .co-btn--pill {
        border-radius: var(--co-radius-pill, 9999px);
      }
      .co-btn--circle {
        border-radius: 50%;
        padding: 0;
        aspect-ratio: 1;
      }
      /* Sizes */
      .co-btn--sm {
        height: 32px;
        padding: 0 0.72rem;
        font-size: 0.8rem;
      }
      .co-btn--md {
        height: 38px;
        padding: 0 1rem;
        font-size: 0.875rem;
      }
      .co-btn--lg {
        height: 44px;
        padding: 0 1.25rem;
        font-size: 0.95rem;
      }
      .co-btn--icon-only.co-btn--sm {
        width: 32px;
        padding: 0;
      }
      .co-btn--icon-only.co-btn--md {
        width: 38px;
        padding: 0;
      }
      .co-btn--icon-only.co-btn--lg {
        width: 44px;
        padding: 0;
      }
      /* Variants */
      .co-btn--solid {
        background: var(--co-btn-bg, var(--_accent));
        border-color: var(--co-btn-border, var(--_accent));
        color: var(--co-btn-text, var(--co-accent-contrast, #f6f6f6));
      }
      .co-btn--solid:hover:not(:disabled) {
        background: var(
          --co-btn-hover-bg,
          color-mix(in srgb, var(--_accent) 86%, light-dark(#000000, #ffffff))
        );
        box-shadow: var(--co-shadow-sm, 0 2px 8px rgba(0, 0, 0, 0.14));
      }
      .co-btn--outline {
        background: var(--co-btn-bg, var(--co-surface-layer-1, #ffffff));
        border-color: var(--co-btn-border, var(--co-border-subtle, #deded9));
        color: var(--co-btn-text, var(--co-text-primary, #1d1d1b));
      }
      .co-btn--outline:hover:not(:disabled) {
        background: var(--co-btn-hover-bg, var(--co-surface-layer-2, #ecece9));
        border-color: var(--_accent);
        color: var(--_accent);
      }
      .co-btn--soft {
        background: var(--co-btn-bg, color-mix(in srgb, var(--_accent) 15%, transparent));
        border-color: var(--co-btn-border, color-mix(in srgb, var(--_accent) 26%, transparent));
        color: var(--co-btn-text, var(--_accent));
      }
      .co-btn--soft:hover:not(:disabled) {
        background: var(--co-btn-hover-bg, color-mix(in srgb, var(--_accent) 23%, transparent));
      }
      .co-btn--ghost {
        background: transparent;
        border-color: transparent;
        color: var(--co-btn-text, var(--co-text-primary, #1d1d1b));
      }
      .co-btn--ghost:hover:not(:disabled) {
        background: var(--co-btn-hover-bg, var(--co-surface-layer-2, #ecece9));
      }
      .co-btn--danger {
        background: var(--co-status-error, #c91d26);
        border-color: var(--co-status-error, #c91d26);
        color: #ffffff;
      }
      .co-btn--danger:hover:not(:disabled) {
        background: color-mix(in srgb, var(--co-status-error, #c91d26) 86%, #000000);
        box-shadow: var(--co-shadow-sm, 0 2px 8px rgba(0, 0, 0, 0.14));
      }
      .co-btn-label {
        display: inline-block;
        line-height: 1;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      .co-btn-badge,
      .co-btn-shortcut {
        margin-left: 0.1rem;
      }
      /* Synchronize trailing CoBadge & shortcut chips with parent button hover state */
      .co-btn--outline:hover:not(:disabled) .co-btn-shortcut,
      .co-btn--soft:hover:not(:disabled) .co-btn-shortcut,
      .co-btn--ghost:hover:not(:disabled) .co-btn-shortcut {
        --co-badge-color: var(--_accent);
        --co-badge-bg: color-mix(in srgb, var(--_accent) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--_accent) 50%, transparent);
      }
      .co-btn--outline:hover:not(:disabled) .co-btn-badge,
      .co-btn--soft:hover:not(:disabled) .co-btn-badge,
      .co-btn--ghost:hover:not(:disabled) .co-btn-badge {
        --co-badge-border: color-mix(in srgb, var(--_accent) 45%, transparent);
        filter: brightness(1.1);
      }
      .co-btn--solid .co-btn-shortcut,
      .co-btn--danger .co-btn-shortcut {
        --co-badge-color: currentColor;
        --co-badge-bg: color-mix(in srgb, currentColor 14%, transparent);
        --co-badge-border: color-mix(in srgb, currentColor 32%, transparent);
      }
      .co-btn--solid:hover:not(:disabled) .co-btn-shortcut,
      .co-btn--danger:hover:not(:disabled) .co-btn-shortcut {
        --co-badge-bg: color-mix(in srgb, currentColor 22%, transparent);
        --co-badge-border: color-mix(in srgb, currentColor 50%, transparent);
      }
      .co-btn-icon {
        flex-shrink: 0;
      }
      .co-btn-spinner {
        width: 0.95em;
        height: 0.95em;
        border: 2px solid color-mix(in srgb, currentColor 30%, transparent);
        border-top-color: currentColor;
        border-radius: 9999px;
        animation: co-btn-spin 650ms linear infinite;
        flex-shrink: 0;
      }
      @keyframes co-btn-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-btn {
          transition: none;
        }
        .co-btn-spinner {
          animation-duration: 1.5s;
        }
      }
    `,
  ],
})
export class CoButton {
  protected readonly colorDir = inject(CoColorDirective);

  readonly variant = input<CoButtonVariant>('solid');
  readonly size = input<CoButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly icon = input<MaterialIcon | null>(null);
  readonly iconPosition = input<'start' | 'end'>('start');
  readonly iconOnly = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
  /** Shape preset: `'default'`, `'rounded'` (soft corners), `'pill'` (capsule), or `'circle'` (1:1 circular icon button). */
  readonly shape = input<CoButtonShape>('default');
  /** Shorthand for `shape="pill"` (or `shape="circle"` when `iconOnly` is true). */
  readonly rounded = input<boolean>(false);
  readonly ariaLabel = input<string>('');
  /** Optional trailing `CoBadge` text rendered inside the button (e.g. counters or status tags). */
  readonly badge = input<string | null>(null);
  readonly badgeVariant = input<BadgeVariant>('neutral');
  readonly badgeColor = input<string | null>(null);
  readonly badgeShape = input<CoBadgeShape>('pill');
  readonly badgeBordered = input<boolean>(false);
  /** Optional keyboard shortcut rendered as a rounded monospace `CoBadge` (e.g. `'Ctrl+K'`). */
  readonly shortcut = input<string | null>(null);

  readonly clicked = output<MouseEvent>();

  protected readonly customColor = computed(() => this.colorDir.resolvedColor());
  protected readonly isIconOnly = computed(() => this.iconOnly() || this.shape() === 'circle');
  protected readonly resolvedShape = computed<CoButtonShape>(() => {
    if (this.shape() !== 'default') return this.shape();
    if (this.rounded()) return this.iconOnly() ? 'circle' : 'pill';
    return 'default';
  });

  protected readonly iconSize = computed(() => {
    switch (this.size()) {
      case 'sm':
        return '1rem';
      case 'lg':
        return '1.25rem';
      default:
        return '1.1rem';
    }
  });

  protected handleClick(event: MouseEvent): void {
    if (this.disabled() || this.loading()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.clicked.emit(event);
  }
}
