/**
 * Internal positioning helpers for fixed overlays (`CoMenu`, `CoColorPicker`).
 * Accounts for CSS ancestors that establish a `position: fixed` containing block
 * (e.g. `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change`, `contain`).
 */

export interface FixedContainingBlockBox {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export function findFixedContainingBlock(el: HTMLElement): HTMLElement | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }
  let cur = el.parentElement;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const style = window.getComputedStyle(cur);
    const hasTransform = Boolean(style.transform) && style.transform !== 'none';
    const hasPerspective = Boolean(style.perspective) && style.perspective !== 'none';
    const hasFilter = Boolean(style.filter) && style.filter !== 'none';
    const backdropFilter =
      (style as CSSStyleDeclaration & { backdropFilter?: string }).backdropFilter ?? '';
    const hasBackdrop = backdropFilter !== '' && backdropFilter !== 'none';
    const willChange = style.willChange || '';
    const hasWillChange = /\b(?:transform|perspective|filter|backdrop-filter)\b/.test(willChange);
    const contain = style.contain || '';
    const hasContain = /\b(?:paint|layout|strict|content)\b/.test(contain);
    if (
      hasTransform ||
      hasPerspective ||
      hasFilter ||
      hasBackdrop ||
      hasWillChange ||
      hasContain
    ) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

export function getFixedContainingBlockBox(cb: HTMLElement): FixedContainingBlockBox {
  const cbRect = cb.getBoundingClientRect();
  const cbStyle = window.getComputedStyle(cb);
  const bl = Number.parseFloat(cbStyle.borderLeftWidth) || 0;
  const bt = Number.parseFloat(cbStyle.borderTopWidth) || 0;
  const br = Number.parseFloat(cbStyle.borderRightWidth) || 0;
  const bb = Number.parseFloat(cbStyle.borderBottomWidth) || 0;
  return {
    left: cbRect.left + bl,
    top: cbRect.top + bt,
    right: cbRect.right - br,
    bottom: cbRect.bottom - bb,
  };
}
