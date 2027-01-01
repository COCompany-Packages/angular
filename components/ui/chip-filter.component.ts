import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, inject, input, model, output } from '@angular/core';
import { CO_LABELS_CONFIG, type MaterialIcon } from '@co-company/angular';
import { CoIcon } from './icon.component';

export interface CoChipFilterOption<T extends string | number = string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: MaterialIcon;
  readonly count?: number;
  readonly disabled?: boolean;
}

/**
 * Selectable filter chip bar (`co-chip-filter`) supporting single or multi-select modes,
 * optional icons, counters, clear button, and full CSS custom property parameterization.
 */
@Component({
  selector: 'co-chip-filter',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="co-chip-bar" role="group" [attr.aria-label]="ariaLabel()">
      @for (opt of options(); track opt.value) {
        <button
          type="button"
          class="co-chip"
          [class.co-chip--active]="isSelected(opt.value)"
          [disabled]="opt.disabled ?? false"
          [attr.aria-pressed]="isSelected(opt.value)"
          (click)="toggle(opt)"
        >
          @if (isSelected(opt.value)) {
            <co-icon icon="check" size="0.95rem" />
          } @else if (opt.icon) {
            <co-icon [icon]="opt.icon" size="0.95rem" />
          }
          <span>{{ opt.label }}</span>
          @if (opt.count !== undefined) {
            <span class="co-chip-count">{{ opt.count }}</span>
          }
        </button>
      }
      @if (showClear() && selected().length > 0) {
        <button type="button" class="co-chip-clear" (click)="clear()">
          <co-icon icon="close" size="0.9rem" />
          <span>{{ resolvedClearLabel() }}</span>
        </button>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-chip-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        font-family: var(--co-chip-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.38rem;
        padding: 0.36rem 0.78rem;
        border-radius: var(--co-chip-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-chip-border, var(--co-border-subtle, #deded9));
        background: var(--co-chip-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-chip-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.8rem;
        font-weight: 500;
        line-height: 1.25;
        cursor: pointer;
        transition:
          background-color 160ms ease,
          border-color 160ms ease,
          color 160ms ease,
          transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-chip:active:not(:disabled) {
        transform: scale(0.96);
      }
      .co-chip:hover:not(:disabled) {
        background: var(--co-chip-hover-bg, var(--co-surface-layer-2, #ecece9));
      }
      .co-chip--active {
        background: var(--co-chip-active-bg, var(--co-accent-subtle, #e8effc));
        border-color: var(--co-chip-active-border, var(--co-accent, #1652cc));
        color: var(--co-chip-active-text, var(--co-accent, #1652cc));
      }
      .co-chip:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-chip > span,
      .co-chip-clear > span {
        display: inline-block;
        line-height: 1.25;
      }
      .co-chip-count {
        display: inline-block;
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
        padding: 0.14rem 0.42rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: color-mix(in srgb, currentColor 12%, transparent);
      }
      .co-chip-clear {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.32rem 0.6rem;
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: var(--co-text-secondary, #4a4a46);
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 500;
        cursor: pointer;
      }
      .co-chip-clear:hover {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-text-primary, #1d1d1b);
      }
    `,
  ],
})
export class CoChipFilter<T extends string | number = string> {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly options = input<readonly CoChipFilterOption<T>[]>([]);
  readonly selected = model<readonly T[]>([]);
  readonly multiple = input<boolean>(true);
  readonly showClear = input<boolean>(true);
  readonly clearLabel = input<string | undefined>(undefined);
  readonly ariaLabel = input<string>('Filter options');

  protected readonly resolvedClearLabel = computed(
    () =>
      this.clearLabel() ??
      this.labels?.chipFilter?.clearLabel ??
      this.labels?.common?.clear ??
      'Clear',
  );

  readonly selectionChange = output<readonly T[]>();

  protected isSelected(val: T): boolean {
    return this.selected().includes(val);
  }

  protected toggle(opt: CoChipFilterOption<T>): void {
    if (opt.disabled) return;
    const current = this.selected();
    let next: readonly T[];
    if (this.multiple()) {
      next = current.includes(opt.value)
        ? current.filter((v) => v !== opt.value)
        : [...current, opt.value];
    } else {
      next = current.includes(opt.value) ? [] : [opt.value];
    }
    this.selected.set(next);
    this.selectionChange.emit(next);
  }

  clear(): void {
    this.selected.set([]);
    this.selectionChange.emit([]);
  }
}
