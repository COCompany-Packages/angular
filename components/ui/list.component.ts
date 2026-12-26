import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { type BadgeVariant, type MaterialIcon } from '@co-company/angular';
import { CoIcon } from './icon.component';

export type CoListMarker =
  | 'dot'
  | 'number'
  | 'letter'
  | 'letter-upper'
  | 'roman'
  | 'icon'
  | 'none';
export type CoListVariant = 'plain' | 'divided' | 'bordered' | 'card';
export type CoListDensity = 'compact' | 'comfortable' | 'relaxed';

export interface CoListItem<T = unknown> {
  readonly id?: string | number;
  readonly label: string;
  readonly description?: string;
  readonly meta?: string;
  readonly icon?: MaterialIcon;
  readonly iconColor?: string;
  readonly badge?: string;
  readonly badgeVariant?: BadgeVariant;
  readonly disabled?: boolean;
  readonly data?: T;
}

function toLetters(index: number, uppercase: boolean): string {
  let n = Math.max(1, index);
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode((uppercase ? 65 : 97) + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function toRoman(num: number): string {
  const table: ReadonlyArray<readonly [number, string]> = [
    [1000, 'm'],
    [900, 'cm'],
    [500, 'd'],
    [400, 'cd'],
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let n = Math.max(1, Math.floor(num));
  let res = '';
  for (const [value, symbol] of table) {
    while (n >= value) {
      res += symbol;
      n -= value;
    }
  }
  return res;
}

/**
 * Semantic, themeable list component (`co-list`) backed by `<ol>` for ordered markers
 * (`number`, `letter`, `letter-upper`, `roman`) and `<ul>` for unordered markers
 * (`dot` default, `icon`, `none`), with smooth hover animations and `--co-list-*` tokens.
 */
@Component({
  selector: 'co-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  template: `
    @if (isOrdered()) {
      <ol
        class="co-list"
        [attr.start]="start()"
        [attr.aria-label]="ariaLabel() || null"
        [class.co-list--plain]="variant() === 'plain'"
        [class.co-list--divided]="variant() === 'divided'"
        [class.co-list--bordered]="variant() === 'bordered'"
        [class.co-list--card]="variant() === 'card'"
        [class.co-list--compact]="density() === 'compact'"
        [class.co-list--relaxed]="density() === 'relaxed'"
        [class.co-list--interactive]="interactive()"
        [style.--co-list-marker-custom]="customMarkerColor()"
      >
        @for (item of items(); track item.id ?? $index; let idx = $index) {
          <li
            class="co-list-item"
            [class.co-list-item--disabled]="item.disabled ?? false"
            [class.co-list-item--interactive]="interactive() && !(item.disabled ?? false)"
            [attr.tabindex]="interactive() && !(item.disabled ?? false) ? 0 : null"
            [attr.role]="interactive() ? 'button' : null"
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            (click)="onItemClick(item)"
            (keydown.enter)="onItemClick(item)"
            (keydown.space)="onItemKeySpace(item, $event)"
          >
            <span class="co-list-marker co-list-marker--ordered" aria-hidden="true">
              {{ formatOrdinal(idx) }}
            </span>
            <div class="co-list-body">
              <div class="co-list-title-row">
                <span class="co-list-label">{{ item.label }}</span>
                @if (item.badge) {
                  <span
                    class="co-list-badge"
                    [attr.data-variant]="item.badgeVariant ?? 'neutral'"
                  >
                    {{ item.badge }}
                  </span>
                }
              </div>
              @if (item.description) {
                <p class="co-list-desc">{{ item.description }}</p>
              }
            </div>
            @if (item.meta) {
              <span class="co-list-meta">{{ item.meta }}</span>
            }
          </li>
        }
      </ol>
    } @else {
      <ul
        class="co-list"
        [attr.aria-label]="ariaLabel() || null"
        [class.co-list--plain]="variant() === 'plain'"
        [class.co-list--divided]="variant() === 'divided'"
        [class.co-list--bordered]="variant() === 'bordered'"
        [class.co-list--card]="variant() === 'card'"
        [class.co-list--compact]="density() === 'compact'"
        [class.co-list--relaxed]="density() === 'relaxed'"
        [class.co-list--interactive]="interactive()"
        [style.--co-list-marker-custom]="customMarkerColor()"
      >
        @for (item of items(); track item.id ?? $index) {
          <li
            class="co-list-item"
            [class.co-list-item--disabled]="item.disabled ?? false"
            [class.co-list-item--interactive]="interactive() && !(item.disabled ?? false)"
            [attr.tabindex]="interactive() && !(item.disabled ?? false) ? 0 : null"
            [attr.role]="interactive() ? 'button' : null"
            [attr.aria-disabled]="item.disabled ? 'true' : null"
            (click)="onItemClick(item)"
            (keydown.enter)="onItemClick(item)"
            (keydown.space)="onItemKeySpace(item, $event)"
          >
            @if (marker() !== 'none') {
              @if (marker() === 'icon' || item.icon) {
                <span
                  class="co-list-marker co-list-marker--icon"
                  [style.color]="item.iconColor || null"
                  aria-hidden="true"
                >
                  <co-icon [icon]="item.icon ?? icon()" size="1.05rem" />
                </span>
              } @else {
                <span class="co-list-marker co-list-marker--dot" aria-hidden="true"></span>
              }
            }
            <div class="co-list-body">
              <div class="co-list-title-row">
                <span class="co-list-label">{{ item.label }}</span>
                @if (item.badge) {
                  <span
                    class="co-list-badge"
                    [attr.data-variant]="item.badgeVariant ?? 'neutral'"
                  >
                    {{ item.badge }}
                  </span>
                }
              </div>
              @if (item.description) {
                <p class="co-list-desc">{{ item.description }}</p>
              }
            </div>
            @if (item.meta) {
              <span class="co-list-meta">{{ item.meta }}</span>
            }
          </li>
        }
      </ul>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        font-family: var(--co-list-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--co-list-gap, 0.35rem);
        --_marker-color: var(
          --co-list-marker-custom,
          var(--co-list-marker-color, var(--co-accent, #1652cc))
        );
      }
      .co-list--compact {
        gap: 0.2rem;
      }
      .co-list--relaxed {
        gap: 0.6rem;
      }
      .co-list--divided {
        gap: 0;
      }
      .co-list--divided .co-list-item + .co-list-item {
        border-top: 1px solid var(--co-list-border, var(--co-border-subtle, #deded9));
      }
      .co-list--bordered {
        gap: 0;
        background: var(--co-list-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-list-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-list-radius, var(--co-radius-lg, 10px));
        overflow: hidden;
      }
      .co-list--bordered .co-list-item + .co-list-item {
        border-top: 1px solid var(--co-list-border, var(--co-border-subtle, #deded9));
      }
      .co-list--card {
        gap: 0.5rem;
      }
      .co-list--card .co-list-item {
        background: var(--co-list-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-list-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-list-radius, var(--co-radius-md, 6px));
      }
      .co-list-item {
        display: flex;
        align-items: flex-start;
        gap: 0.7rem;
        padding: 0.55rem 0.75rem;
        border-radius: var(--co-radius-md, 6px);
        color: var(--co-list-text, var(--co-text-primary, #1d1d1b));
        transition:
          background 160ms ease,
          border-color 160ms ease,
          transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-list--plain .co-list-item {
        padding: 0.35rem 0.45rem;
      }
      .co-list--compact .co-list-item {
        padding: 0.35rem 0.55rem;
      }
      .co-list--relaxed .co-list-item {
        padding: 0.8rem 1rem;
      }
      .co-list--divided .co-list-item,
      .co-list--bordered .co-list-item {
        border-radius: 0;
      }
      .co-list-item--interactive {
        cursor: pointer;
      }
      .co-list-item--interactive:hover {
        background: var(--co-list-hover-bg, var(--co-surface-layer-2, #ecece9));
        transform: translateX(2px);
      }
      .co-list--bordered .co-list-item--interactive:hover,
      .co-list--divided .co-list-item--interactive:hover {
        transform: none;
      }
      .co-list--card .co-list-item--interactive:hover {
        border-color: var(--_marker-color);
        transform: translateY(-1px);
      }
      .co-list-item--interactive:focus-visible {
        outline: 2px solid var(--_marker-color);
        outline-offset: -2px;
      }
      .co-list-item--disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      /* Markers */
      .co-list-marker {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-list-item--interactive:hover .co-list-marker {
        transform: scale(1.1);
      }
      .co-list-marker--dot {
        width: 7px;
        height: 7px;
        margin-top: 0.45rem;
        border-radius: 9999px;
        background: var(--_marker-color);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--_marker-color) 18%, transparent);
      }
      .co-list-marker--icon {
        margin-top: 0.1rem;
        color: var(--_marker-color);
      }
      .co-list-marker--ordered {
        min-width: 24px;
        height: 24px;
        padding: 0 0.35rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: color-mix(in srgb, var(--_marker-color) 14%, transparent);
        color: var(--_marker-color);
        font-size: 0.76rem;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      /* Body */
      .co-list-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .co-list-title-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
      }
      .co-list-label {
        font-size: 0.88rem;
        font-weight: 500;
        line-height: 1.35;
      }
      .co-list-desc {
        margin: 0;
        font-size: 0.8rem;
        font-weight: 400;
        line-height: 1.45;
        color: var(--co-list-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-list-meta {
        flex-shrink: 0;
        font-size: 0.78rem;
        color: var(--co-list-muted, var(--co-text-secondary, #4a4a46));
        font-variant-numeric: tabular-nums;
        margin-left: auto;
      }
      .co-list-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.1rem 0.48rem;
        border-radius: var(--co-radius-pill, 9999px);
        font-size: 0.72rem;
        font-weight: 500;
        background: var(--co-status-neutral-bg, #ecece9);
        color: var(--co-status-neutral, #4a4a46);
      }
      .co-list-badge[data-variant='info'] {
        background: var(--co-status-info-bg);
        color: var(--co-status-info);
      }
      .co-list-badge[data-variant='success'] {
        background: var(--co-status-success-bg);
        color: var(--co-status-success);
      }
      .co-list-badge[data-variant='warning'] {
        background: var(--co-status-warning-bg);
        color: var(--co-status-warning);
      }
      .co-list-badge[data-variant='error'] {
        background: var(--co-status-error-bg);
        color: var(--co-status-error);
      }
      @media (prefers-reduced-motion: reduce) {
        .co-list-item,
        .co-list-marker {
          transition: none;
        }
      }
    `,
  ],
})
export class CoList<T = unknown> {
  readonly items = input.required<readonly CoListItem<T>[]>();
  readonly marker = input<CoListMarker>('dot');
  readonly icon = input<MaterialIcon>('check_circle');
  readonly markerColor = input<string | null>(null);
  readonly start = input<number>(1);
  readonly variant = input<CoListVariant>('plain');
  readonly density = input<CoListDensity>('comfortable');
  readonly interactive = input<boolean>(false);
  readonly ariaLabel = input<string>('');

  readonly itemClick = output<CoListItem<T>>();

  protected readonly customMarkerColor = computed(() => this.markerColor()?.trim() || null);

  protected readonly isOrdered = computed(() => {
    const m = this.marker();
    return m === 'number' || m === 'letter' || m === 'letter-upper' || m === 'roman';
  });

  protected formatOrdinal(index: number): string {
    const num = this.start() + index;
    switch (this.marker()) {
      case 'letter':
        return toLetters(num, false);
      case 'letter-upper':
        return toLetters(num, true);
      case 'roman':
        return toRoman(num);
      default:
        return String(num);
    }
  }

  protected onItemClick(item: CoListItem<T>): void {
    if (!this.interactive() || item.disabled) return;
    this.itemClick.emit(item);
  }

  protected onItemKeySpace(item: CoListItem<T>, event: Event): void {
    if (!this.interactive() || item.disabled) return;
    event.preventDefault();
    this.itemClick.emit(item);
  }
}
