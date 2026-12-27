import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import { CoIcon } from './icon.component';

export interface CoAccordionItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly content: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}

/**
 * Accessible smoothly-animated Accordion (`co-accordion`) supporting single or multiple
 * expanded sections, icons, subtitles, disabled entries, and CSS token parameterization.
 */
@Component({
  selector: 'co-accordion',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="co-accordion">
      @for (item of items(); track item.id) {
        <section
          class="co-acc-item"
          [class.co-acc-item--open]="isExpanded(item.id)"
          [class.co-acc-item--disabled]="item.disabled ?? false"
        >
          <h3 class="co-acc-heading">
            <button
              type="button"
              class="co-acc-trigger"
              [id]="'co-acc-btn-' + item.id"
              [disabled]="item.disabled ?? false"
              [attr.aria-expanded]="isExpanded(item.id)"
              [attr.aria-controls]="'co-acc-panel-' + item.id"
              (click)="toggle(item)"
            >
              @if (item.icon) {
                <co-icon class="co-acc-lead" [icon]="item.icon" size="1.15rem" />
              }
              <span class="co-acc-titles">
                <span class="co-acc-title">{{ item.title }}</span>
                @if (item.subtitle) {
                  <small class="co-acc-subtitle">{{ item.subtitle }}</small>
                }
              </span>
              <co-icon
                class="co-acc-chevron"
                icon="expand_more"
                size="1.2rem"
              />
            </button>
          </h3>

          <div
            class="co-acc-collapse"
            role="region"
            [id]="'co-acc-panel-' + item.id"
            [attr.aria-labelledby]="'co-acc-btn-' + item.id"
          >
            <div class="co-acc-inner">
              <p class="co-acc-body">{{ item.content }}</p>
            </div>
          </div>
        </section>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-accordion {
        display: flex;
        flex-direction: column;
        border: 1px solid var(--co-accordion-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-accordion-radius, var(--co-radius-md, 6px));
        background: var(--co-accordion-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-accordion-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-accordion-font, var(--co-font-sans, system-ui, sans-serif));
        overflow: hidden;
      }
      .co-acc-item + .co-acc-item {
        border-top: 1px solid var(--co-accordion-border, var(--co-border-subtle, #deded9));
      }
      .co-acc-heading {
        margin: 0;
      }
      .co-acc-trigger {
        width: 100%;
        display: flex;
        align-items: center;
        gap: var(--co-space-3, 0.75rem);
        padding: 0.85rem 1rem;
        border: 0;
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition: background-color 140ms ease;
      }
      .co-acc-trigger:hover:not(:disabled) {
        background: var(--co-accordion-hover-bg, var(--co-surface-layer-2, #ecece9));
      }
      .co-acc-trigger:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-acc-lead {
        color: var(--co-accent, #1652cc);
      }
      .co-acc-titles {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }
      .co-acc-title {
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.35;
      }
      .co-acc-subtitle {
        font-size: 0.76rem;
        color: var(--co-accordion-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-acc-chevron {
        color: var(--co-accordion-muted, var(--co-text-secondary, #4a4a46));
        transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-acc-item--open .co-acc-chevron {
        transform: rotate(180deg);
      }
      .co-acc-collapse {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        transition:
          grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 200ms ease;
      }
      .co-acc-item--open .co-acc-collapse {
        grid-template-rows: 1fr;
        opacity: 1;
      }
      .co-acc-inner {
        overflow: hidden;
      }
      .co-acc-body {
        margin: 0;
        padding: 0 1rem 0.95rem;
        font-size: 0.84rem;
        line-height: 1.55;
        color: var(--co-accordion-muted, var(--co-text-secondary, #4a4a46));
      }
      @media (prefers-reduced-motion: reduce) {
        .co-acc-collapse,
        .co-acc-chevron {
          transition: none;
        }
      }
    `,
  ],
})
export class CoAccordion {
  readonly items = input<readonly CoAccordionItem[]>([]);
  readonly multiple = input<boolean>(false);
  readonly expandedIds = model<readonly string[]>([]);

  readonly expandedChange = output<readonly string[]>();

  protected isExpanded(id: string): boolean {
    return this.expandedIds().includes(id);
  }

  toggle(item: CoAccordionItem): void {
    if (item.disabled) return;
    const current = this.expandedIds();
    const open = current.includes(item.id);
    const next = this.multiple()
      ? open
        ? current.filter((id) => id !== item.id)
        : [...current, item.id]
      : open
        ? []
        : [item.id];
    this.expandedIds.set(next);
    this.expandedChange.emit(next);
  }
}
