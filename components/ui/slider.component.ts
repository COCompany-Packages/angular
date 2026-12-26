import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  forwardRef,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import {
  NG_VALUE_ACCESSOR,
  type ControlValueAccessor,
  type FormControl,
} from '@angular/forms';
import { CoBadge } from './badge.component';

export type CoSliderSize = 'sm' | 'md' | 'lg';
export type CoSliderLayout = 'stacked' | 'inline';

/**
 * Institutional range slider (`co-slider`) with custom C.O. Company track, active fill bar,
 * animated circular thumb, optional value `CoBadge`, inline toolbar & stacked form layouts,
 * full keyboard accessibility, and Reactive/Template Forms (`ControlValueAccessor` + `[control]`) support.
 */
@Component({
  selector: 'co-slider',
  standalone: true,
  imports: [CoBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CoSlider),
      multi: true,
    },
  ],
  host: {
    '[class.co-slider-host--inline]': 'layout() === "inline"',
    '[class.co-slider-host--stacked]': 'layout() === "stacked"',
  },
  template: `
    <div
      class="co-slider"
      [class.co-slider--inline]="layout() === 'inline'"
      [class.co-slider--stacked]="layout() === 'stacked'"
      [class.co-slider--sm]="size() === 'sm'"
      [class.co-slider--md]="size() === 'md'"
      [class.co-slider--lg]="size() === 'lg'"
      [class.co-slider--disabled]="isDisabled()"
      [class.co-slider--dragging]="dragging()"
      [style.--co-slider-custom-accent]="customColor()"
    >
      @if (layout() === 'stacked') {
        @if (label() || showValue()) {
          <div class="co-slider-header">
            @if (label()) {
              <label class="co-slider-label" [attr.for]="inputId">{{ label() }}</label>
            }
            @if (showValue()) {
              <co-badge
                class="co-slider-value"
                [text]="displayValue()"
                variant="neutral"
                shape="rounded"
                size="sm"
                [bordered]="true"
                [monospace]="true"
              />
            }
          </div>
        }
      } @else if (label()) {
        <label class="co-slider-label" [attr.for]="inputId">{{ label() }}</label>
      }

      <div class="co-slider-control" [style.width]="layout() === 'inline' ? trackWidth() : null">
        <div class="co-slider-track" aria-hidden="true">
          <div class="co-slider-fill" [style.width.%]="percent()"></div>
          <span class="co-slider-thumb" [style.left.%]="percent()"></span>
        </div>
        <input
          [id]="inputId"
          type="range"
          class="co-slider-input"
          [min]="min()"
          [max]="max()"
          [step]="step()"
          [value]="clampedValue()"
          [disabled]="isDisabled()"
          [attr.aria-label]="ariaLabel() || label() || 'Range slider'"
          [attr.aria-valuemin]="min()"
          [attr.aria-valuemax]="max()"
          [attr.aria-valuenow]="clampedValue()"
          [attr.aria-valuetext]="displayValue()"
          (input)="onRangeInput($event)"
          (pointerdown)="dragging.set(true)"
          (pointerup)="dragging.set(false)"
          (pointercancel)="dragging.set(false)"
          (blur)="onBlur()"
        />
      </div>

      @if (layout() === 'inline' && showValue()) {
        <co-badge
          class="co-slider-value"
          [text]="displayValue()"
          variant="neutral"
          shape="rounded"
          size="sm"
          [bordered]="true"
          [monospace]="true"
        />
      }

      @if (layout() === 'stacked' && hint()) {
        <small class="co-slider-hint">{{ hint() }}</small>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        font-family: var(--co-slider-font, var(--co-font-sans, system-ui, sans-serif));
      }
      :host(.co-slider-host--inline) {
        display: inline-flex;
        width: auto;
        vertical-align: middle;
      }
      .co-slider {
        box-sizing: border-box;
        --_accent: var(--co-slider-custom-accent, var(--co-slider-accent, var(--co-accent, #1652cc)));
        --_track-h: var(--co-slider-height, 5px);
        --_thumb-size: 15px;
      }
      .co-slider--sm {
        --_track-h: 4px;
        --_thumb-size: 13px;
      }
      .co-slider--lg {
        --_track-h: 6px;
        --_thumb-size: 18px;
      }
      .co-slider--disabled {
        opacity: 0.48;
        pointer-events: none;
      }

      /* Stacked form layout */
      .co-slider--stacked {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        width: 100%;
      }
      .co-slider-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }

      /* Inline toolbar layout (matches CoButton & CoColorPicker heights) */
      .co-slider--inline {
        display: inline-flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0 0.72rem;
        border-radius: var(--co-radius-md, 6px);
        border: 1px solid var(--co-border-subtle, #deded9);
        background: var(--co-surface-layer-1, #ffffff);
        transition:
          border-color 160ms ease,
          background-color 160ms ease;
      }
      .co-slider--inline.co-slider--sm {
        height: 32px;
        padding: 0 0.65rem;
      }
      .co-slider--inline.co-slider--md {
        height: 38px;
        padding: 0 0.85rem;
      }
      .co-slider--inline.co-slider--lg {
        height: 44px;
        padding: 0 1rem;
      }
      .co-slider--inline:hover:not(.co-slider--disabled),
      .co-slider--inline:focus-within:not(.co-slider--disabled) {
        border-color: var(--_accent);
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-slider--inline:hover:not(.co-slider--disabled) .co-slider-value,
      .co-slider--inline:focus-within:not(.co-slider--disabled) .co-slider-value {
        --co-badge-color: var(--_accent);
        --co-badge-bg: color-mix(in srgb, var(--_accent) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--_accent) 45%, transparent);
      }

      .co-slider-label {
        display: inline-block;
        font-size: 0.8rem;
        font-weight: 500;
        line-height: 1;
        color: var(--co-text-secondary, #4a4a46);
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      .co-slider--stacked .co-slider-label {
        color: var(--co-text-primary, #1d1d1b);
        font-size: 0.84rem;
      }

      /* Custom track + thumb + invisible native range overlay */
      .co-slider-control {
        position: relative;
        display: flex;
        align-items: center;
        flex: 1;
        min-width: 84px;
        height: 22px;
      }
      .co-slider--inline .co-slider-control {
        flex: 0 0 auto;
      }
      .co-slider-track {
        position: relative;
        width: 100%;
        height: var(--_track-h);
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-slider-track, var(--co-surface-layer-3, #e2e2dd));
        pointer-events: none;
      }
      .co-slider-fill {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--_accent);
        transition: width 60ms linear;
      }
      .co-slider--dragging .co-slider-fill,
      .co-slider--dragging .co-slider-thumb {
        transition: none;
      }
      .co-slider-thumb {
        position: absolute;
        top: 50%;
        width: var(--_thumb-size);
        height: var(--_thumb-size);
        border-radius: 50%;
        background: var(--co-slider-thumb, var(--co-surface-layer-1, #ffffff));
        border: 2.5px solid var(--_accent);
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28);
        transform: translate(-50%, -50%) scale(1);
        transition:
          left 60ms linear,
          transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 150ms ease;
      }
      .co-slider-control:hover .co-slider-thumb,
      .co-slider--dragging .co-slider-thumb {
        transform: translate(-50%, -50%) scale(1.16);
        box-shadow:
          0 0 0 4px color-mix(in srgb, var(--_accent) 22%, transparent),
          0 2px 6px rgba(0, 0, 0, 0.3);
      }
      .co-slider-input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
      .co-slider-input:focus-visible + .co-slider-track .co-slider-thumb,
      .co-slider-control:has(.co-slider-input:focus-visible) .co-slider-thumb {
        box-shadow:
          0 0 0 4px color-mix(in srgb, var(--_accent) 30%, transparent),
          0 2px 6px rgba(0, 0, 0, 0.3);
      }
      .co-slider-hint {
        font-size: 0.74rem;
        color: var(--co-text-helper, #61615c);
      }
      @media (prefers-reduced-motion: reduce) {
        .co-slider--inline,
        .co-slider-fill,
        .co-slider-thumb {
          transition: none;
        }
      }
    `,
  ],
})
export class CoSlider implements ControlValueAccessor {
  private static nextId = 0;
  private readonly destroyRef = inject(DestroyRef);
  protected readonly inputId = `co-slider-${++CoSlider.nextId}`;

