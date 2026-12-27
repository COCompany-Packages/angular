import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import {
  CoButton,
  type CoButtonShape,
  type CoButtonSize,
  type CoButtonVariant,
} from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoCommandService } from './command.service';

/**
 * OS-aware trigger button (`co-command-trigger`) that displays the adapted
 * keyboard shortcut (`⌘K` on macOS, `Ctrl+K` on Windows/Linux) and opens
 * the `MatDialog`-backed Command Palette via `CoCommandService`.
 */
@Component({
  selector: 'co-command-trigger',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoButton],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <co-button
      [variant]="variant()"
      [size]="size()"
      [shape]="shape()"
      [icon]="icon()"
      [disabled]="disabled()"
      [shortcut]="formattedShortcut()"
      [ariaLabel]="resolvedAriaLabel()"
      (clicked)="openPalette()"
    >
      {{ label() }}
    </co-button>
  `,
})
export class CoCommandTrigger {
  private readonly commandService = inject(CoCommandService);
  private readonly colorDir = inject(CoColorDirective);

  readonly label = input<string>('Commands');
  readonly icon = input<MaterialIcon>('search');
  readonly variant = input<CoButtonVariant>('outline');
  readonly size = input<CoButtonSize>('sm');
  readonly shape = input<CoButtonShape>('default');
  readonly disabled = input<boolean>(false);
  /** Shortcut displayed in the badge; defaults to `CoCommandService.paletteShortcut` (`'mod+k'`). */
  readonly shortcut = input<string | null>(null);
  readonly ariaLabel = input<string>('');
  readonly placeholder = input<string | undefined>(undefined);
  readonly emptyMessage = input<string | undefined>(undefined);

  protected readonly formattedShortcut = computed<string | null>(() => {
    const raw = this.shortcut() ?? this.commandService.paletteShortcut;
    const formatted = this.commandService.formatShortcut(raw);
    return formatted || null;
  });

  protected readonly resolvedAriaLabel = computed<string>(() => {
    const explicit = this.ariaLabel().trim();
    if (explicit) return explicit;
    const sc = this.formattedShortcut();
    return sc ? `${this.label()} (${sc})` : this.label();
  });

  protected openPalette(): void {
    this.commandService.openPalette({
      ...(this.placeholder() !== undefined ? { palettePlaceholder: this.placeholder() } : {}),
      ...(this.emptyMessage() !== undefined ? { paletteEmptyMessage: this.emptyMessage() } : {}),
      ...(this.colorDir.resolvedColor() ? { color: this.colorDir.resolvedColor() } : {}),
    });
  }
}
