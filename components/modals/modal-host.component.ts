import { NgTemplateOutlet } from '@angular/common';
import {
  type AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ComponentRef,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { applyColorVarsToElement } from '@co-company/angular';
import { CoButton } from '@co-company/angular/components/ui';
import { CoModalShell } from './modal-shell.component';
import {
  CO_MODAL_DATA,
  CO_MODAL_REF,
  type CoModalAction,
  type CoModalHostPayload,
  CoModalRef,
  type CoModalTemplateContext,
} from './modal.tokens';

/**
 * @internal Dynamic host component mounted inside `MatDialog` by `CoModalService`.
 * Renders arbitrary standalone components or `TemplateRef`s with optional `CoModalShell`
 * chrome, zero X/Y overflow, `inputs` signal binding, `color`, and per-instance `tokens`.
 */
@Component({
  selector: 'co-modal-host',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, CoButton, CoModalShell],
  template: `
    @if (payload.useChrome) {
      <co-modal-shell
        [title]="modalRef.title()"
        [subtitle]="modalRef.subtitle()"
        [icon]="payload.config.icon"
        [showCloseButton]="showCloseBtn()"
        [padding]="resolvedPadding()"
        [scrollable]="resolvedScrollable()"
        [overflow]="resolvedOverflow()"
        [hideScrollbar]="resolvedHideScrollbar()"
        [busy]="modalRef.busy()"
        (closed)="modalRef.close()"
      >
        @if (payload.template) {
          <ng-container
            *ngTemplateOutlet="payload.template; context: templateContext"
          />
        } @else {
          <ng-container #portalHost />
        }

        @if (actions().length > 0) {
          <div coModalFooter class="co-modal-host-actions">
            @for (action of actions(); track action.label + '-' + $index) {
              <co-button
                [variant]="action.variant ?? 'outline'"
                [icon]="action.icon ?? null"
                [disabled]="(action.disabled ?? false) || modalRef.busy()"
                (clicked)="onActionClick(action)"
              >
                {{ action.label }}
              </co-button>
            }
          </div>
        }
      </co-modal-shell>
    } @else {
      <div
        class="co-modal-bare"
        [class.co-modal-bare--compact]="resolvedPadding() === 'compact'"
        [class.co-modal-bare--normal]="resolvedPadding() === 'normal'"
        [attr.data-overflow]="resolvedOverflow()"
        [attr.data-hide-scrollbar]="resolvedHideScrollbar()"
      >
        @if (payload.template) {
          <ng-container
            *ngTemplateOutlet="payload.template; context: templateContext"
          />
        } @else {
          <ng-container #portalHost />
        }
      </div>
    }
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
      .co-modal-bare {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        max-width: 100%;
        max-height: 100%;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
      }
      @supports not selector(::-webkit-scrollbar) {
        .co-modal-bare {
          scrollbar-width: thin;
          scrollbar-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent))
            var(--co-scrollbar-track, transparent);
        }
      }
      .co-modal-bare[data-hide-scrollbar='both'] {
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .co-modal-bare[data-hide-scrollbar='both']::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      .co-modal-bare[data-hide-scrollbar='x']::-webkit-scrollbar:horizontal {
        display: none;
        height: 0;
      }
      .co-modal-bare[data-hide-scrollbar='y']::-webkit-scrollbar:vertical {
        display: none;
        width: 0;
      }
      .co-modal-bare--compact {
        padding: 0.9rem 1rem;
      }
      .co-modal-bare--normal {
        padding: var(--co-modal-padding, 1.25rem);
      }
      .co-modal-bare[data-overflow='none'] {
        overflow-x: hidden;
        overflow-y: hidden;
      }
      .co-modal-bare[data-overflow='x'] {
        overflow-x: auto;
        overflow-y: hidden;
      }
      .co-modal-bare[data-overflow='y'],
      .co-modal-bare[data-overflow='auto'] {
        overflow-x: hidden;
        overflow-y: auto;
      }
      .co-modal-bare[data-overflow='both'] {
        overflow-x: auto;
        overflow-y: auto;
      }
      .co-modal-bare::-webkit-scrollbar {
        width: var(--co-scrollbar-size, 6px);
        height: var(--co-scrollbar-size, 6px);
      }
      .co-modal-bare::-webkit-scrollbar-track {
        background: var(--co-scrollbar-track, transparent);
      }
      .co-modal-bare::-webkit-scrollbar-thumb {
        background-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent));
        border-radius: var(--co-scrollbar-radius, 9999px);
      }
      .co-modal-bare::-webkit-scrollbar-thumb:hover {
        background-color: var(--co-scrollbar-thumb-hover, var(--co-text-secondary, #4a4a46));
      }
      .co-modal-bare::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
      .co-modal-bare::-webkit-scrollbar-corner {
        background: transparent;
      }
      .co-modal-host-actions {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoModalHost implements AfterViewInit {
  protected readonly payload = inject<CoModalHostPayload>(MAT_DIALOG_DATA);
  protected readonly modalRef = this.payload.modalRef;
  private readonly matDialogRef = inject(MatDialogRef<CoModalHost, unknown>);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly parentInjector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly portalHost = viewChild('portalHost', { read: ViewContainerRef });

  private mountedComponentRef: ComponentRef<unknown> | null = null;

  protected readonly showCloseBtn = computed(
    () => (this.payload.config.showCloseButton ?? true) && this.payload.closable,
  );

  protected readonly resolvedPadding = computed(() => {
    if (this.payload.config.padding) return this.payload.config.padding;
    return this.payload.useChrome ? 'normal' : 'none';
  });

  protected readonly resolvedScrollable = computed(
    () => this.payload.config.scrollable ?? 'auto',
  );

  protected readonly resolvedOverflow = computed(
    () => this.payload.config.overflow ?? (this.resolvedScrollable() === 'never' ? 'none' : 'y'),
  );

  protected readonly resolvedHideScrollbar = computed(
    () => this.payload.config.hideScrollbar ?? 'none',
  );

  protected readonly actions = computed(() => this.payload.config.actions ?? []);

  protected readonly templateContext: CoModalTemplateContext<unknown, unknown> = {
    $implicit: this.payload.config.data,
    data: this.payload.config.data,
    modalRef: this.modalRef as CoModalRef<unknown, null>,
    close: (result?: unknown) => this.modalRef.close(result),
  };

  constructor() {
    this.modalRef._attachDialogRef(this.matDialogRef);
    const el = this.hostEl.nativeElement;
    if (this.payload.config.color) {
      applyColorVarsToElement(el, this.payload.config.color);
    }
    if (this.payload.config.tokens) {
      for (const [token, value] of Object.entries(this.payload.config.tokens)) {
        el.style.setProperty(token, value);
      }
    }

    this.destroyRef.onDestroy(() => {
      this.mountedComponentRef?.destroy();
      this.mountedComponentRef = null;
    });
  }

  ngAfterViewInit(): void {
    this.mountComponentIfNeeded();
  }

  /** @internal */
  mountComponentIfNeeded(): void {
    const container = this.portalHost();
    const compType = this.payload.component;
    if (!container || !compType || this.mountedComponentRef) return;

    const childInjector = Injector.create({
      parent: this.payload.config.injector ?? this.parentInjector,
      providers: [
        { provide: CO_MODAL_DATA, useValue: this.payload.config.data },
        { provide: MAT_DIALOG_DATA, useValue: this.payload.config.data },
        { provide: CoModalRef, useValue: this.modalRef },
        { provide: CO_MODAL_REF, useValue: this.modalRef },
      ],
    });

    const compRef = container.createComponent(compType, { injector: childInjector });
    this.mountedComponentRef = compRef;
    this.modalRef._attachInstance(compRef.instance);

    const inputs = this.payload.config.inputs;
    if (inputs) {
      for (const [key, value] of Object.entries(inputs)) {
        compRef.setInput(key, value);
      }
    }
    compRef.changeDetectorRef.detectChanges();
  }

  protected onActionClick(action: CoModalAction): void {
    if (action.handler) {
      void Promise.resolve(action.handler());
      return;
    }
    this.modalRef.close(action.result);
  }
}
