import { formatShortcutForOs } from '@co-company/angular/components/commands';
import type { CoContextMenuEditLabels, CoContextMenuItem } from './context-menu.types';

export interface TextEditTargetSnapshot {
  readonly editableElement: HTMLInputElement | HTMLTextAreaElement | HTMLElement | null;
  readonly selectedText: string;
  readonly isInputOrTextarea: boolean;
  readonly isContentEditable: boolean;
  readonly isPassword: boolean;
  readonly isReadonly: boolean;
  readonly isDisabled: boolean;
  readonly hasContent: boolean;
  readonly selectionStart: number | null;
  readonly selectionEnd: number | null;
  readonly savedRange: Range | null;
}

export const DEFAULT_EDIT_LABELS: CoContextMenuEditLabels = {
  cut: 'Cut',
  copy: 'Copy',
  paste: 'Paste',
  selectAll: 'Select all',
  clipboardUnavailable: (shortcut: string) =>
    `Clipboard access is blocked in this browser context. Use ${shortcut} instead.`,
};

/**
 * Checks whether the target element sits inside a protected `CoImage`
 * (or has browser deterrence attributes) so copy/download options are never offered.
 */
export function isTargetProtectedImage(target: HTMLElement | null): boolean {
  if (!target || typeof target.closest !== 'function') return false;
  if (target.closest('[data-protected="true"], .co-img-frame--no-select, .co-img-frame--no-long-press')) {
    return true;
  }
  const img = target.tagName === 'IMG' ? target : target.closest('img');
  if (img && img.getAttribute('draggable') === 'false' && img.closest('.co-img-frame')) {
    return true;
  }
  return false;
}

function isTextualInput(el: HTMLElement): el is HTMLInputElement {
  if (el.tagName !== 'INPUT') return false;
  const input = el as HTMLInputElement;
  const nonText = new Set([
    'button',
    'checkbox',
    'color',
    'file',
    'hidden',
    'image',
    'radio',
    'range',
    'reset',
    'submit',
  ]);
  return !nonText.has((input.type || 'text').toLowerCase());
}

function findEditableTarget(target: HTMLElement | null): HTMLInputElement | HTMLTextAreaElement | HTMLElement | null {
  if (!target) return null;
  if (isTextualInput(target) || target.tagName === 'TEXTAREA') {
    return target as HTMLInputElement | HTMLTextAreaElement;
  }
  if (target.isContentEditable) {
    return target.closest<HTMLElement>('[contenteditable="true"], [contenteditable=""]') ?? target;
  }
  if (typeof target.closest === 'function') {
    const editableAncestor = target.closest<HTMLElement>('[contenteditable="true"], [contenteditable=""]');
    if (editableAncestor) return editableAncestor;
  }
  return null;
}

export function captureTextEditSnapshot(
  target: HTMLElement,
  doc: Document,
): TextEditTargetSnapshot {
  const win = doc.defaultView;
  const editable = findEditableTarget(target);
  const sel = win?.getSelection?.() ?? null;

  if (editable && (editable.tagName === 'INPUT' || editable.tagName === 'TEXTAREA')) {
    const field = editable as HTMLInputElement | HTMLTextAreaElement;
    const isPassword = field.tagName === 'INPUT' && (field as HTMLInputElement).type.toLowerCase() === 'password';
    const isReadonly = Boolean(field.readOnly);
    const isDisabled = Boolean(field.disabled);

    let start: number | null = null;
    let end: number | null = null;
    try {
      start = field.selectionStart;
      end = field.selectionEnd;
    } catch {
      // Some input types (e.g. email/number) may restrict selectionStart in older engines
    }

    const selectedText =
      !isPassword && start !== null && end !== null && end > start
        ? field.value.slice(start, end)
        : !isPassword && sel && sel.toString()
          ? sel.toString()
          : '';

    return {
      editableElement: field,
      selectedText,
      isInputOrTextarea: true,
      isContentEditable: false,
      isPassword,
      isReadonly,
      isDisabled,
      hasContent: field.value.length > 0,
      selectionStart: start,
      selectionEnd: end,
      savedRange: null,
    };
  }

  if (editable) {
    const isDisabled =
      editable.getAttribute('aria-disabled') === 'true' || editable.hasAttribute('disabled');
    const isReadonly = editable.getAttribute('aria-readonly') === 'true';
    const savedRange = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).cloneRange() : null;
    const selectedText = sel ? sel.toString() : '';

    return {
      editableElement: editable,
      selectedText,
      isInputOrTextarea: false,
      isContentEditable: true,
      isPassword: false,
      isReadonly,
      isDisabled,
      hasContent: (editable.textContent ?? '').length > 0,
      selectionStart: null,
      selectionEnd: null,
      savedRange,
    };
  }

  const selectedText = sel ? sel.toString() : '';
  return {
    editableElement: null,
    selectedText,
    isInputOrTextarea: false,
    isContentEditable: false,
    isPassword: false,
    isReadonly: false,
    isDisabled: false,
    hasContent: false,
    selectionStart: null,
    selectionEnd: null,
    savedRange: null,
  };
}

