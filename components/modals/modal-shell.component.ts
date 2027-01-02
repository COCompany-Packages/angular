import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  CO_LABELS_CONFIG,
  type CoHideScrollbarMode,
  type CoModalPadding,
  type CoModalScrollable,
  type CoOverflowMode,
  type MaterialIcon,
} from '@co-company/angular';
import { CoButton, CoIcon } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';

/**
 * Reusable zero-overflow modal shell (`<co-modal-shell>`) providing consistent header,
 * auto-fitting body (never overflowing horizontally, scrolling vertically only above max-height),
 * and pinned footer slots aligned with `--co-modal-*` tokens.
 */
@Component({
  selector: 'co-modal-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoButton, CoIcon],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <section class="co-modal-shell" [class.co-modal-shell--never-scroll]="scrollable() === 'never'">
      @if (hasHeader()) {
        <header
          class="co-modal-header"
          [class.co-modal-header--compact]="padding() === 'compact'"
          [class.co-modal-header--single]="!subtitle()"
        >
          <div class="co-modal-heading" [class.co-modal-heading--single]="!subtitle()">
            @if (icon()) {
              <span class="co-modal-icon" aria-hidden="true">
                <co-icon [icon]="icon()!" size="1.15rem" />
              </span>
            }
            <div class="co-modal-title-group">
              @if (title()) {
                <h2 class="co-modal-title">{{ title() }}</h2>
              }
              @if (subtitle()) {
                <p class="co-modal-subtitle">{{ subtitle() }}</p>
              }
              <ng-content select="[coModalHeader]" />
            </div>
          </div>
          @if (showCloseButton()) {
            <co-button
              variant="ghost"
              size="sm"
              icon="close"
              [iconOnly]="true"
              [rounded]="true"
              [disabled]="busy()"
              [ariaLabel]="resolvedCloseAriaLabel()"
              (clicked)="closed.emit()"
            />
          }
        </header>
      }

      <div
        class="co-modal-body"
        [class.co-modal-body--none]="padding() === 'none'"
        [class.co-modal-body--compact]="padding() === 'compact'"
        [attr.data-overflow]="resolvedOverflow()"
        [attr.data-hide-scrollbar]="hideScrollbar()"
      >
        <ng-content />
      </div>

      <footer
        class="co-modal-footer"
        [class.co-modal-footer--compact]="padding() === 'compact'"
      >
        <ng-content select="[coModalFooter]" />
      </footer>
    </section>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: var(--co-modal-max-height, 92dvh);
        overflow: hidden;
      }
      .co-modal-shell {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: 100%;
        overflow: hidden;
        background: var(--co-modal-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-modal-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-modal-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-modal-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
        flex-shrink: 0;
        padding: 1rem var(--co-modal-padding, 1.25rem);
        background: var(--co-modal-header-bg, var(--co-modal-bg, var(--co-surface-layer-1, #ffffff)));
        border-bottom: 1px solid var(--co-modal-border, var(--co-border-subtle, #deded9));
      }
      .co-modal-header--compact {
        padding: 0.75rem 1rem;
      }
      .co-modal-header--single {
        align-items: center;
      }
      .co-modal-heading {
        display: flex;
        align-items: flex-start;
        gap: 0.7rem;
        min-width: 0;
        flex: 1;
      }
      .co-modal-heading--single {
        align-items: center;
      }
      .co-modal-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: var(--co-radius-md, 6px);
        background: color-mix(in srgb, var(--co-accent, #1652cc) 14%, transparent);
        color: var(--co-accent, #1652cc);
        flex-shrink: 0;
      }
      .co-modal-title-group {
        min-width: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }
      .co-modal-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 600;
        line-height: 1.3;
        color: var(--co-modal-text, var(--co-text-primary, #1d1d1b));
        overflow-wrap: anywhere;
      }
      .co-modal-subtitle {
        margin: 0;
        font-size: 0.84rem;
        line-height: 1.45;
        color: var(--co-modal-muted, var(--co-text-secondary, #4a4a46));
        overflow-wrap: anywhere;
      }
      .co-modal-body {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        padding: var(--co-modal-padding, 1.25rem);
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      @supports not selector(::-webkit-scrollbar) {
        .co-modal-body {
          scrollbar-width: thin;
          scrollbar-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent))
            var(--co-scrollbar-track, transparent);
        }
      }
      .co-modal-body[data-hide-scrollbar='both'] {
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .co-modal-body[data-hide-scrollbar='both']::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      .co-modal-body[data-hide-scrollbar='x']::-webkit-scrollbar:horizontal {
        display: none;
        height: 0;
      }
      .co-modal-body[data-hide-scrollbar='y']::-webkit-scrollbar:vertical {
        display: none;
        width: 0;
      }
      .co-modal-body--compact {
        padding: 0.9rem 1rem;
      }
      .co-modal-body--none {
        padding: 0;
      }
      .co-modal-body[data-overflow='none'] {
        overflow-x: hidden;
        overflow-y: hidden;
      }
      .co-modal-body[data-overflow='x'] {
        overflow-x: auto;
        overflow-y: hidden;
      }
      .co-modal-body[data-overflow='y'],
      .co-modal-body[data-overflow='auto'] {
        overflow-x: hidden;
        overflow-y: auto;
      }
      .co-modal-body[data-overflow='both'] {
        overflow-x: auto;
        overflow-y: auto;
      }
      .co-modal-body::-webkit-scrollbar {
        width: var(--co-scrollbar-size, 6px);
        height: var(--co-scrollbar-size, 6px);
      }
      .co-modal-body::-webkit-scrollbar-track {
        background: var(--co-scrollbar-track, transparent);
      }
      .co-modal-body::-webkit-scrollbar-thumb {
        background-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent));
        border-radius: var(--co-scrollbar-radius, 9999px);
      }
      .co-modal-body::-webkit-scrollbar-thumb:hover {
        background-color: var(--co-scrollbar-thumb-hover, var(--co-text-secondary, #4a4a46));
      }
      .co-modal-body::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
      .co-modal-body::-webkit-scrollbar-corner {
        background: transparent;
      }
      .co-modal-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
        flex-shrink: 0;
        padding: 0.8rem var(--co-modal-padding, 1.25rem);
        background: var(--co-modal-footer-bg, var(--co-surface-layer-2, #ecece9));
        border-top: 1px solid var(--co-modal-border, var(--co-border-subtle, #deded9));
      }
      .co-modal-footer--compact {
        padding: 0.65rem 1rem;
      }
      .co-modal-footer:empty {
        display: none;
      }
    `,
  ],
})
export class CoModalShell {
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly icon = input<MaterialIcon | undefined>(undefined);
  readonly showCloseButton = input<boolean>(true);
  readonly customHeader = input<boolean>(false);
  readonly padding = input<CoModalPadding>('normal');
  readonly scrollable = input<CoModalScrollable>('auto');
  /** Granular overflow axis control (`'none' | 'x' | 'y' | 'both' | 'auto'`). Overrides `scrollable` when provided. */
  readonly overflow = input<CoOverflowMode | undefined>(undefined);
  /** Visually hide scrollbar track(s) while keeping scrolling functional (`'none' | 'x' | 'y' | 'both'`). */
  readonly hideScrollbar = input<CoHideScrollbarMode>('none');
  readonly busy = input<boolean>(false);
  readonly closeAriaLabel = input<string | undefined>(undefined);

  readonly closed = output<void>();

  protected readonly resolvedOverflow = computed<CoOverflowMode>(() => {
    const explicit = this.overflow();
    if (explicit) return explicit;
    return this.scrollable() === 'never' ? 'none' : 'y';
  });

  protected readonly hasHeader = computed(
    () => Boolean(this.title() || this.subtitle() || this.icon() || this.customHeader()),
  );

  protected readonly resolvedCloseAriaLabel = computed(
    () => this.closeAriaLabel() ?? this.labels?.common?.close ?? 'Close',
  );
}
