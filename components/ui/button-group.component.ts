import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type CoButtonGroupOrientation = 'horizontal' | 'vertical';

/**
 * Accessible button group container (`co-button-group`) that visually unifies
 * `<co-button>`, `<co-menu>`, or native buttons horizontally or vertically.
 */
@Component({
  selector: 'co-button-group',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.co-bg-host--full]': 'fullWidth()',
  },
  template: `
    <div
      class="co-btn-group"
      role="group"
      [attr.aria-label]="ariaLabel()"
      [class.co-btn-group--vertical]="orientation() === 'vertical'"
      [class.co-btn-group--attached]="attached()"
      [class.co-btn-group--spaced]="!attached()"
      [class.co-btn-group--full]="fullWidth()"
    >
      <ng-content />
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
      }
      :host(.co-bg-host--full) {
        display: flex;
        width: 100%;
      }
      .co-btn-group {
        display: inline-flex;
        align-items: stretch;
      }
      .co-btn-group--vertical {
        flex-direction: column;
      }
      .co-btn-group--spaced {
        gap: var(--co-btn-group-gap, var(--co-space-2, 0.5rem));
        flex-wrap: wrap;
      }
      .co-btn-group--full {
        width: 100%;
      }
      .co-btn-group--full > ::ng-deep * {
        flex: 1;
      }
      .co-btn-group--full > ::ng-deep co-button > .co-btn {
        width: 100%;
      }
      /* Attached horizontal button group: merge inner borders & flatten inner corners */
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep co-menu > .co-menu-root,
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep co-menu .co-menu-trigger {
        height: 100%;
      }
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep *:not(:first-child) {
        margin-left: -1px;
      }
      .co-btn-group--attached:not(.co-btn-group--vertical)
        > ::ng-deep *:not(:first-child):not(:last-child)
        > .co-btn,
      .co-btn-group--attached:not(.co-btn-group--vertical)
        > ::ng-deep *:not(:first-child):not(:last-child)
        .co-menu-trigger,
      .co-btn-group--attached:not(.co-btn-group--vertical)
        > ::ng-deep button:not(:first-child):not(:last-child) {
        border-radius: 0;
      }
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep *:first-child > .co-btn,
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep *:first-child .co-menu-trigger,
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep button:first-child {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep *:last-child > .co-btn,
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep *:last-child .co-menu-trigger,
      .co-btn-group--attached:not(.co-btn-group--vertical) > ::ng-deep button:last-child {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
      }
      /* Attached vertical button group */
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep *:not(:first-child) {
        margin-top: -1px;
      }
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep * > .co-btn {
        width: 100%;
      }
      .co-btn-group--attached.co-btn-group--vertical
        > ::ng-deep *:not(:first-child):not(:last-child)
        > .co-btn,
      .co-btn-group--attached.co-btn-group--vertical
        > ::ng-deep button:not(:first-child):not(:last-child) {
        border-radius: 0;
      }
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep *:first-child > .co-btn,
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep button:first-child {
        border-bottom-left-radius: 0;
        border-bottom-right-radius: 0;
      }
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep *:last-child > .co-btn,
      .co-btn-group--attached.co-btn-group--vertical > ::ng-deep button:last-child {
        border-top-left-radius: 0;
        border-top-right-radius: 0;
      }
      /* Keep hovered/focused button border cleanly above neighbors */
      .co-btn-group--attached > ::ng-deep *:hover,
      .co-btn-group--attached > ::ng-deep *:focus-within {
        position: relative;
        z-index: 2;
      }
    `,
  ],
})
export class CoButtonGroup {
  readonly orientation = input<CoButtonGroupOrientation>('horizontal');
  readonly attached = input<boolean>(true);
  readonly fullWidth = input<boolean>(false);
  readonly ariaLabel = input<string>('Button group');
}
