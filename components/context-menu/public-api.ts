export { CoContextMenuDirective } from './context-menu.directive';
export { CoContextMenuOverlay } from './context-menu-overlay.component';
export {
  CO_CONTEXT_MENU_CONFIG,
  CO_CONTEXT_MENU_PERSISTENT,
  CoContextMenuService,
  provideContextMenu,
} from './context-menu.service';
export {
  buildTextEditingItems,
  captureTextEditSnapshot,
  DEFAULT_EDIT_LABELS,
  isTargetProtectedImage,
  type TextEditActionsHooks,
  type TextEditTargetSnapshot,
} from './text-editing.utils';
export type {
  CoContextMenuConfig,
  CoContextMenuContext,
  CoContextMenuEditLabels,
  CoContextMenuItem,
  CoContextMenuItemsSource,
  CoContextMenuMode,
  CoContextMenuPersistentOptions,
  CoContextMenuRegistration,
} from './context-menu.types';