  readonly label = input<string>('');
  readonly value = model<number>(0);
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  /** Optional unit suffix rendered inside the value badge (e.g. `'px'`, `'%'`). */
  readonly unit = input<string>('');
  readonly showValue = input<boolean>(true);
  readonly size = input<CoSliderSize>('md');
  readonly layout = input<CoSliderLayout>('stacked');
  /** Width of the slider track when `layout === 'inline'`. */
  readonly trackWidth = input<string>('96px');
  readonly color = input<string | null>(null);
  readonly disabled = input<boolean>(false);
  readonly hint = input<string>('');
  readonly ariaLabel = input<string>('');
  /** Optional Angular Reactive FormControl to bind directly without `formControlName`. */
  readonly control = input<FormControl<number | null> | null>(null);

  protected readonly dragging = signal<boolean>(false);
  private readonly cvaDisabled = signal<boolean>(false);
  private onChangeFn: (val: number) => void = () => undefined;
  private onTouchedFn: () => void = () => undefined;

  protected readonly isDisabled = computed(
    () => this.disabled() || this.cvaDisabled() || Boolean(this.control()?.disabled),
  );
  protected readonly customColor = computed(() => this.color()?.trim() || null);

  protected readonly clampedValue = computed(() => {
    const lo = this.min();
    const hi = this.max();
    const raw = Number(this.value());
    if (Number.isNaN(raw)) return lo;
    return Math.min(hi, Math.max(lo, raw));
  });

  protected readonly percent = computed(() => {
    const lo = this.min();
    const hi = this.max();
    if (hi <= lo) return 0;
    return ((this.clampedValue() - lo) / (hi - lo)) * 100;
  });

  protected readonly displayValue = computed(() => `${this.clampedValue()}${this.unit()}`);

  constructor() {
    effect(() => {
      const ctrl = this.control();
      if (!ctrl) return;
      const initial = ctrl.value;
      if (typeof initial === 'number' && !Number.isNaN(initial)) {
        this.value.set(initial);
      }
      const sub = ctrl.valueChanges.subscribe((next) => {
        if (typeof next === 'number' && !Number.isNaN(next) && next !== this.value()) {
          this.value.set(next);
        }
      });
      this.destroyRef.onDestroy(() => sub.unsubscribe());
    });
  }

  writeValue(val: number | null | undefined): void {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      this.value.set(val);
    }
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected onRangeInput(event: Event): void {
    const next = Number((event.target as HTMLInputElement).value);
    if (Number.isNaN(next)) return;
    this.value.set(next);
    this.onChangeFn(next);
    const ctrl = this.control();
    if (ctrl && ctrl.value !== next) {
      ctrl.setValue(next);
      ctrl.markAsDirty();
    }
  }

  protected onBlur(): void {
    this.dragging.set(false);
    this.onTouchedFn();
    this.control()?.markAsTouched();
  }
}
