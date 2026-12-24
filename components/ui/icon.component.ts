import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import type { IconFontSet, MaterialIcon } from '@co-company/angular';

@Component({
  selector: 'co-icon',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <span class="co-icon-container" [attr.aria-hidden]="ariaLabel() ? null : 'true'">
      <mat-icon
        [attr.role]="ariaLabel() ? 'img' : null"
        [attr.aria-label]="ariaLabel() || null"
        [fontSet]="fontSet()"
        [style.--co-icon-size]="size()"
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
  readonly icon = input.required<MaterialIcon>();
  readonly color = input<string>('currentColor');
  readonly size = input<string>('1.25rem');
  readonly fontSet = input<IconFontSet>('material-icons-outlined');
  readonly ariaLabel = input<string>('');
}
