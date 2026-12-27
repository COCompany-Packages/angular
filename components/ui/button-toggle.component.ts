import { CoColorDirective } from '@co-company/angular/directives';
import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { type MaterialIcon } from '@co-company/angular';
import { CoIcon } from './icon.component';

export interface CoButtonToggleOption<T = string> {
  readonly value: T;
  readonly label?: string;
  readonly icon?: MaterialIcon;
  readonly ariaLabel?: string;
  readonly disabled?: boolean;
}

export type CoButtonToggleSize = 'sm' | 'md' | 'lg';
export type CoButtonToggleVariant = 'segmented' | 'outline';

interface IndicatorGeometry {
  readonly left: number;
  readonly width: number;
  readonly visible: boolean;
}

/**
 * Accessible toggle button & segmented toggle group (`co-button-toggle`).
 * - Pass `[options]` for a segmented or outlined toggle group (single or `multiple`, with animated sliding pill).
 * - Omit `[options]` for a standalone toggleable button bound via `[(pressed)]`.
 * Implements `ControlValueAccessor` for seamless Angular Reactive Forms integration.
 */
@Component({
  selector: 'co-button-toggle',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CoButtonToggle),
      multi: true,
    },
  ],
  host: {
    '[class.co-bt-host--full]': 'fullWidth()',
  },
  template: `
    @if (options().length > 0) {
      <div
        #trackEl
        class="co-bt-group"
        [class.co-bt-group--segmented]="variant() === 'segmented'"
        [class.co-bt-group--outline]="variant() === 'outline'"
        [class.co-bt-group--sm]="size() === 'sm'"
        [class.co-bt-group--md]="size() === 'md'"
        [class.co-bt-group--lg]="size() === 'lg'"
        [class.co-bt-group--full]="fullWidth()"
        [attr.role]="multiple() ? 'group' : 'radiogroup'"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onGroupKeydown($event)"
      >
        @if (variant() === 'segmented' && !multiple() && indicator().visible) {
          <span
            class="co-bt-indicator"
            aria-hidden="true"
            [style.transform]="'translateX(' + indicator().left + 'px)'"
            [style.width.px]="indicator().width"
          ></span>
        }

        @for (opt of options(); track opt.value; let idx = $index) {
          <button
            #optBtn
            type="button"
            class="co-bt-item"
            [class.co-bt-item--active]="isSelected(opt.value)"
            [attr.role]="multiple() ? null : 'radio'"
            [attr.aria-checked]="multiple() ? null : isSelected(opt.value)"
            [attr.aria-pressed]="multiple() ? isSelected(opt.value) : null"
            [attr.aria-label]="opt.ariaLabel || opt.label || null"
            [disabled]="isDisabled() || (opt.disabled ?? false)"
            (click)="toggleOption(opt)"
          >
            @if (opt.icon) {
              <co-icon [icon]="opt.icon" [size]="iconSize()" />
            }
            @if (opt.label) {
              <span>{{ opt.label }}</span>
            }
          </button>
        }
      </div>
    } @else {
      <button
        type="button"
        class="co-bt-single"
        [class.co-bt-single--pressed]="pressed()"
        [class.co-bt-single--sm]="size() === 'sm'"
        [class.co-bt-single--md]="size() === 'md'"
        [class.co-bt-single--lg]="size() === 'lg'"
        [class.co-bt-single--full]="fullWidth()"
        [disabled]="isDisabled()"
        [attr.aria-pressed]="pressed()"
        [attr.aria-label]="activeStandaloneLabel() || ariaLabel()"
        (click)="toggleStandalone()"
      >
        @if (activeStandaloneIcon()) {
          <co-icon [icon]="activeStandaloneIcon()!" [size]="iconSize()" />
        }
        @if (activeStandaloneLabel()) {
          <span>{{ activeStandaloneLabel() }}</span>
        }
        <ng-content />
      </button>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
        font-family: var(--co-bt-font, var(--co-font-sans, system-ui, sans-serif));
      }
      :host(.co-bt-host--full) {
        display: flex;
        width: 100%;
      }
      .co-bt-group {
        position: relative;
        display: inline-flex;
        align-items: center;
        border-radius: var(--co-bt-radius, var(--co-radius-md, 6px));
      }
      .co-bt-group--full {
        width: 100%;
      }
      .co-bt-group--full .co-bt-item {
        flex: 1;
      }
      .co-bt-group--segmented {
        padding: 3px;
        gap: 2px;
        background: var(--co-bt-bg, var(--co-surface-layer-2, #ecece9));
        border: 1px solid var(--co-bt-border, var(--co-border-subtle, #deded9));
      }
      .co-bt-group--outline {
        border: 1px solid var(--co-bt-border, var(--co-border-subtle, #deded9));
        background: var(--co-surface-layer-1, #ffffff);
        overflow: hidden;
      }
      .co-bt-group--outline .co-bt-item + .co-bt-item {
        border-left: 1px solid var(--co-bt-border, var(--co-border-subtle, #deded9));
        border-radius: 0;
      }
      .co-bt-indicator {
        position: absolute;
        top: 3px;
        bottom: 3px;
        left: 0;
        border-radius: calc(var(--co-bt-radius, var(--co-radius-md, 6px)) - 2px);
        background: var(--co-bt-active-bg, var(--co-surface-layer-1, #ffffff));
        box-shadow: var(--co-shadow-sm, 0 1px 4px rgba(0, 0, 0, 0.14));
        pointer-events: none;
        transition:
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
          width 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-bt-item {
        appearance: none;
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        border: none;
        border-radius: calc(var(--co-bt-radius, var(--co-radius-md, 6px)) - 2px);
        background: transparent;
        color: var(--co-bt-text, var(--co-text-secondary, #4a4a46));
        font-family: inherit;
        font-weight: 500;
        line-height: 1.25;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        transition:
          color 160ms ease,
          background 160ms ease,
          transform 110ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-bt-item > span,
      .co-bt-single > span {
        display: inline-block;
        line-height: 1;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      .co-bt-item:hover:not(:disabled):not(.co-bt-item--active) {
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-bt-item:active:not(:disabled) {
        transform: scale(0.97);
      }
      .co-bt-item:focus-visible {
        outline: 2px solid var(--co-accent, #1652cc);
        outline-offset: -2px;
      }
      .co-bt-item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-bt-group--segmented .co-bt-item--active {
        color: var(--co-bt-active-text, var(--co-accent, #1652cc));
      }
      .co-bt-group--segmented .co-bt-item--active:not(:only-child) {
        /* When multiple=true there is no sliding pill, highlight active chip directly */
      }
      .co-bt-group--outline .co-bt-item--active {
        background: var(--co-accent-subtle, rgba(22, 82, 204, 0.14));
        color: var(--co-bt-active-text, var(--co-accent, #1652cc));
      }
      .co-bt-group--segmented[role='group'] .co-bt-item--active {
        background: var(--co-bt-active-bg, var(--co-surface-layer-1, #ffffff));
        box-shadow: var(--co-shadow-sm, 0 1px 4px rgba(0, 0, 0, 0.12));
      }
      /* Sizes for group items */
      .co-bt-group--sm .co-bt-item {
        height: 28px;
        padding: 0 0.65rem;
        font-size: 0.78rem;
      }
      .co-bt-group--md .co-bt-item {
        height: 32px;
        padding: 0 0.85rem;
        font-size: 0.85rem;
      }
      .co-bt-group--lg .co-bt-item {
        height: 38px;
        padding: 0 1.05rem;
        font-size: 0.92rem;
      }
      /* Standalone toggle button */
      .co-bt-single {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        border: 1px solid var(--co-bt-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-bt-radius, var(--co-radius-md, 6px));
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-bt-text, var(--co-text-secondary, #4a4a46));
        font-family: inherit;
        font-weight: 500;
        line-height: 1.25;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        transition:
          background 180ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
          color 160ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-bt-single:hover:not(:disabled) {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-bt-single:active:not(:disabled) {
        transform: scale(0.97);
      }
      .co-bt-single:focus-visible {
        outline: 2px solid var(--co-accent, #1652cc);
        outline-offset: 2px;
      }
      .co-bt-single:disabled {
        opacity: 0.48;
        cursor: not-allowed;
      }
      .co-bt-single--pressed {
        background: var(--co-accent-subtle, rgba(22, 82, 204, 0.16));
        border-color: var(--co-accent, #1652cc);
        color: var(--co-bt-active-text, var(--co-accent, #1652cc));
      }
      .co-bt-single--pressed:hover:not(:disabled) {
        background: color-mix(in srgb, var(--co-accent, #1652cc) 22%, transparent);
        color: var(--co-bt-active-text, var(--co-accent, #1652cc));
      }
      .co-bt-single--sm {
        height: 32px;
        padding: 0 0.72rem;
        font-size: 0.8rem;
      }
      .co-bt-single--md {
        height: 38px;
        padding: 0 0.95rem;
        font-size: 0.875rem;
      }
      .co-bt-single--lg {
        height: 44px;
        padding: 0 1.2rem;
        font-size: 0.95rem;
      }
      .co-bt-single--full {
        width: 100%;
      }
      @media (prefers-reduced-motion: reduce) {
        .co-bt-indicator,
        .co-bt-item,
        .co-bt-single {
          transition: none;
        }
      }
    `,
  ],
})
export class CoButtonToggle<T = string> implements ControlValueAccessor {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly options = input<readonly CoButtonToggleOption<T>[]>([]);
  readonly value = model<T | null>(null);
  readonly values = model<readonly T[]>([]);
  readonly multiple = input<boolean>(false);
  readonly allowDeselect = input<boolean>(false);