export interface TextEditActionsHooks {
  readonly isMac: boolean;
  readonly labels: CoContextMenuEditLabels;
  readonly notifyClipboardError: (message: string) => void;
  readonly doc: Document;
}

function canUseClipboardApi(doc: Document): boolean {
  const win = doc.defaultView;
  if (!win || !win.navigator?.clipboard) return false;
  // In browsers, Clipboard API requires a secure context; allow localhost/jsdom when isSecureContext is undefined
  if (win.isSecureContext === false) return false;
  return true;
}

async function writeClipboardText(text: string, hooks: TextEditActionsHooks): Promise<boolean> {
  if (!canUseClipboardApi(hooks.doc) || typeof hooks.doc.defaultView?.navigator.clipboard.writeText !== 'function') {
    hooks.notifyClipboardError(
      hooks.labels.clipboardUnavailable(formatShortcutForOs('mod+c', hooks.isMac)),
    );
    return false;
  }
  try {
    await hooks.doc.defaultView.navigator.clipboard.writeText(text);
    return true;
  } catch {
    hooks.notifyClipboardError(
      hooks.labels.clipboardUnavailable(formatShortcutForOs('mod+c', hooks.isMac)),
    );
    return false;
  }
}

async function readClipboardText(hooks: TextEditActionsHooks): Promise<string | null> {
  if (!canUseClipboardApi(hooks.doc) || typeof hooks.doc.defaultView?.navigator.clipboard.readText !== 'function') {
    hooks.notifyClipboardError(
      hooks.labels.clipboardUnavailable(formatShortcutForOs('mod+v', hooks.isMac)),
    );
    return null;
  }
  try {
    return await hooks.doc.defaultView.navigator.clipboard.readText();
  } catch {
    hooks.notifyClipboardError(
      hooks.labels.clipboardUnavailable(formatShortcutForOs('mod+v', hooks.isMac)),
    );
    return null;
  }
}

