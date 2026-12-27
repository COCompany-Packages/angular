export {
  CO_COMMANDS_CONFIG,
  CO_COMMANDS_INITIAL,
  CoCommandService,
  provideCommands,
} from './command.service';
export {
  CoCommandPaletteDialog,
  type CoCommandPaletteDialogContext,
} from './command-palette-dialog.component';
export { CoCommandTrigger } from './command-trigger.component';
export {
  BROWSER_RESERVED_SHORTCUTS,
  detectMacPlatform,
  formatShortcutForOs,
  isEditableEventTarget,
  isReservedBrowserShortcut,
  matchesKeyboardEvent,
  parseShortcut,
  type NormalizedShortcut,
} from './shortcut.utils';
export type {
  CoCommand,
  CoCommandAction,
  CoCommandCallbackAction,
  CoCommandCancelAction,
  CoCommandConflict,
  CoCommandExecutionContext,
  CoCommandExecutionResult,
  CoCommandModalAction,
  CoCommandNavigateAction,
  CoCommandPaletteDialogData,
  CoCommandRegisterOptions,
  CoCommandScope,
  CoCommandsConfig,
  CoCommandTriggerSource,
} from './command.types';
