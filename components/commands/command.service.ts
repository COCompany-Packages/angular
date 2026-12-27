import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideEnvironmentInitializer,
  signal,
  type EnvironmentProviders,
} from '@angular/core';
import { MatDialog, MatDialogRef, MatDialogState } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { CO_LOGGER } from '@co-company/angular/services';
import {
  CoCommandPaletteDialog,
  type CoCommandPaletteDialogContext,
} from './command-palette-dialog.component';
import type {
  CoCommand,
  CoCommandConflict,
  CoCommandExecutionResult,
  CoCommandRegisterOptions,
  CoCommandsConfig,
  CoCommandTriggerSource,
} from './command.types';
import {
  detectMacPlatform,
  formatShortcutForOs,
  isEditableEventTarget,
  isReservedBrowserShortcut,
  matchesKeyboardEvent,
  parseShortcut,
  type NormalizedShortcut,
} from './shortcut.utils';

export const CO_COMMANDS_INITIAL = new InjectionToken<readonly CoCommand[]>('CO_COMMANDS_INITIAL');
export const CO_COMMANDS_CONFIG = new InjectionToken<CoCommandsConfig>('CO_COMMANDS_CONFIG');

interface RegisteredCommandEntry {
  readonly command: CoCommand;
  readonly parsedShortcut: NormalizedShortcut | null;
  readonly scope: string;
  readonly order: number;
}

const DEFAULT_CONFIG: Required<CoCommandsConfig> = {
  paletteShortcut: 'mod+k',
  palettePlaceholder: 'Type a command or search…',
  paletteEmptyMessage: 'No matching commands found.',
  paletteAriaLabel: 'Command palette',
  paletteWidth: 'min(580px, 94vw)',
  color: null,
};

/**
 * Registers global commands and optional palette settings at application bootstrap.
 * Can be called multiple times (e.g. root + feature routes) without overwriting previous registrations.
 */
export function provideCommands(
  commands: readonly CoCommand[],
  config?: CoCommandsConfig,
): EnvironmentProviders {
  const providers = [
    { provide: CO_COMMANDS_INITIAL, useValue: commands, multi: true },
    ...(config ? [{ provide: CO_COMMANDS_CONFIG, useValue: config }] : []),
    provideEnvironmentInitializer(() => {
      // Instantiates CoCommandService eagerly so global keyboard listeners are active immediately.
      inject(CoCommandService);
    }),
  ];
  return makeEnvironmentProviders(providers);
}

/**
 * Central command registry and keyboard shortcut dispatcher (`CoCommandService`).
 *
 * Features:
 * - `register()`, `registerMany()`, `unregister()`, `execute(id)`, `openPalette()`
 * - Automatic `DestroyRef` cleanup for component-scoped registrations
 * - Discriminated union actions: lazy/eager `MatDialog` modal, `Router` navigation, `AbortSignal` cancel, callback
 * - Cross-platform `mod` modifier (`Cmd` on macOS, `Ctrl` on Windows/Linux)
 * - Context priority: commands registered in `'modal'` scope win over `'global'` when a `MatDialog` is open
 * - Input-focus protection (`allowInInputs`), IME composition guard, `event.repeat` guard
 * - Browser-reserved shortcut rejection (`mod+w`, `mod+t`, `mod+n`, etc.) & conflict detection
 */