function applyTextReplacementToInput(
  field: HTMLInputElement | HTMLTextAreaElement,
  start: number,
  end: number,
  inserted: string,
): void {
  const current = field.value;
  const before = current.slice(0, start);
  const after = current.slice(end);
  const maxLen = field.maxLength;

  let textToInsert = inserted;
  if (typeof maxLen === 'number' && maxLen >= 0) {
    const remaining = Math.max(0, maxLen - (before.length + after.length));
    textToInsert = textToInsert.slice(0, remaining);
  }

  field.value = `${before}${textToInsert}${after}`;
  const nextPos = before.length + textToInsert.length;
  field.focus();
  try {
    field.setSelectionRange(nextPos, nextPos);
  } catch {
    // Ignore on inputs that don't support setSelectionRange
  }
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function applyTextReplacementToContentEditable(
  el: HTMLElement,
  savedRange: Range | null,
  inserted: string,
  doc: Document,
): void {
  const maxAttr = el.getAttribute('maxlength') ?? el.getAttribute('data-maxlength');
  const maxLen = maxAttr ? Number.parseInt(maxAttr, 10) : -1;

  const sel = doc.defaultView?.getSelection?.();
  el.focus();
  if (sel && savedRange) {
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }

  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const currentLen = (el.textContent ?? '').length;
    const selectedLen = range.toString().length;
    let textToInsert = inserted;
    if (Number.isFinite(maxLen) && maxLen >= 0) {
      const remaining = Math.max(0, maxLen - (currentLen - selectedLen));
      textToInsert = textToInsert.slice(0, remaining);
    }
    range.deleteContents();
    if (textToInsert) {
      const node = doc.createTextNode(textToInsert);
      range.insertNode(node);
      range.setStartAfter(node);
      range.collapse(true);
    }
    sel.removeAllRanges();
    sel.addRange(range);
  } else {
    let nextText = `${el.textContent ?? ''}${inserted}`;
    if (Number.isFinite(maxLen) && maxLen >= 0) {
      nextText = nextText.slice(0, maxLen);
    }
    el.textContent = nextText;
  }

  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Builds standard contextual text editing menu items according to selection,
 * editable field state (`readonly`, `disabled`, `password`), and image protection.
 */
export function buildTextEditingItems(
  snapshot: TextEditTargetSnapshot,
  isProtectedImage: boolean,
  hooks: TextEditActionsHooks,
): readonly CoContextMenuItem[] {
  if (isProtectedImage) {
    return [];
  }

  // Disabled fields receive no editing items
  if (snapshot.editableElement && snapshot.isDisabled) {
    return [];
  }

  const items: CoContextMenuItem[] = [];
  const hasSelection = snapshot.selectedText.length > 0;

  if (snapshot.editableElement) {
    const editable = snapshot.editableElement;

    // Readonly: ONLY Copy (if non-password) and Select All
    if (snapshot.isReadonly) {
      if (!snapshot.isPassword) {
        items.push({
          id: 'co-ctx-copy',
          label: hooks.labels.copy,
          icon: 'content_copy',
          shortcut: 'mod+c',
          group: 'edit',
          enabled: hasSelection,
          handler: async () => {
            if (snapshot.selectedText) {
              await writeClipboardText(snapshot.selectedText, hooks);
            }
          },
        });
      }
      items.push({
        id: 'co-ctx-select-all',
        label: hooks.labels.selectAll,
        icon: 'select_all',
        shortcut: 'mod+a',
        group: 'edit',
        enabled: snapshot.hasContent,
        handler: () => selectAllInEditable(editable, hooks.doc),
      });
      return items;
    }

    // Standard editable field (input / textarea / contenteditable)
    // Password fields: NEVER offer Copy or Cut
    if (!snapshot.isPassword) {
      items.push({
        id: 'co-ctx-cut',
        label: hooks.labels.cut,
        icon: 'content_cut',
        shortcut: 'mod+x',
        group: 'edit',
        enabled: hasSelection,
        handler: async () => {
          if (!snapshot.selectedText) return;
          const copied = await writeClipboardText(snapshot.selectedText, hooks);
          if (!copied) return;
          if (snapshot.isInputOrTextarea) {
            const field = editable as HTMLInputElement | HTMLTextAreaElement;
            const start = snapshot.selectionStart ?? 0;
            const end = snapshot.selectionEnd ?? start;
            applyTextReplacementToInput(field, start, end, '');
          } else {
            applyTextReplacementToContentEditable(editable, snapshot.savedRange, '', hooks.doc);
          }
        },
      });
      items.push({
        id: 'co-ctx-copy',
        label: hooks.labels.copy,
        icon: 'content_copy',
        shortcut: 'mod+c',
        group: 'edit',
        enabled: hasSelection,
        handler: async () => {
          if (snapshot.selectedText) {
            await writeClipboardText(snapshot.selectedText, hooks);
          }
        },
      });
    }

    items.push({
      id: 'co-ctx-paste',
      label: hooks.labels.paste,
      icon: 'content_paste',
      shortcut: 'mod+v',
      group: 'edit',
      enabled: true,
      handler: async () => {
        const text = await readClipboardText(hooks);
        if (text === null) return;
        if (snapshot.isInputOrTextarea) {
          const field = editable as HTMLInputElement | HTMLTextAreaElement;
          const start = snapshot.selectionStart ?? field.value.length;
          const end = snapshot.selectionEnd ?? start;
          applyTextReplacementToInput(field, start, end, text);
        } else {
          applyTextReplacementToContentEditable(editable, snapshot.savedRange, text, hooks.doc);
        }
      },
    });

    items.push({
      id: 'co-ctx-select-all',
      label: hooks.labels.selectAll,
      icon: 'select_all',
      shortcut: 'mod+a',
      group: 'edit',
      enabled: snapshot.hasContent,
      handler: () => selectAllInEditable(editable, hooks.doc),
    });

    return items;
  }

  // Non-editable element with selected text -> Copy only
  if (hasSelection) {
    items.push({
      id: 'co-ctx-copy',
      label: hooks.labels.copy,
      icon: 'content_copy',
      shortcut: 'mod+c',
      group: 'edit',
      enabled: true,
      handler: async () => {
        await writeClipboardText(snapshot.selectedText, hooks);
      },
    });
  }

  return items;
}

function selectAllInEditable(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLElement,
  doc: Document,
): void {
  el.focus();
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    (el as HTMLInputElement | HTMLTextAreaElement).select();
    return;
  }
  const sel = doc.defaultView?.getSelection?.();
  if (sel) {
    const range = doc.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  }
}
