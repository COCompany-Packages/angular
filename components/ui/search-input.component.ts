import { CoColorDirective } from '@co-company/angular/directives';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  viewChild,
} from '@angular/core';
import { CO_LABELS_CONFIG } from '@co-company/angular';
import { CoBadge } from './badge.component';
import { CoIcon } from './icon.component';

/**
 * Standalone Search Input (`co-search-input`) with configurable debounce, loading indicator,
 * clear button, optional keyboard shortcut hint/focus (`/` or `Ctrl+K`), and CSS tokens.
 */
@Component({
  selector: 'co-search-input',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoBadge, CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="co-search" [class.co-search--disabled]="disabled()">
      <co-icon class="co-search-icon" icon="search" size="1.15rem" />
      <input
        #inputEl
        type="search"
        class="co-search-field"
        [value]="value()"
        [placeholder]="resolvedPlaceholder()"
        [disabled]="disabled()"
        [attr.aria-label]="resolvedAriaLabel()"
        (input)="onInput($event)"
        (keydown.enter)="onEnter()"
      />
      @if (loading()) {
        <span class="co-search-spinner" role="status" aria-label="Searching"></span>
      } @else if (value()) {
        <button
          type="button"
          class="co-search-clear"
          [attr.aria-label]="resolvedClearAriaLabel()"
          (click)="clear()"
        >
          <co-icon icon="close" size="1rem" />
        </button>
      } @else if (shortcutHint()) {
        <co-badge
          class="co-search-kbd"
          [text]="shortcutHint()!"
          variant="neutral"
          shape="rounded"
          size="sm"
          [bordered]="true"
          [monospace]="true"
        />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-search {
        box-sizing: border-box;
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.45rem 0.85rem;
        border-radius: var(--co-search-radius, var(--co-radius-pill, 9999px));
        border: 1px solid var(--co-search-border, var(--co-border-subtle, #deded9));
        background: var(--co-search-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-search-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-search-font, var(--co-font-sans, system-ui, sans-serif));
        transition: border-color 150ms ease, box-shadow 150ms ease;
      }
      .co-search:hover:not(.co-search--disabled) {
        border-color: var(--co-search-border-focus, var(--co-accent, #1652cc));
      }
      .co-search:focus-within {
        border-color: var(--co-search-border-focus, var(--co-accent, #1652cc));
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--co-accent, #1652cc) 20%, transparent);
      }
      .co-search--disabled {
        opacity: 0.55;
        pointer-events: none;
      }
      .co-search-icon {
        color: var(--co-search-placeholder, var(--co-text-helper, #61615c));
        transition: color 150ms ease;
      }
      .co-search:hover:not(.co-search--disabled) .co-search-icon,
      .co-search:focus-within .co-search-icon {
        color: var(--co-search-border-focus, var(--co-accent, #1652cc));
      }
      .co-search-field {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font-family: inherit;
        font-size: 0.875rem;
        line-height: 1.4;
      }
      .co-search-field::placeholder {
        color: var(--co-search-placeholder, var(--co-text-helper, #61615c));
      }
      .co-search-field::-webkit-search-cancel-button {
        display: none;
      }
      .co-search-clear {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--co-text-secondary, #4a4a46);
        cursor: pointer;
        transition: background-color 140ms ease, transform 140ms ease;
        animation: co-search-pop 160ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-search-clear:hover {
        background: color-mix(in srgb, var(--co-accent, #1652cc) 14%, transparent);
        color: var(--co-accent, #1652cc);
      }
      .co-search-clear:active {
        transform: scale(0.9);
      }
      @keyframes co-search-pop {
        from {
          opacity: 0;
          transform: scale(0.75);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      .co-search-kbd {
        flex-shrink: 0;
      }
      .co-search-spinner {
        width: 16px;
        height: 16px;
        border-radius: 999px;
        border: 2px solid var(--co-border-strong, #8a8a84);
        border-top-color: var(--co-accent, #1652cc);
        animation: co-search-spin 700ms linear infinite;
        flex-shrink: 0;
      }
      @keyframes co-search-spin {
        to { transform: rotate(360deg); }
      }
    `,
  ],
})
export class CoSearchInput {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  readonly value = model<string>('');
  readonly placeholder = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly clearAriaLabel = input<string | undefined>(undefined);

  protected readonly resolvedPlaceholder = computed(
    () =>
      this.placeholder() ??
      this.labels?.searchInput?.placeholder ??
      this.labels?.common?.search ??
      'Search…',
  );
  protected readonly resolvedAriaLabel = computed(
    () => this.ariaLabel() ?? this.labels?.searchInput?.ariaLabel ?? 'Search',
  );
  protected readonly resolvedClearAriaLabel = computed(
    () =>
      this.clearAriaLabel() ??
      this.labels?.searchInput?.clearAriaLabel ??
      this.labels?.common?.clear ??
      'Clear search',
  );
  readonly debounceMs = input<number>(250);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly shortcutHint = input<string>('');
  /** Optional key that focuses the input (e.g. `'/'` when not typing in another field). */
  readonly focusKey = input<string>('');

  readonly searchChange = output<string>();
  readonly submitted = output<string>();

  private debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (this.isBrowser) {
      const onKey = (ev: KeyboardEvent) => {
        const key = this.focusKey();
        if (!key || this.disabled()) return;
        const target = ev.target as HTMLElement | null;
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return;
        }
        if (ev.key === key && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
          ev.preventDefault();
          this.focus();
        }
      };
      this.document.addEventListener('keydown', onKey);
      this.destroyRef.onDestroy(() => this.document.removeEventListener('keydown', onKey));
    }

    this.destroyRef.onDestroy(() => this.clearTimer());
  }

  focus(): void {
    this.inputEl()?.nativeElement.focus();
  }

  clear(): void {
    this.clearTimer();
    this.value.set('');
    this.searchChange.emit('');
    this.focus();
  }

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.clearTimer();
    const delay = Math.max(0, this.debounceMs());
    if (delay === 0) {
      this.searchChange.emit(next);
      return;
    }
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.searchChange.emit(next);
    }, delay);
  }

  protected onEnter(): void {
    this.clearTimer();
    this.submitted.emit(this.value());
  }

  private clearTimer(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}
