import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CoMenuPanel, type CoMenuItem } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';

/**
 * Floating viewport-clamped overlay (`co-context-menu-overlay`) that renders
 * resolved context menu items via `CoMenuPanel`, preserving text selection/focus
 * and inheriting component `[color]`.
 */
@Component({
  selector: 'co-context-menu-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenuPanel],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <div
      #surfaceEl
      class="co-ctx-surface"
      [style.left.px]="clampedX()"
      [style.top.px]="clampedY()"
      (contextmenu)="$event.preventDefault()"
    >
      <co-menu-panel
        #panel
        [items]="items()"
        [ariaLabel]="ariaLabel()"
        [preserveFocus]="true"
        [submenuFlipLeft]="flipSubmenusLeft()"
        (itemSelect)="itemSelect.emit($event)"
        (requestClose)="requestClose.emit()"
      />
    </div>
  `,
  styles: [
    `
      :host {
        position: fixed;
        inset: 0;
        z-index: var(--co-z-context-menu, 1500);
        pointer-events: none;
      }
      .co-ctx-surface {
        position: fixed;
        pointer-events: auto;
        min-width: 210px;
        max-width: min(320px, calc(100vw - 16px));
        padding: 0.35rem;
        border-radius: var(--co-menu-radius, var(--co-radius-lg, 10px));
        background: var(--co-menu-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-menu-border, var(--co-border-subtle, #deded9));
        box-shadow: var(--co-menu-shadow, var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.26)));
        animation: co-ctx-in 150ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      @keyframes co-ctx-in {
        from {
          opacity: 0;
          transform: scale(0.96);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-ctx-surface {
          animation: none;
        }
      }
    `,
  ],
})
export class CoContextMenuOverlay {
  readonly items = input.required<readonly CoMenuItem[]>();
  readonly x = input<number>(0);
  readonly y = input<number>(0);
  readonly ariaLabel = input<string>('Context menu');

  readonly itemSelect = output<CoMenuItem>();
  readonly requestClose = output<void>();

  private readonly surfaceEl = viewChild<ElementRef<HTMLElement>>('surfaceEl');
  private readonly panel = viewChild<CoMenuPanel>('panel');

  protected readonly clampedX = signal<number>(0);
  protected readonly clampedY = signal<number>(0);
  protected readonly flipSubmenusLeft = signal<boolean>(false);

  constructor() {
    afterNextRender(() => {
      this.reposition();
    });
  }

  reposition(): void {
    const margin = 8;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const rect = this.surfaceEl()?.nativeElement.getBoundingClientRect();
    const width = rect && rect.width > 0 ? rect.width : 220;
    const height = rect && rect.height > 0 ? rect.height : 200;

    const rawX = this.x();
    const rawY = this.y();

    const finalX = Math.max(margin, Math.min(rawX, vw - width - margin));
    const finalY = Math.max(margin, Math.min(rawY, vh - height - margin));

    this.clampedX.set(finalX);
    this.clampedY.set(finalY);
    this.flipSubmenusLeft.set(finalX + width + 200 > vw - margin);
  }

  focusFirstItem(): void {
    this.panel()?.focusFirst();
  }

  containsNode(node: Node | null): boolean {
    if (!node) return false;
    return Boolean(this.surfaceEl()?.nativeElement.contains(node));
  }
}
