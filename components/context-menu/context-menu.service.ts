import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideEnvironmentInitializer,
  signal,
  type EnvironmentProviders,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { CO_CLIPBOARD_NOTIFIER } from '@co-company/angular';
import {
  CoCommandService,
  detectMacPlatform,
  formatShortcutForOs,
  type CoCommandAction,
} from '@co-company/angular/components/commands';
import type { CoMenuItem } from '@co-company/angular/components/ui';
import { CO_LOGGER } from '@co-company/angular/services';
import { CoContextMenuOverlay } from './context-menu-overlay.component';
import type {
  CoContextMenuConfig,
  CoContextMenuContext,
  CoContextMenuEditLabels,
  CoContextMenuItem,
  CoContextMenuPersistentOptions,
  CoContextMenuRegistration,
} from './context-menu.types';
import {
  buildTextEditingItems,
  captureTextEditSnapshot,
  DEFAULT_EDIT_LABELS,
  isTargetProtectedImage,
} from './text-editing.utils';

export const CO_CONTEXT_MENU_CONFIG = new InjectionToken<CoContextMenuConfig>(
  'CO_CONTEXT_MENU_CONFIG',
);
export const CO_CONTEXT_MENU_PERSISTENT = new InjectionToken<
  readonly {
    readonly items: readonly CoContextMenuItem[];
    readonly options?: CoContextMenuPersistentOptions;
  }[]
>('CO_CONTEXT_MENU_PERSISTENT');

interface PersistentEntry {
  readonly id: string;
  readonly items: readonly CoContextMenuItem[];
  readonly scope?: string | ((ctx: CoContextMenuContext) => boolean);
  readonly order: number;
}

/**
 * Configures global context menu behavior and optional persistent items at app bootstrap.
 */
export function provideContextMenu(
  config?: CoContextMenuConfig,
  persistentItems?: readonly CoContextMenuItem[],
): EnvironmentProviders {
  const providers = [
    ...(config ? [{ provide: CO_CONTEXT_MENU_CONFIG, useValue: config }] : []),
    ...(persistentItems && persistentItems.length > 0
      ? [
          {
            provide: CO_CONTEXT_MENU_PERSISTENT,
            useValue: {
              items: persistentItems,
              options: { scope: config?.persistentScope },
            },
            multi: true,
          },
        ]
      : []),
    provideEnvironmentInitializer(() => {
      inject(CoContextMenuService);
    }),
  ];
  return makeEnvironmentProviders(providers);
}

/**
 * Central contextual right-click menu service (`CoContextMenuService`).
 *
 * - Never calls `preventDefault()` globally; blocks the native browser menu ONLY when
 *   at least one contextual, persistent, or text-editing option applies.
 * - Resolves items from the clicked element up through ancestors (`inherit` vs `replace`),
 *   never leaking sibling registrations.
 * - Supports Shift+right-click native bypass, `ContextMenu` key, `Shift+F10`, and mobile
 *   long-press (including iOS).
 * - Reuses `CoMenuPanel` for rendering and `CoCommandService` / `CoCommandAction` for actions.
 */
