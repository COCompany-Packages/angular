import { DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { CoContextMenuService } from './context-menu.service';
import type { CoContextMenuItemsSource, CoContextMenuMode } from './context-menu.types';

/**
 * Directive (`[coContextMenu]`) that attaches contextual right-click options
 * to any element or component, with automatic `DestroyRef` cleanup.
 */
@Directive({
  selector: '[coContextMenu]',
  standalone: true,
})
export class CoContextMenuDirective<TData = unknown> {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly service = inject(CoContextMenuService);
  private readonly destroyRef = inject(DestroyRef);

  readonly coContextMenu = input.required<CoContextMenuItemsSource<TData>>();
  readonly coContextMenuData = input<TData | undefined>(undefined);
  readonly coContextMenuMode = input<CoContextMenuMode>('inherit');
  readonly coContextMenuDisabled = input<boolean>(false);
  readonly coContextMenuColor = input<string | null>(null);

  constructor() {
    this.service.registerElement<TData>(
      this.el.nativeElement,
      {
        items: (ctx) => {
          const src = this.coContextMenu();
          return typeof src === 'function' ? src(ctx) : src;
        },
        data: () => this.coContextMenuData() as TData,
        mode: () => this.coContextMenuMode(),
        disabled: () => this.coContextMenuDisabled(),
        color: () => this.coContextMenuColor(),
      },
      this.destroyRef,
    );
  }
}