@Injectable({ providedIn: 'root' })
export class CoCommandService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly document = inject(DOCUMENT);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router, { optional: true });
  private readonly logger = inject(CO_LOGGER, { optional: true });
  private readonly serviceDestroyRef = inject(DestroyRef);
  private readonly initialGroups =
    inject<readonly (readonly CoCommand[])[]>(CO_COMMANDS_INITIAL, { optional: true }) ?? [];
  private readonly userConfig = inject(CO_COMMANDS_CONFIG, { optional: true });

  private readonly config: Required<CoCommandsConfig> = {
    paletteShortcut:
      this.userConfig?.paletteShortcut !== undefined
        ? this.userConfig.paletteShortcut
        : DEFAULT_CONFIG.paletteShortcut,
    palettePlaceholder: this.userConfig?.palettePlaceholder ?? DEFAULT_CONFIG.palettePlaceholder,
    paletteEmptyMessage: this.userConfig?.paletteEmptyMessage ?? DEFAULT_CONFIG.paletteEmptyMessage,
    paletteAriaLabel: this.userConfig?.paletteAriaLabel ?? DEFAULT_CONFIG.paletteAriaLabel,
    paletteWidth: this.userConfig?.paletteWidth ?? DEFAULT_CONFIG.paletteWidth,
    color: this.userConfig?.color ?? DEFAULT_CONFIG.color,
  };

  private readonly entriesState = signal<readonly RegisteredCommandEntry[]>([]);
  private readonly activeControllers = new Map<string, AbortController>();
  private readonly activeOperationIdsState = signal<readonly string[]>([]);
  private paletteDialogRef: MatDialogRef<CoCommandPaletteDialog> | null = null;
  private registrationCounter = 0;

  /** Reactive list of all registered commands. */
  readonly commands = computed<readonly CoCommand[]>(() =>
    this.entriesState().map((entry) => entry.command),
  );

  /** Reactive list of currently running command IDs that can be cancelled via `AbortSignal`. */
  readonly activeOperationIds = this.activeOperationIdsState.asReadonly();

  /** Detected shortcut collisions within the same scope. */
  readonly conflicts = computed<readonly CoCommandConflict[]>(() => {
    const groups = new Map<string, { shortcut: string; scope: string; ids: string[] }>();
    for (const entry of this.entriesState()) {
      if (!entry.parsedShortcut) continue;
      const key = `${entry.scope}::${entry.parsedShortcut.canonical}`;
      const existing = groups.get(key);
      if (existing) {
        existing.ids.push(entry.command.id);
      } else {
        groups.set(key, {
          shortcut: entry.parsedShortcut.canonical,
          scope: entry.scope,
          ids: [entry.command.id],
        });
      }
    }
    const result: CoCommandConflict[] = [];
    for (const item of groups.values()) {
      if (item.ids.length > 1) {
        result.push({
          shortcut: item.shortcut,
          scope: item.scope,
          commandIds: item.ids,
        });
      }
    }
    return result;
  });

  /** Configured palette shortcut (e.g. `'mod+k'`), or `null` if disabled. */
  readonly paletteShortcut: string | null = this.resolvePaletteShortcut(this.config.paletteShortcut);

  constructor() {
    for (const group of this.initialGroups) {
      for (const cmd of group) {
        this.register(cmd, { autoCleanup: false });
      }
    }

    if (this.isBrowser) {
      const listener = (event: KeyboardEvent) => this.handleKeydown(event);
      this.document.addEventListener('keydown', listener, { capture: true });
      this.serviceDestroyRef.onDestroy(() => {
        this.document.removeEventListener('keydown', listener, { capture: true });
        this.abortAll('service-destroyed');
      });
    }
  }

  /** Returns `true` when running in a browser on macOS/iOS, `false` on SSR or Windows/Linux. */
  isMac(): boolean {
    return detectMacPlatform(this.isBrowser);
  }

  /** Formats a shortcut string for the current OS (`⌘K` on macOS, `Ctrl+K` on Windows/Linux). */
  formatShortcut(shortcut: string | undefined | null): string {
    return formatShortcutForOs(shortcut, this.isMac());
  }

  /**
   * Registers a command and returns an idempotent cleanup function.
   * When invoked inside an Angular injection context (e.g. a component constructor or `ngOnInit`
   * via explicit `destroyRef`), the command is automatically unregistered on destroy.
   */
  register(command: CoCommand, options?: CoCommandRegisterOptions): () => void {
    let resolvedScope = command.scope;
    let resolvedDestroyRef = options?.destroyRef;

    if (options?.autoCleanup !== false && (!resolvedDestroyRef || !resolvedScope)) {
      try {
        if (!resolvedDestroyRef) {
          resolvedDestroyRef = inject(DestroyRef, { optional: true }) ?? undefined;
        }
        if (!resolvedScope) {
          const dialogRef = inject(MatDialogRef, { optional: true });
          if (dialogRef) {
            resolvedScope = 'modal';
          }
        }
      } catch {
        // Called outside an injection context; caller may pass explicit destroyRef or call returned teardown
      }
    }

    const scope = resolvedScope ?? 'global';
    let parsedShortcut: NormalizedShortcut | null = null;
    let sanitizedCommand: CoCommand = command;

    if (command.shortcut) {
      if (isReservedBrowserShortcut(command.shortcut)) {
        this.logger?.warn(
          `CoCommandService: shortcut "${command.shortcut}" on command "${command.id}" is reserved by the browser and will not be bound.`,
          { commandId: command.id, shortcut: command.shortcut },
        );
        sanitizedCommand = { ...command, shortcut: undefined };
      } else {
        parsedShortcut = parseShortcut(command.shortcut);
        if (!parsedShortcut) {
          this.logger?.warn(
            `CoCommandService: invalid shortcut "${command.shortcut}" on command "${command.id}".`,
            { commandId: command.id, shortcut: command.shortcut },
          );
          sanitizedCommand = { ...command, shortcut: undefined };
        }
      }
    }

    const entry: RegisteredCommandEntry = {
      command: sanitizedCommand,
      parsedShortcut,
      scope,
      order: ++this.registrationCounter,
    };

    this.entriesState.update((current) => [
      ...current.filter((item) => item.command.id !== command.id),
      entry,
    ]);

    if (parsedShortcut) {
      const colliding = this.entriesState().filter(
        (item) =>
          item.scope === scope &&
          item.parsedShortcut?.canonical === parsedShortcut!.canonical,
      );
      if (colliding.length > 1) {
        this.logger?.warn(
          `CoCommandService: shortcut conflict for "${parsedShortcut.canonical}" in scope "${scope}".`,
          {
            shortcut: parsedShortcut.canonical,
            scope,
            commandIds: colliding.map((c) => c.command.id),
          },
        );
      }
    }

    let cleaned = false;
    const teardown = (): void => {
      if (cleaned) return;
      cleaned = true;
      this.unregister(command.id);
    };

    if (resolvedDestroyRef && resolvedDestroyRef !== this.serviceDestroyRef) {
      resolvedDestroyRef.onDestroy(teardown);
    }

    return teardown;
  }

  /** Registers multiple commands at once and returns a single cleanup function for all of them. */
  registerMany(commands: readonly CoCommand[], options?: CoCommandRegisterOptions): () => void {
    const teardowns = commands.map((cmd) => this.register(cmd, options));
    return () => {
      for (const fn of teardowns) fn();
    };
  }

  /** Removes a command by its unique `id`. */
  unregister(id: string): void {
    this.entriesState.update((current) => current.filter((entry) => entry.command.id !== id));
  }

  /** Evaluates whether a command is currently enabled. */
  isEnabled(command: CoCommand): boolean {
    if (command.enabled === undefined) return true;
    return typeof command.enabled === 'function' ? Boolean(command.enabled()) : command.enabled;
  }

  /** Returns `true` if the command currently has an active in-flight execution. */
  isRunning(id: string): boolean {
    return this.activeControllers.has(id);
  }

  /** Cancels an active in-flight command operation by `id` via its `AbortController`. */
  cancelOperation(id: string, reason?: unknown): boolean {
    const ctrl = this.activeControllers.get(id);
    if (!ctrl) return false;
    ctrl.abort(reason);
    return true;
  }

  /** Executes a registered command by `id`. */
  async execute(
    id: string,
    triggeredBy: CoCommandTriggerSource = 'api',
  ): Promise<CoCommandExecutionResult> {
    const entry = this.entriesState().find((item) => item.command.id === id);
    if (!entry) {
      return { id, executed: false, reason: 'not-found' };
    }

    const command = entry.command;
    if (!this.isEnabled(command)) {
      return { id, executed: false, reason: 'disabled' };
    }

    const controller = new AbortController();
    this.trackController(id, controller);

    try {
      const action = command.action;
      switch (action.type) {
        case 'modal': {
          const component =
            action.component ?? (action.loadComponent ? await action.loadComponent() : undefined);
          if (!component) {
            throw new Error(`Command "${id}" modal action requires "component" or "loadComponent".`);
          }
          if (controller.signal.aborted) {
            return { id, executed: false, reason: 'aborted' };
          }
          const resolvedData =
            typeof action.data === 'function'
              ? (action.data as () => unknown)()
              : action.data;
          this.dialog.open(component, {
            ...(action.dialogConfig ?? {}),
            data: resolvedData,
          });
          return { id, executed: true };
        }

        case 'navigate': {
          if (!this.router) {
            throw new Error(`Command "${id}" navigate action requires Angular Router.`);
          }
          await this.router.navigate([...action.commands], action.extras);
          return { id, executed: true };
        }

        case 'cancel': {
          if (action.controller) {
            const target =
              typeof action.controller === 'function' ? action.controller() : action.controller;
            target?.abort(action.reason);
          } else if (action.targetCommandId) {
            this.activeControllers.get(action.targetCommandId)?.abort(action.reason);
          } else {
            this.abortAll(action.reason, id);
          }
          return { id, executed: true };
        }

        case 'callback': {
          await action.run({
            command,
            signal: controller.signal,
            triggeredBy,
          });
          if (controller.signal.aborted) {
            return { id, executed: false, reason: 'aborted' };
          }
          return { id, executed: true };
        }
      }
    } catch (error) {
      if (controller.signal.aborted) {
        return { id, executed: false, reason: 'aborted' };
      }
      this.logger?.error(`CoCommandService: command "${id}" failed.`, { commandId: id, error });
      return { id, executed: false, reason: 'error', error };
    } finally {
      this.releaseController(id, controller);
    }
  }

  /** Opens the `MatDialog`-backed Command Palette (or focuses it if already open). */
  openPalette(options?: Partial<CoCommandsConfig>): MatDialogRef<CoCommandPaletteDialog> {
    if (this.paletteDialogRef) {
      this.paletteDialogRef.componentInstance?.focusSearch();
      return this.paletteDialogRef;
    }

    const context: CoCommandPaletteDialogContext = {
      placeholder: options?.palettePlaceholder ?? this.config.palettePlaceholder,
      emptyMessage: options?.paletteEmptyMessage ?? this.config.paletteEmptyMessage,
      ariaLabel: options?.paletteAriaLabel ?? this.config.paletteAriaLabel,
      getCommands: () => this.getVisiblePaletteCommands(),
      isEnabled: (cmd) => this.isEnabled(cmd),
      isRunning: (id) => this.isRunning(id),
      formatShortcut: (sc) => this.formatShortcut(sc),
      execute: (id) => this.execute(id, 'palette'),
      color: options?.color !== undefined ? options.color : this.config.color,
    };

    const ref = this.dialog.open<CoCommandPaletteDialog, CoCommandPaletteDialogContext>(
      CoCommandPaletteDialog,
      {
        data: context,
        width: options?.paletteWidth ?? this.config.paletteWidth,
        maxWidth: '94vw',
        position: { top: 'min(12vh, 96px)' },
        panelClass: 'co-cmd-dialog-panel',
        backdropClass: 'co-cmd-dialog-backdrop',
        autoFocus: 'first-tabbable',
        restoreFocus: true,
        ariaLabel: context.ariaLabel,
      },
    );

    this.paletteDialogRef = ref;
    ref.afterClosed().subscribe(() => {
      if (this.paletteDialogRef === ref) {
        this.paletteDialogRef = null;
      }
    });

    return ref;
  }

  /** Toggles the Command Palette dialog open or closed. */
  togglePalette(options?: Partial<CoCommandsConfig>): void {
    if (this.paletteDialogRef) {
      this.paletteDialogRef.close();
      return;
    }
    this.openPalette(options);
  }

  private getVisiblePaletteCommands(): readonly CoCommand[] {
    const hasNonPaletteModal = this.hasNonPaletteModalOpen();
    return this.entriesState()
      .filter((entry) => entry.scope !== 'modal' || hasNonPaletteModal)
      .sort((a, b) => {
        const scopeDiff = this.scopeRank(b.scope, hasNonPaletteModal) - this.scopeRank(a.scope, hasNonPaletteModal);
        if (scopeDiff !== 0) return scopeDiff;
        const prioDiff = (b.command.priority ?? 0) - (a.command.priority ?? 0);
        if (prioDiff !== 0) return prioDiff;
        return a.order - b.order;
      })
      .map((entry) => entry.command);
  }

  private handleKeydown(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229) {
      return;
    }

    const isMac = this.isMac();
    const isEditable = isEditableEventTarget(event.target);
    const paletteOpen = this.paletteDialogRef !== null;
    const hasNonPaletteModal = this.hasNonPaletteModalOpen();

    // Palette toggle shortcut (default `mod+k`)
    const parsedPalette = parseShortcut(this.paletteShortcut);
    if (parsedPalette && matchesKeyboardEvent(parsedPalette, event, isMac)) {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;

      // Allow a modal-scoped command bound to the same shortcut to win when a non-palette modal is open
      if (hasNonPaletteModal) {
        const modalWinner = this.findMatchingCommand(event, isMac, isEditable, true, true);
        if (modalWinner) {
          void this.execute(modalWinner.command.id, 'shortcut');
          return;
        }
      }
      this.togglePalette();
      return;
    }

    // Do not trigger background commands while the command palette itself is open,
    // but still suppress browser defaults (e.g. Ctrl+S Save Page) if a registered shortcut matches.
    if (paletteOpen) {
      if (
        !isEditable &&
        this.findMatchingCommand(event, isMac, false, hasNonPaletteModal, false)
      ) {
        event.preventDefault();
      }
      return;
    }

    const winner = this.findMatchingCommand(event, isMac, isEditable, hasNonPaletteModal, false);
    if (!winner) return;

    // Always block the browser's native shortcut (e.g. Ctrl+S Save Page, Ctrl+P Print),
    // even on key repeat while holding the shortcut down — without re-executing on repeat.
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) {
      return;
    }

    void this.execute(winner.command.id, 'shortcut');
  }

  private findMatchingCommand(
    event: KeyboardEvent,
    isMac: boolean,
    isEditable: boolean,
    hasNonPaletteModal: boolean,
    modalOnly: boolean,
  ): RegisteredCommandEntry | null {
    const candidates = this.entriesState().filter((entry) => {
      if (!entry.parsedShortcut) return false;
      if (entry.scope === 'modal' && !hasNonPaletteModal) return false;
      if (modalOnly && entry.scope !== 'modal') return false;
      if (isEditable && !entry.command.allowInInputs) return false;
      if (!this.isEnabled(entry.command)) return false;
      return matchesKeyboardEvent(entry.parsedShortcut, event, isMac);
    });

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      const scopeDiff =
        this.scopeRank(b.scope, hasNonPaletteModal) - this.scopeRank(a.scope, hasNonPaletteModal);
      if (scopeDiff !== 0) return scopeDiff;
      const prioDiff = (b.command.priority ?? 0) - (a.command.priority ?? 0);
      if (prioDiff !== 0) return prioDiff;
      return b.order - a.order;
    });

    return candidates[0] ?? null;
  }

  private scopeRank(scope: string, hasNonPaletteModal: boolean): number {
    if (scope === 'modal' && hasNonPaletteModal) return 1000;
    if (scope === 'global') return 100;
    return 200;
  }

  private hasNonPaletteModalOpen(): boolean {
    const open = this.dialog.openDialogs;
    if (open.length === 0) return false;
    return open.some(
      (ref) => ref !== this.paletteDialogRef && ref.getState() === MatDialogState.OPEN,
    );
  }

  private resolvePaletteShortcut(raw: string | null): string | null {
    if (!raw) return null;
    if (isReservedBrowserShortcut(raw)) {
      this.logger?.warn(
        `CoCommandService: configured paletteShortcut "${raw}" is reserved by the browser and will be ignored.`,
      );
      return null;
    }
    return parseShortcut(raw)?.canonical ?? null;
  }

  private trackController(id: string, controller: AbortController): void {
    const previous = this.activeControllers.get(id);
    if (previous) {
      previous.abort('superseded');
    }
    this.activeControllers.set(id, controller);
    this.activeOperationIdsState.set(Array.from(this.activeControllers.keys()));
  }

  private releaseController(id: string, controller: AbortController): void {
    if (this.activeControllers.get(id) === controller) {
      this.activeControllers.delete(id);
      this.activeOperationIdsState.set(Array.from(this.activeControllers.keys()));
    }
  }

  private abortAll(reason?: unknown, excludeId?: string): void {
    for (const [id, ctrl] of this.activeControllers.entries()) {
      if (id !== excludeId) {
        ctrl.abort(reason);
      }
    }
  }
}
