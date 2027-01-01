import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { CO_LABELS_CONFIG } from '@co-company/angular';
import { CoClipboardService } from '@co-company/angular/services';
import { CoIcon } from './icon.component';

export type CoCopyVariant = 'button' | 'field';

/**
 * Copy-to-clipboard button or inline read-only field (`co-copy-button`) backed by
 * `CoClipboardService` with temporary confirmation feedback and CSS token parameterization.
 */
@Component({
  selector: 'co-copy-button',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'field') {
      <div class="co-copy-field">
        <code class="co-copy-value">{{ displayText() || value() }}</code>
        <button
          type="button"
          class="co-copy-trigger"
          [class.co-copy-trigger--copied]="copied()"
          [attr.aria-label]="copied() ? resolvedCopiedLabel() : resolvedLabel()"
          (click)="copy()"
        >
          <co-icon [icon]="copied() ? 'check' : 'content_copy'" size="1rem" />
          <span>{{ copied() ? resolvedCopiedLabel() : resolvedLabel() }}</span>
        </button>
      </div>
    } @else {
      <button
        type="button"
        class="co-copy-btn"
        [class.co-copy-btn--copied]="copied()"
        [attr.aria-label]="copied() ? resolvedCopiedLabel() : resolvedLabel()"
        (click)="copy()"
      >
        <co-icon [icon]="copied() ? 'check' : 'content_copy'" size="1rem" />
        @if (showLabel()) {
          <span>{{ copied() ? resolvedCopiedLabel() : resolvedLabel() }}</span>
        }
      </button>
    }
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        max-width: 100%;
      }
      .co-copy-field {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 100%;
        padding: 0.35rem 0.45rem 0.35rem 0.75rem;
        border-radius: var(--co-copy-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-copy-border, var(--co-border-subtle, #deded9));
        background: var(--co-copy-bg, var(--co-surface-layer-2, #ecece9));
        color: var(--co-copy-text, var(--co-text-primary, #1d1d1b));
      }
      .co-copy-value {
        font-family: var(--co-copy-font, var(--co-font-mono, monospace));
        font-size: 0.8rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .co-copy-btn,
      .co-copy-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.38rem;
        padding: 0.38rem 0.72rem;
        border-radius: var(--co-copy-radius, var(--co-radius-md, 6px));
        border: 1px solid var(--co-copy-border, var(--co-border-subtle, #deded9));
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-copy-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-font-sans, system-ui, sans-serif);
        font-size: 0.78rem;
        font-weight: 500;
        line-height: 1.25;
        cursor: pointer;
        flex-shrink: 0;
        transition: border-color 140ms ease, color 140ms ease, background-color 140ms ease;
      }
      .co-copy-btn > span,
      .co-copy-trigger > span {
        display: inline-block;
        line-height: 1.25;
      }
      .co-copy-btn:hover,
      .co-copy-trigger:hover {
        border-color: var(--co-accent, #1652cc);
      }
      .co-copy-btn:active,
      .co-copy-trigger:active {
        transform: scale(0.96);
      }
      .co-copy-btn--copied,
      .co-copy-trigger--copied {
        border-color: var(--co-copy-success, var(--co-status-success, #15803d));
        color: var(--co-copy-success, var(--co-status-success, #15803d));
        animation: co-copy-pop 220ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes co-copy-pop {
        0% {
          transform: scale(0.94);
        }
        60% {
          transform: scale(1.03);
        }
        100% {
          transform: scale(1);
        }
      }
    `,
  ],
})
export class CoCopyButton {
  private readonly clipboard = inject(CoClipboardService);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly value = input.required<string>();
  readonly displayText = input<string>('');
  readonly variant = input<CoCopyVariant>('button');
  readonly label = input<string | undefined>(undefined);
  readonly copiedLabel = input<string | undefined>(undefined);
  readonly showLabel = input<boolean>(true);
  readonly feedbackDurationMs = input<number>(1600);
  readonly notifyMessage = input<string | undefined>(undefined);

  protected readonly resolvedLabel = computed(
    () => this.label() ?? this.labels?.copyButton?.label ?? 'Copy',
  );
  protected readonly resolvedCopiedLabel = computed(
    () => this.copiedLabel() ?? this.labels?.copyButton?.copiedLabel ?? 'Copied',
  );

  readonly copiedChange = output<boolean>();

  protected readonly copied = signal<boolean>(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timer !== null) clearTimeout(this.timer);
    });
  }

  async copy(): Promise<boolean> {
    const msg = this.notifyMessage() ?? this.labels?.copyButton?.notifyMessage;
    const ok = await this.clipboard.copy(this.value(), msg ? { successMessage: msg } : undefined);
    if (!ok) return false;
    this.copied.set(true);
    this.copiedChange.emit(true);
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      this.copied.set(false);
    }, this.feedbackDurationMs());
    return true;
  }
}
