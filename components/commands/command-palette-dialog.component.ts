import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { applyColorVarsToElement } from '@co-company/angular';
import { CoBadge, CoIcon } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';
import type { CoCommand, CoCommandExecutionResult } from './command.types';

export interface CoCommandPaletteDialogContext {
  readonly placeholder: string;
  readonly emptyMessage: string;
  readonly ariaLabel: string;
  readonly getCommands: () => readonly CoCommand[];
  readonly isEnabled: (command: CoCommand) => boolean;
  readonly isRunning: (id: string) => boolean;
  readonly formatShortcut: (shortcut?: string) => string;
  readonly execute: (id: string) => Promise<CoCommandExecutionResult>;
  readonly color?: string | null;
}

interface GroupedCommands {
  readonly group: string;
  readonly items: readonly { readonly command: CoCommand; readonly flatIndex: number }[];
}

/**
 * Accessible `MatDialog`-backed Command Palette (`co-command-palette-dialog`)
 * with instant search, grouping, keyboard navigation, ARIA combobox/listbox
 * semantics, and OS-aware shortcut chips.
 */
@Component({
  selector: 'co-command-palette-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoBadge, CoIcon],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <section
      class="co-cmd-dlg"
      role="region"
      [attr.aria-label]="data.ariaLabel"
    >
      <div class="co-cmd-dlg-search">
        <co-icon icon="search" size="1.2rem" />
        <input
          #queryInput
          type="text"
          class="co-cmd-dlg-input"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          [attr.aria-controls]="listboxId"
          [attr.aria-activedescendant]="activeOptionId()"
          [attr.aria-label]="data.placeholder"
          [placeholder]="data.placeholder"
          [value]="query()"
          (input)="onQueryInput($event)"
          (keydown)="onKeydown($event)"
        />
        <co-badge
          class="co-cmd-dlg-esc"
          text="ESC"
          variant="neutral"
          shape="rounded"
          size="sm"
          [bordered]="true"
          [monospace]="true"
        />
      </div>

      <div
        class="co-cmd-dlg-results"
        [id]="listboxId"
        role="listbox"
        [attr.aria-label]="data.ariaLabel"
      >
        @if (filteredCommands().length === 0) {
          <p class="co-cmd-dlg-empty" role="status">{{ data.emptyMessage }}</p>
        } @else {
          @for (section of groupedCommands(); track section.group) {
            @if (section.group) {
              <div class="co-cmd-dlg-group-header" role="presentation">{{ section.group }}</div>
            }
            @for (entry of section.items; track entry.command.id) {
              @let enabled = data.isEnabled(entry.command);
              @let running = data.isRunning(entry.command.id);
              <button
                type="button"
                role="option"
                class="co-cmd-dlg-item"
                [id]="optionId(entry.flatIndex)"
                [class.co-cmd-dlg-item--active]="highlightedIndex() === entry.flatIndex"
                [disabled]="!enabled"
                [attr.aria-selected]="highlightedIndex() === entry.flatIndex"
                [attr.aria-disabled]="!enabled"
                (mouseenter)="highlightedIndex.set(entry.flatIndex)"
                (click)="selectCommand(entry.command)"
              >
                @if (entry.command.icon) {
                  <co-icon class="co-cmd-dlg-icon" [icon]="entry.command.icon" size="1.15rem" />
                }
                <span class="co-cmd-dlg-text">
                  <span class="co-cmd-dlg-label">{{ entry.command.label }}</span>
                  @if (entry.command.description) {
                    <small class="co-cmd-dlg-desc">{{ entry.command.description }}</small>
                  }
                </span>
                @if (running) {
                  <co-badge text="Running" variant="info" size="sm" />
                }
                @if (entry.command.shortcut) {
                  <co-badge
                    class="co-cmd-dlg-shortcut"
                    [text]="data.formatShortcut(entry.command.shortcut)"
                    variant="neutral"
                    shape="rounded"
                    size="sm"
                    [bordered]="true"
                    [monospace]="true"
                  />
                }
              </button>
            }
          }
        }
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        font-family: var(--co-cmd-font, var(--co-font-sans, system-ui, sans-serif));
        color: var(--co-cmd-text, var(--co-text-primary, #1d1d1b));
        background: var(--co-cmd-bg, var(--co-surface-layer-1, #ffffff));
      }
      .co-cmd-dlg {
        display: flex;
        flex-direction: column;
        width: 100%;
      }
      .co-cmd-dlg-search {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.85rem 1rem;
        border-bottom: 1px solid var(--co-cmd-border, var(--co-border-subtle, #deded9));
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-cmd-dlg-input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--co-cmd-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.94rem;
      }
      .co-cmd-dlg-input::placeholder {
        color: var(--co-text-helper, #61615c);
      }
      .co-cmd-dlg-esc,
      .co-cmd-dlg-shortcut {
        flex-shrink: 0;
      }
      .co-cmd-dlg-results {
        max-height: min(56vh, 380px);
        overflow-y: auto;
        padding: 0.45rem;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .co-cmd-dlg-group-header {
        padding: 0.45rem 0.65rem 0.2rem;
        font-size: 0.7rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--co-text-helper, #61615c);
      }
      .co-cmd-dlg-empty {
        margin: 0;
        padding: 1.75rem 1rem;
        text-align: center;
        font-size: 0.86rem;
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-cmd-dlg-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.58rem 0.75rem;
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition:
          background-color 140ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cmd-dlg-item:focus-visible {
        outline: 2px solid var(--co-cmd-accent, var(--co-accent, #1652cc));
        outline-offset: -2px;
      }
      .co-cmd-dlg-item--active {
        background: var(--co-cmd-surface, var(--co-surface-layer-2, #ecece9));
      }
      .co-cmd-dlg-item--active .co-cmd-dlg-shortcut {
        --co-badge-color: var(--co-cmd-accent, var(--co-accent, #1652cc));
        --co-badge-bg: color-mix(in srgb, var(--co-cmd-accent, var(--co-accent, #1652cc)) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--co-cmd-accent, var(--co-accent, #1652cc)) 45%, transparent);
      }
      .co-cmd-dlg-item:active:not(:disabled) {
        transform: scale(0.99);
      }
      .co-cmd-dlg-item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-cmd-dlg-icon {
        color: var(--co-cmd-accent, var(--co-accent, #1652cc));
        flex-shrink: 0;
      }
      .co-cmd-dlg-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }
      .co-cmd-dlg-label {
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.25;
      }
      .co-cmd-dlg-desc {
        font-size: 0.75rem;
        line-height: 1.3;
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
    `,
  ],
})
export class CoCommandPaletteDialog {
  readonly dialogRef = inject(MatDialogRef<CoCommandPaletteDialog>);
  readonly data = inject<CoCommandPaletteDialogContext>(MAT_DIALOG_DATA);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly queryInput = viewChild<ElementRef<HTMLInputElement>>('queryInput');

  constructor() {
    if (this.data.color) {
      applyColorVarsToElement(this.hostEl.nativeElement, this.data.color);
    }
  }

  protected readonly listboxId = 'co-cmd-dlg-listbox';
  protected readonly query = signal<string>('');
  protected readonly highlightedIndex = signal<number>(0);

  protected readonly filteredCommands = computed<readonly CoCommand[]>(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.data.getCommands();
    if (!q) return list;
    return list.filter((item) => {
      const hay = [
        item.label,
        item.description ?? '',
        item.group ?? '',
        ...(item.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  });

  protected readonly groupedCommands = computed<readonly GroupedCommands[]>(() => {
    const items = this.filteredCommands();
    const groupMap = new Map<string, { command: CoCommand; flatIndex: number }[]>();
    items.forEach((command, flatIndex) => {
      const key = command.group?.trim() ?? '';
      const bucket = groupMap.get(key);
      if (bucket) {
        bucket.push({ command, flatIndex });
      } else {
        groupMap.set(key, [{ command, flatIndex }]);
      }
    });
    return Array.from(groupMap.entries(), ([group, entries]) => ({ group, items: entries }));
  });

  protected readonly activeOptionId = computed<string | null>(() => {
    const list = this.filteredCommands();
    const idx = this.highlightedIndex();
    if (list.length === 0 || idx < 0 || idx >= list.length) return null;
    return this.optionId(idx);
  });

  protected optionId(index: number): string {
    return `co-cmd-opt-${index}`;
  }

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.highlightedIndex.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const list = this.filteredCommands();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (list.length > 0) {
        this.highlightedIndex.update((i) => (i + 1) % list.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (list.length > 0) {
        this.highlightedIndex.update((i) => (i - 1 + list.length) % list.length);
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.highlightedIndex.set(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      if (list.length > 0) {
        this.highlightedIndex.set(list.length - 1);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = list[this.highlightedIndex()];
      if (target) {
        void this.selectCommand(target);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.dialogRef.close();
    }
  }

  protected async selectCommand(command: CoCommand): Promise<void> {
    if (!this.data.isEnabled(command)) return;
    this.dialogRef.close(command.id);
    await this.data.execute(command.id);
  }

  focusSearch(): void {
    this.queryInput()?.nativeElement.focus();
  }
}