@Injectable({ providedIn: 'root' })
export class CoContextMenuService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly envInjector = inject(EnvironmentInjector);
  private readonly router = inject(Router, { optional: true });
  private readonly dialog = inject(MatDialog, { optional: true });
  private readonly commandService = inject(CoCommandService, { optional: true });
  private readonly clipboardNotifier = inject(CO_CLIPBOARD_NOTIFIER, { optional: true });
  private readonly logger = inject(CO_LOGGER, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly userConfig = inject(CO_CONTEXT_MENU_CONFIG, { optional: true });
  private readonly initialPersistent =
    inject<
      readonly {
        readonly items: readonly CoContextMenuItem[];
        readonly options?: CoContextMenuPersistentOptions;
      }[]
    >(CO_CONTEXT_MENU_PERSISTENT, { optional: true }) ?? [];

  private readonly registrations = new WeakMap<HTMLElement, CoContextMenuRegistration>();
  private readonly persistentState = signal<readonly PersistentEntry[]>([]);
  private readonly openState = signal<boolean>(false);
  private readonly clipboardNoticeState = signal<string | null>(null);

  /** Reactive indicator of whether a custom context menu is currently open. */
  readonly isOpen = this.openState.asReadonly();
  /** Latest clipboard permission / insecure context notice, if any. */
  readonly clipboardNotice = this.clipboardNoticeState.asReadonly();

  private overlayRef: ComponentRef<CoContextMenuOverlay> | null = null;
  private persistentCounter = 0;
  private longPressTimer: ReturnType<typeof setTimeout> | null = null;
  private longPressStartX = 0;
  private longPressStartY = 0;

  private readonly config = {
    shiftBypassNative: this.userConfig?.shiftBypassNative ?? true,
    longPressMs: this.userConfig?.longPressMs ?? 520,
    enableTextEditing: this.userConfig?.enableTextEditing ?? true,
    persistentScope: this.userConfig?.persistentScope,
    color: this.userConfig?.color ?? null,
    ariaLabel: this.userConfig?.ariaLabel ?? 'Context menu',
    labels: {
      ...DEFAULT_EDIT_LABELS,
      ...(this.userConfig?.labels ?? {}),
    } as CoContextMenuEditLabels,
  };

  constructor() {
    for (const group of this.initialPersistent) {
      this.registerPersistent(group.items, group.options);
    }

    if (this.isBrowser) {
      const onContextMenu = (ev: MouseEvent) => this.handleContextMenu(ev);
      const onPointerDown = (ev: Event) => this.handleOutsidePointer(ev);
      const onKeyDown = (ev: KeyboardEvent) => this.handleKeyDown(ev);
      const onScroll = (ev: Event) => this.handleScroll(ev);
      const onResize = () => this.close();
      const onTouchStart = (ev: TouchEvent) => this.handleTouchStart(ev);
      const onTouchMove = (ev: TouchEvent) => this.handleTouchMove(ev);
      const onTouchEnd = () => this.cancelLongPress();

      this.document.addEventListener('contextmenu', onContextMenu);
      this.document.addEventListener('pointerdown', onPointerDown, true);
      this.document.addEventListener('keydown', onKeyDown, true);
      this.document.addEventListener('scroll', onScroll, true);
      this.document.defaultView?.addEventListener('resize', onResize);
      this.document.addEventListener('touchstart', onTouchStart, { passive: true });
      this.document.addEventListener('touchmove', onTouchMove, { passive: true });
      this.document.addEventListener('touchend', onTouchEnd);
      this.document.addEventListener('touchcancel', onTouchEnd);

      const navSub = this.router?.events.subscribe((ev) => {
        if (ev instanceof NavigationStart) {
          this.close();
        }
      });

      this.destroyRef.onDestroy(() => {
        this.document.removeEventListener('contextmenu', onContextMenu);
        this.document.removeEventListener('pointerdown', onPointerDown, true);
        this.document.removeEventListener('keydown', onKeyDown, true);
        this.document.removeEventListener('scroll', onScroll, true);
        this.document.defaultView?.removeEventListener('resize', onResize);
        this.document.removeEventListener('touchstart', onTouchStart);
        this.document.removeEventListener('touchmove', onTouchMove);
        this.document.removeEventListener('touchend', onTouchEnd);
        this.document.removeEventListener('touchcancel', onTouchEnd);
        navSub?.unsubscribe();
        this.cancelLongPress();
        this.close();
      });
    }
  }

  /**
   * Registers contextual menu options on an element with optional `DestroyRef` auto-cleanup.
   */
  registerElement<TData = unknown>(
    element: HTMLElement,
    registration: CoContextMenuRegistration<TData>,
    destroyRef?: DestroyRef,
  ): () => void {
    this.registrations.set(element, registration as CoContextMenuRegistration);

    let resolvedDestroyRef = destroyRef;
    if (!resolvedDestroyRef) {
      try {
        resolvedDestroyRef = inject(DestroyRef, { optional: true }) ?? undefined;
      } catch {
        // Called outside injection context
      }
    }

    let cleaned = false;
    const teardown = (): void => {
      if (cleaned) return;
      cleaned = true;
      if (this.registrations.get(element) === registration) {
        this.registrations.delete(element);
      }
    };

    if (resolvedDestroyRef && resolvedDestroyRef !== this.destroyRef) {
      resolvedDestroyRef.onDestroy(teardown);
    }
    return teardown;
  }

  /** Registers persistent global options with an optional scope predicate or CSS selector. */
  registerPersistent(
    items: readonly CoContextMenuItem[],
    options?: CoContextMenuPersistentOptions,
  ): () => void {
    const id = options?.id ?? `co-ctx-persistent-${++this.persistentCounter}`;
    const entry: PersistentEntry = {
      id,
      items,
      scope: options?.scope ?? this.config.persistentScope,
      order: options?.order ?? this.persistentCounter,
    };
    this.persistentState.update((list) => [...list.filter((e) => e.id !== id), entry]);

    let resolvedDestroyRef: DestroyRef | undefined;
    try {
      resolvedDestroyRef = inject(DestroyRef, { optional: true }) ?? undefined;
    } catch {
      // Called outside injection context
    }

    const teardown = (): void => {
      this.persistentState.update((list) => list.filter((e) => e.id !== id));
    };
    if (resolvedDestroyRef && resolvedDestroyRef !== this.destroyRef) {
      resolvedDestroyRef.onDestroy(teardown);
    }
    return teardown;
  }

  /**
   * Resolves all applicable items for a given target element and coordinates without opening the menu.
   */
  resolveForTarget(
    target: HTMLElement,
    clientX = 0,
    clientY = 0,
  ): {
    readonly items: readonly CoMenuItem[];
    readonly context: CoContextMenuContext;
    readonly color: string | null;
  } {
    const isMac = detectMacPlatform(this.isBrowser);
    const isProtectedImage = isTargetProtectedImage(target);
    const snapshot = captureTextEditSnapshot(target, this.document);

    // 1. Walk from target up to root collecting contextual registrations (never siblings)
    const chain: { readonly el: HTMLElement; readonly reg: CoContextMenuRegistration }[] = [];
    let cursor: HTMLElement | null = target;
    let inheritedColor: string | null = null;

    while (cursor) {
      if (!inheritedColor) {
        const hostColor = cursor.getAttribute('data-co-color');
        if (hostColor) inheritedColor = hostColor;
      }
      const reg = this.registrations.get(cursor);
      if (reg) {
        const isDisabled = typeof reg.disabled === 'function' ? reg.disabled() : Boolean(reg.disabled);
        if (!isDisabled) {
          chain.push({ el: cursor, reg });
          const regColor = typeof reg.color === 'function' ? reg.color() : reg.color;
          if (regColor && !inheritedColor) {
            inheritedColor = regColor;
          }
          const mode = typeof reg.mode === 'function' ? reg.mode() : (reg.mode ?? 'inherit');
          if (mode === 'replace') {
            break;
          }
        }
      }
      cursor = cursor.parentElement;
    }

    const allData = chain
      .map(({ reg }) => (typeof reg.data === 'function' ? (reg.data as () => unknown)() : reg.data))
      .filter((d) => d !== undefined);

    const baseContext: CoContextMenuContext = {
      target,
      clientX,
      clientY,
      data: allData[0],
      allData,
      selectedText: snapshot.selectedText,
      editableElement: snapshot.editableElement,
      isProtectedImage,
    };

    const resolvedRaw: CoContextMenuItem[] = [];

    // Contextual options (nearest first, then ancestors)
    chain.forEach(({ reg }, depth) => {
      const regData = typeof reg.data === 'function' ? (reg.data as () => unknown)() : reg.data;
      const scopedCtx: CoContextMenuContext = { ...baseContext, data: regData ?? baseContext.data };
      const rawItems = typeof reg.items === 'function' ? reg.items(scopedCtx) : reg.items;
      const ordered = this.sortItems(rawItems);
      ordered.forEach((item, idx) => {
        resolvedRaw.push({
          ...item,
          dividerBefore: item.dividerBefore || (depth > 0 && idx === 0 && resolvedRaw.length > 0),
          handler: item.handler ? () => item.handler!(scopedCtx) : undefined,
        });
      });
    });

    // 2. Text & input editing options
    if (this.config.enableTextEditing) {
      const editItems = buildTextEditingItems(snapshot, isProtectedImage, {
        isMac,
        labels: this.config.labels,
        notifyClipboardError: (msg) => this.emitClipboardNotice(msg),
        doc: this.document,
      });
      if (editItems.length > 0) {
        const hadItems = resolvedRaw.length > 0;
        editItems.forEach((item, idx) => {
          resolvedRaw.push({
            ...item,
            dividerBefore: idx === 0 && hadItems,
          });
        });
      }
    }

    // 3. Persistent global options matching configured scope
    const persistentEntries = [...this.persistentState()].sort((a, b) => a.order - b.order);
    for (const entry of persistentEntries) {
      if (!this.matchesPersistentScope(entry.scope, baseContext)) continue;
      const ordered = this.sortItems(entry.items);
      if (ordered.length === 0) continue;
      const hadItems = resolvedRaw.length > 0;
      ordered.forEach((item, idx) => {
        resolvedRaw.push({
          ...item,
          dividerBefore: item.dividerBefore || (idx === 0 && hadItems),
        });
      });
    }

    const menuItems = this.toCoMenuItems(resolvedRaw, baseContext, isMac);
    return {
      items: menuItems,
      context: baseContext,
      color: inheritedColor ?? this.config.color,
    };
  }

  /**
   * Opens the custom context menu at `(x, y)` for `target` if at least one option is applicable.
   * Returns `true` if opened, `false` if no options apply (leaving native menu untouched).
   */
  openAt(
    x: number,
    y: number,
    target: HTMLElement,
    options?: { readonly focusFirst?: boolean },
  ): boolean {
    if (!this.isBrowser) return false;
    const { items, color } = this.resolveForTarget(target, x, y);
    if (items.length === 0) {
      this.close();
      return false;
    }

    // Guarantee single open menu instance
    this.close();

    const ref = createComponent(CoContextMenuOverlay, {
      environmentInjector: this.envInjector,
    });
    ref.setInput('items', items);
    ref.setInput('x', x);
    ref.setInput('y', y);
    ref.setInput('ariaLabel', this.config.ariaLabel);
    if (color) {
      ref.setInput('color', color);
    }

    ref.instance.itemSelect.subscribe((selected) => {
      this.close();
      selected.action?.();
    });
    ref.instance.requestClose.subscribe(() => {
      this.close();
    });

    this.appRef.attachView(ref.hostView);
    const overlayEl = ref.location.nativeElement as HTMLElement;
    this.inheritScopedTokens(target, overlayEl);
    this.document.body.appendChild(overlayEl);
    ref.changeDetectorRef.detectChanges();
    ref.instance.reposition();

    if (options?.focusFirst) {
      ref.instance.focusFirstItem();
    }

    this.overlayRef = ref;
    this.openState.set(true);
    return true;
  }

  /**
   * Copies locally overridden `--co-menu-*` and `--co-accent*` CSS custom properties
   * from the clicked target's subtree onto the body-mounted overlay host so scoped
   * theme containers work seamlessly without global CSS overrides.
   */
  private inheritScopedTokens(target: HTMLElement, overlayEl: HTMLElement): void {
    const view = this.document.defaultView;
    if (!view || typeof view.getComputedStyle !== 'function') return;
    const rootStyle = view.getComputedStyle(this.document.documentElement);
    const targetStyle = view.getComputedStyle(target);
    const tokenNames = [
      '--co-menu-bg',
      '--co-menu-border',
      '--co-menu-radius',
      '--co-menu-shadow',
      '--co-menu-text',
      '--co-menu-hover-bg',
      '--co-menu-muted',
      '--co-menu-danger',
      '--co-menu-font',
      '--co-accent',
      '--co-accent-hover',
      '--co-accent-contrast',
      '--co-surface-layer-1',
      '--co-surface-layer-2',
      '--co-border-subtle',
      '--co-text-primary',
      '--co-text-secondary',
      '--co-radius-md',
      '--co-radius-lg',
      '--co-status-error',
      '--co-status-error-bg',
    ];
    for (const token of tokenNames) {
      const targetVal = targetStyle.getPropertyValue(token).trim();
      const rootVal = rootStyle.getPropertyValue(token).trim();
      if (targetVal && targetVal !== rootVal) {
        overlayEl.style.setProperty(token, targetVal);
      }
    }
  }

  /** Closes any currently open custom context menu. */
  close(): void {
    if (!this.overlayRef) {
      this.openState.set(false);
      return;
    }
    const ref = this.overlayRef;
    this.overlayRef = null;
    this.openState.set(false);
    this.appRef.detachView(ref.hostView);
    ref.destroy();
  }

  private handleContextMenu(event: MouseEvent): void {
    if (this.config.shiftBypassNative && event.shiftKey) {
      this.close();
      return;
    }

    const target = event.target as HTMLElement | null;
    if (!target) return;

    // Only call preventDefault() if our custom menu actually has options to show
    const opened = this.openAt(event.clientX, event.clientY, target);
    if (opened) {
      event.preventDefault();
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.openState()) {
      event.preventDefault();
      event.stopPropagation();
      this.close();
      return;
    }

    const isContextKey = event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    if (!isContextKey) return;

    const active = (this.document.activeElement as HTMLElement | null) ?? this.document.body;
    if (!active) return;

    const rect = active.getBoundingClientRect();
    const x = rect.width > 0 ? rect.left + Math.min(rect.width / 2, 48) : 24;
    const y = rect.height > 0 ? rect.top + rect.height / 2 : 24;

    const opened = this.openAt(x, y, active, { focusFirst: true });
    if (opened) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  private handleOutsidePointer(event: Event): void {
    if (!this.overlayRef) return;
    const target = event.target as Node | null;
    if (!this.overlayRef.instance.containsNode(target)) {
      this.close();
    }
  }

  private handleScroll(event: Event): void {
    if (!this.overlayRef) return;
    const target = event.target as Node | null;
    if (this.overlayRef.instance.containsNode(target)) return;
    this.close();
  }

  private handleTouchStart(event: TouchEvent): void {
    if (this.config.longPressMs <= 0 || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const target = event.target as HTMLElement | null;
    if (!touch || !target) return;

    this.cancelLongPress();
    this.longPressStartX = touch.clientX;
    this.longPressStartY = touch.clientY;
    this.longPressTimer = setTimeout(() => {
      this.longPressTimer = null;
      this.openAt(this.longPressStartX, this.longPressStartY, target);
    }, this.config.longPressMs);
  }

  private handleTouchMove(event: TouchEvent): void {
    if (this.longPressTimer === null || event.touches.length !== 1) return;
    const touch = event.touches[0];
    if (!touch) return;
    const dist = Math.hypot(
      touch.clientX - this.longPressStartX,
      touch.clientY - this.longPressStartY,
    );
    if (dist > 10) {
      this.cancelLongPress();
    }
  }

  private cancelLongPress(): void {
    if (this.longPressTimer !== null) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  private matchesPersistentScope(
    scope: string | ((ctx: CoContextMenuContext) => boolean) | undefined,
    ctx: CoContextMenuContext,
  ): boolean {
    if (!scope) return true;
    if (typeof scope === 'function') return Boolean(scope(ctx));
    return typeof ctx.target.closest === 'function' && Boolean(ctx.target.closest(scope));
  }

  private sortItems(items: readonly CoContextMenuItem[]): readonly CoContextMenuItem[] {
    return [...items].sort((a, b) => {
      const groupA = a.group ?? '';
      const groupB = b.group ?? '';
      if (groupA !== groupB) {
        return (a.order ?? 0) - (b.order ?? 0);
      }
      return (a.order ?? 0) - (b.order ?? 0);
    });
  }

  private toCoMenuItems(
    items: readonly CoContextMenuItem[],
    ctx: CoContextMenuContext,
    isMac: boolean,
  ): readonly CoMenuItem[] {
    const result: CoMenuItem[] = [];
    for (const item of items) {
      const visible =
        item.visible === undefined
          ? true
          : typeof item.visible === 'function'
            ? Boolean(item.visible(ctx))
            : item.visible;
      if (!visible) continue;

      const enabled =
        item.enabled === undefined
          ? true
          : typeof item.enabled === 'function'
            ? Boolean(item.enabled(ctx))
            : item.enabled;

      const children = item.children ? this.toCoMenuItems(item.children, ctx, isMac) : undefined;
      if (item.children && (!children || children.length === 0)) {
        continue;
      }

      result.push({
        id: item.id,
        label: item.label,
        icon: item.icon,
        shortcut: item.shortcut ? formatShortcutForOs(item.shortcut, isMac) : undefined,
        description: item.description,
        disabled: !enabled,
        danger: item.danger,
        dividerBefore: item.dividerBefore,
        children,
        action: () => {
          void this.runItemAction(item, ctx);
        },
      });
    }
    return result;
  }

  private async runItemAction(
    item: CoContextMenuItem,
    ctx: CoContextMenuContext,
  ): Promise<void> {
    if (item.handler) {
      await item.handler(ctx);
      return;
    }
    if (item.commandId && this.commandService) {
      await this.commandService.execute(item.commandId, 'api');
      return;
    }
    if (item.action) {
      await this.executeCommandAction(item.action);
    }
  }

  private async executeCommandAction(action: CoCommandAction): Promise<void> {
    switch (action.type) {
      case 'modal': {
        if (!this.dialog) return;
        const comp =
          action.component ?? (action.loadComponent ? await action.loadComponent() : undefined);
        if (!comp) return;
        const data = typeof action.data === 'function' ? (action.data as () => unknown)() : action.data;
        this.dialog.open(comp, { ...(action.dialogConfig ?? {}), data });
        return;
      }
      case 'navigate': {
        await this.router?.navigate([...action.commands], action.extras);
        return;
      }
      case 'cancel': {
        if (action.controller) {
          const ctrl =
            typeof action.controller === 'function' ? action.controller() : action.controller;
          ctrl?.abort(action.reason);
        } else if (action.targetCommandId && this.commandService) {
          this.commandService.cancelOperation(action.targetCommandId, action.reason);
        }
        return;
      }
      case 'callback': {
        const controller = new AbortController();
        await action.run({
          command: { id: 'co-context-action', label: 'Context action', action },
          signal: controller.signal,
          triggeredBy: 'api',
        });
      }
    }
  }

  private emitClipboardNotice(message: string): void {
    this.clipboardNoticeState.set(message);
    this.clipboardNotifier?.notify(message, 'warning');
    this.logger?.warn(message);
  }
}