  // Standalone single toggle button props (when options is empty)
  readonly pressed = model<boolean>(false);
  readonly label = input<string>('');
  readonly pressedLabel = input<string>('');
  readonly icon = input<MaterialIcon | null>(null);
  readonly pressedIcon = input<MaterialIcon | null>(null);

  readonly variant = input<CoButtonToggleVariant>('segmented');
  readonly size = input<CoButtonToggleSize>('md');
  readonly fullWidth = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string>('Toggle options');

  private readonly trackEl = viewChild<ElementRef<HTMLElement>>('trackEl');
  private readonly optBtns = viewChildren<ElementRef<HTMLButtonElement>>('optBtn');

  private readonly formDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly indicator = signal<IndicatorGeometry>({ left: 0, width: 0, visible: false });

  private onChange: (val: unknown) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private resizeObserver: ResizeObserver | null = null;

  protected readonly iconSize = computed(() => {
    switch (this.size()) {
      case 'sm':
        return '1rem';
      case 'lg':
        return '1.2rem';
      default:
        return '1.08rem';
    }
  });

  protected readonly activeStandaloneIcon = computed(
    () => (this.pressed() && this.pressedIcon()) || this.icon(),
  );

  protected readonly activeStandaloneLabel = computed(
    () => (this.pressed() && this.pressedLabel()) || this.label(),
  );

