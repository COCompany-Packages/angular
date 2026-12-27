import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { type BadgeVariant, type MaterialIcon } from '@co-company/angular';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoIcon } from './icon.component';

export type CoBadgeShape = 'pill' | 'rounded' | 'square';
export type CoBadgeSize = 'sm' | 'md';

/**
 * Compact semantic status & shortcut badge (`co-badge`) with optional animated pulse dot,
 * optically aligned leading icon, custom color override, smooth hover transitions,
 * and configurable pill / rounded / square shapes.
 */
@Component({
  selector: 'co-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <span
      class="co-badge"
      [class]="'co-badge co-badge--' + variant() + ' co-badge--' + shape() + ' co-badge--' + size()"
      [class.co-badge--bordered]="bordered()"
      [class.co-badge--mono]="monospace()"
      [class.co-badge--interactive]="interactive()"
      [style.--co-badge-custom-color]="customColor()"
      [style.--co-badge-custom-bg]="customBg()"
      [style.--co-badge-custom-border]="customBorder()"
    >
      @if (showDot()) {
        <span class="co-badge-dot" aria-hidden="true"></span>
      }
      @if (icon()) {
        <co-icon class="co-badge-icon" [icon]="icon()!" [size]="iconSize()" />
      }
      <span class="co-badge-text">{{ text() }}</span>
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
      }
      .co-badge {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        font-weight: 500;
        line-height: 1;
        white-space: nowrap;
        border: 1px solid transparent;
        color: var(--co-badge-color, var(--co-badge-custom-color, var(--_badge-fg)));
        background: var(--co-badge-bg, var(--co-badge-custom-bg, var(--_badge-bg)));
        transition:
          color 160ms ease,
          background-color 160ms ease,
          border-color 160ms ease,
          transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-badge--sm {
        min-height: 20px;
        padding: 0 0.45rem;
        font-size: 0.68rem;
        gap: 0.25rem;
      }
      .co-badge--sm.co-badge--pill {
        min-width: 20px;
      }
      .co-badge--md {
        min-height: 24px;
        padding: 0 0.65rem;
        font-size: 0.75rem;
      }
      .co-badge--pill {
        border-radius: var(--co-radius-pill, 9999px);
      }
      .co-badge--rounded {
        border-radius: var(--co-radius-sm, 4px);
      }
      .co-badge--square {
        border-radius: 2px;
      }
      .co-badge--bordered {
        border-color: var(
          --co-badge-border,
          var(
            --co-badge-custom-border,
            color-mix(in srgb, currentColor 34%, transparent)
          )
        );
      }
      .co-badge--interactive {
        cursor: pointer;
      }
      .co-badge--interactive:hover {
        filter: brightness(1.08);
        border-color: var(
          --co-badge-border,
          color-mix(in srgb, currentColor 45%, transparent)
        );
      }
      .co-badge--mono {
        font-family: var(--co-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
        letter-spacing: 0.01em;
      }
      .co-badge-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .co-badge-text {
        display: inline-block;
        line-height: 1;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      @supports not (text-box-trim: trim-both) {
        .co-badge:not(.co-badge--mono) .co-badge-text {
          transform: translateY(0.055em);
        }
      }
      .co-badge--neutral {
        --_badge-fg: var(--co-status-neutral, #4b5563);
        --_badge-bg: var(--co-status-neutral-bg, #f3f4f6);
      }
      .co-badge--info {
        --_badge-fg: var(--co-status-info, #0284c7);
        --_badge-bg: var(--co-status-info-bg, #e0f2fe);
      }
      .co-badge--success {
        --_badge-fg: var(--co-status-success, #15803d);
        --_badge-bg: var(--co-status-success-bg, #dcfce7);
      }
      .co-badge--warning {
        --_badge-fg: var(--co-status-warning, #b45309);
        --_badge-bg: var(--co-status-warning-bg, #fef3c7);
      }
      .co-badge--error {
        --_badge-fg: var(--co-status-error, #dc2626);
        --_badge-bg: var(--co-status-error-bg, #fee2e2);
      }
      .co-badge--live {
        --_badge-fg: var(--co-status-live, #e11d48);
        --_badge-bg: var(--co-status-live-bg, #ffe4e6);
      }
      .co-badge-dot {
        width: 0.42rem;
        height: 0.42rem;
        border-radius: 50%;
        background: currentColor;
        flex-shrink: 0;
        animation: co-badge-pulse 1.6s ease-in-out infinite;
      }
      @keyframes co-badge-pulse {
        0%,
        100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.45;
          transform: scale(0.85);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-badge {
          transition: none;
        }
        .co-badge-dot {
          animation: none;
        }
      }
    `,
  ],
})
export class CoBadge {
  protected readonly colorDir = inject(CoColorDirective);

  readonly text = input.required<string>();
  readonly variant = input<BadgeVariant>('neutral');
  readonly shape = input<CoBadgeShape>('pill');
  readonly size = input<CoBadgeSize>('md');
  readonly bordered = input<boolean>(false);
  readonly monospace = input<boolean>(false);
  /** Enables subtle hover brightness and border feedback for interactive badges. */
  readonly interactive = input<boolean>(false);
  readonly icon = input<MaterialIcon | null>(null);
  readonly pulse = input<boolean>(false);

  protected readonly showDot = computed(() => this.pulse() || this.variant() === 'live');
  protected readonly iconSize = computed(() => (this.size() === 'sm' ? '0.8rem' : '0.92rem'));
  protected readonly customColor = computed(() =>
    this.variant() === 'error' ? null : this.colorDir.resolvedColor(),
  );
  protected readonly customBg = computed(() => {
    const c = this.customColor();
    return c ? `color-mix(in srgb, ${c} 16%, transparent)` : null;
  });
  protected readonly customBorder = computed(() => {
    const c = this.customColor();
    return c ? `color-mix(in srgb, ${c} 36%, transparent)` : null;
  });
}
