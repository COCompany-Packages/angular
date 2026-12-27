export interface NormalizedShortcut {
  readonly mod: boolean;
  readonly ctrl: boolean;
  readonly meta: boolean;
  readonly alt: boolean;
  readonly shift: boolean;
  readonly key: string;
  readonly canonical: string;
}

/**
 * Browser-reserved combinations that web applications cannot reliably intercept
 * and must never promise to end users.
 */
export const BROWSER_RESERVED_SHORTCUTS: ReadonlySet<string> = new Set([
  'mod+w',
  'mod+t',
  'mod+n',
  'mod+q',
  'mod+r',
  'mod+l',
  'mod+shift+t',
  'mod+shift+n',
  'mod+shift+w',
  'mod+tab',
  'mod+shift+tab',
]);

const KEY_ALIASES: Readonly<Record<string, string>> = {
  esc: 'escape',
  escape: 'escape',
  return: 'enter',
  enter: 'enter',
  space: ' ',
  spacebar: ' ',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  del: 'delete',
  bs: 'backspace',
  plus: '+',
};

const DISPLAY_KEY_LABELS: Readonly<Record<string, string>> = {
  escape: 'Esc',
  enter: '↵',
  ' ': 'Space',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  backspace: '⌫',
  delete: 'Del',
  tab: 'Tab',
};

export function detectMacPlatform(isBrowser: boolean): boolean {
  if (!isBrowser || typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as Navigator & {
    readonly userAgentData?: { readonly platform?: string };
  };
  const platform = nav.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export function parseShortcut(raw: string | undefined | null): NormalizedShortcut | null {
  if (!raw) return null;
  const tokens = raw
    .trim()
    .toLowerCase()
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length === 0) return null;

  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let key = '';

  for (const token of tokens) {
    if (token === 'mod' || token === 'cmdorctrl' || token === 'primary') {
      mod = true;
    } else if (token === 'ctrl' || token === 'control') {
      ctrl = true;
    } else if (token === 'meta' || token === 'cmd' || token === 'command' || token === 'super') {
      meta = true;
    } else if (token === 'alt' || token === 'option' || token === 'opt') {
      alt = true;
    } else if (token === 'shift') {
      shift = true;
    } else {
      key = KEY_ALIASES[token] ?? token;
    }
  }

  if (!key) return null;

  const parts: string[] = [];
  if (mod) parts.push('mod');
  if (ctrl) parts.push('ctrl');
  if (meta) parts.push('meta');
  if (alt) parts.push('alt');
  if (shift) parts.push('shift');
  parts.push(key);

  return {
    mod,
    ctrl,
    meta,
    alt,
    shift,
    key,
    canonical: parts.join('+'),
  };
}

export function isReservedBrowserShortcut(raw: string | undefined | null): boolean {
  const parsed = parseShortcut(raw);
  if (!parsed) return false;
  if (BROWSER_RESERVED_SHORTCUTS.has(parsed.canonical)) return true;

  // Also catch explicit ctrl+w / meta+w equivalents
  if ((parsed.ctrl || parsed.meta) && !parsed.mod && !parsed.alt) {
    const asMod = `mod+${parsed.shift ? 'shift+' : ''}${parsed.key}`;
    return BROWSER_RESERVED_SHORTCUTS.has(asMod);
  }
  return false;
}

export function matchesKeyboardEvent(
  parsed: NormalizedShortcut,
  event: KeyboardEvent,
  isMac: boolean,
): boolean {
  const expectedCtrl = parsed.ctrl || (parsed.mod && !isMac);
  const expectedMeta = parsed.meta || (parsed.mod && isMac);

  if (event.ctrlKey !== expectedCtrl) return false;
  if (event.metaKey !== expectedMeta) return false;
  if (event.altKey !== parsed.alt) return false;
  if (event.shiftKey !== parsed.shift) return false;

  const eventKey = normalizeEventKey(event.key);
  if (eventKey === parsed.key) {
    return true;
  }

  // Fallback to physical key code (e.g. macOS Option+letter or non-Latin layouts)
  const codeKey = normalizeEventCode(event.code);
  return codeKey !== null && codeKey === parsed.key;
}

function normalizeEventKey(rawKey: string): string {
  const lower = rawKey.toLowerCase();
  return KEY_ALIASES[lower] ?? lower;
}

function normalizeEventCode(rawCode: string | undefined): string | null {
  if (!rawCode) return null;
  if (rawCode.startsWith('Key') && rawCode.length === 4) {
    return rawCode[3]!.toLowerCase();
  }
  if (rawCode.startsWith('Digit') && rawCode.length === 6) {
    return rawCode[5]!;
  }
  return null;
}

export function formatShortcutForOs(raw: string | undefined | null, isMac: boolean): string {
  const parsed = parseShortcut(raw);
  if (!parsed) return '';

  const keyLabel =
    DISPLAY_KEY_LABELS[parsed.key] ??
    (parsed.key.length === 1 ? parsed.key.toUpperCase() : parsed.key[0]!.toUpperCase() + parsed.key.slice(1));

  if (isMac) {
    const parts: string[] = [];
    if (parsed.ctrl) parts.push('⌃');
    if (parsed.alt) parts.push('⌥');
    if (parsed.shift) parts.push('⇧');
    if (parsed.mod || parsed.meta) parts.push('⌘');
    parts.push(keyLabel);
    return parts.join('');
  }

  const parts: string[] = [];
  if (parsed.mod || parsed.ctrl) parts.push('Ctrl');
  if (parsed.meta) parts.push('Meta');
  if (parsed.alt) parts.push('Alt');
  if (parsed.shift) parts.push('Shift');
  parts.push(keyLabel);
  return parts.join('+');
}

export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') {
    return false;
  }
  const el = target as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (el.isContentEditable) {
    return true;
  }
  if (typeof el.closest === 'function') {
    const editableAncestor = el.closest('[contenteditable="true"], [contenteditable=""]');
    if (editableAncestor) return true;
  }
  return false;
}