  constructor() {
    afterRenderEffect(() => {
      this.options();
      this.value();
      this.variant();
      this.size();
      this.multiple();
      this.updateIndicator();
    });

    if (isPlatformBrowser(this.platformId) && typeof ResizeObserver !== 'undefined') {
      afterRenderEffect(() => {
        const track = this.trackEl()?.nativeElement;
        if (!track) return;
        this.resizeObserver?.disconnect();
        this.resizeObserver = new ResizeObserver(() => this.updateIndicator());
        this.resizeObserver.observe(track);
      });
    }

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
      this.resizeObserver = null;
    });
  }

  writeValue(val: unknown): void {
    if (this.options().length === 0) {
      this.pressed.set(Boolean(val));
      return;
    }
    if (this.multiple()) {
      this.values.set(Array.isArray(val) ? (val as T[]) : []);
    } else {
      this.value.set((val as T | null) ?? null);
    }
  }

  registerOnChange(fn: (val: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected isSelected(val: T): boolean {
    if (this.multiple()) {
      return this.values().includes(val);
    }
    return this.value() === val;
  }

  protected toggleOption(opt: CoButtonToggleOption<T>): void {
    if (this.isDisabled() || opt.disabled) return;
    this.onTouched();
    if (this.multiple()) {
      const current = this.values();
      const exists = current.includes(opt.value);
      const next = exists ? current.filter((v) => v !== opt.value) : [...current, opt.value];
      this.values.set(next);
      this.onChange(next);
      return;
    }
    if (this.value() === opt.value) {
      if (this.allowDeselect()) {
        this.value.set(null);
        this.onChange(null);
      }
      return;
    }
    this.value.set(opt.value);
    this.onChange(opt.value);
  }

  protected toggleStandalone(): void {
    if (this.isDisabled()) return;
    const next = !this.pressed();
    this.pressed.set(next);
    this.onTouched();
    this.onChange(next);
  }

  protected onGroupKeydown(event: KeyboardEvent): void {
    if (this.multiple()) return;
    const enabled = this.options()
      .map((opt, idx) => ({ opt, btn: this.optBtns()[idx]?.nativeElement }))
      .filter((entry) => !entry.opt.disabled && Boolean(entry.btn));
    if (enabled.length === 0) return;

    const currentIdx = enabled.findIndex((entry) => entry.opt.value === this.value());
    let nextIdx = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (currentIdx + 1) % enabled.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (currentIdx - 1 + enabled.length) % enabled.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = enabled.length - 1;
    }

    if (nextIdx >= 0) {
      event.preventDefault();
      const target = enabled[nextIdx]!;
      this.toggleOption(target.opt);
      target.btn?.focus();
    }
  }

  private updateIndicator(): void {
    if (
      !isPlatformBrowser(this.platformId) ||
      this.variant() !== 'segmented' ||
      this.multiple() ||
      this.options().length === 0
    ) {
      this.indicator.set({ left: 0, width: 0, visible: false });
      return;
    }
    const idx = this.options().findIndex((opt) => opt.value === this.value());
    const btn = idx >= 0 ? this.optBtns()[idx]?.nativeElement : undefined;
    if (!btn || btn.offsetWidth === 0) {
      this.indicator.set({ left: 0, width: 0, visible: false });
      return;
    }
    this.indicator.set({ left: btn.offsetLeft, width: btn.offsetWidth, visible: true });
  }
}
