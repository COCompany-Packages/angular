import { Component, computed, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CO_ICON_CONFIG, type IconFontSet, type MaterialIcon } from '@co-company/angular';

@Component({
  selector: 'co-icon',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <span class="co-icon-container" [attr.aria-hidden]="ariaLabel() ? null : 'true'">
      <mat-icon
        [attr.role]="ariaLabel() ? 'img' : null"
        [attr.aria-label]="ariaLabel() || null"
        [fontSet]="resolvedFontSet()"
        [style.--co-icon-size]="resolvedSize()"
        [style.--co-icon-color]="color()"
        >{{ icon() }}</mat-icon
      >
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        vertical-align: middle;
        line-height: 1;
      }
      .co-icon-container {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
      mat-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--co-icon-size, 1.25rem);
        height: var(--co-icon-size, 1.25rem);
        font-size: var(--co-icon-size, 1.25rem);
        line-height: 1;
        color: var(--co-icon-color, currentColor);
      }
    `,
  ],
})
export class CoIcon {
  private readonly iconConfig = inject(CO_ICON_CONFIG, { optional: true });

  readonly icon = input.required<MaterialIcon>();
  readonly color = input<string>('currentColor');
  readonly size = input<string | undefined>(undefined);
  readonly fontSet = input<IconFontSet | undefined>(undefined);
  readonly ariaLabel = input<string>('');

  protected readonly resolvedSize = computed<string>(
    () => this.size() ?? this.iconConfig?.defaultSize ?? '1.25rem',
  );

  protected readonly resolvedFontSet = computed<IconFontSet>(
    () => this.fontSet() ?? this.iconConfig?.fontSet ?? 'material-icons-outlined',
  );
}
