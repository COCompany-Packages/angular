import { computed, Directive, effect, ElementRef, inject, input } from '@angular/core';
import {
  applyColorVarsToElement,
  computeContrastColor,
  normalizeCssColor,
} from '@co-company/angular';

/**
 * Centralized per-component color directive (`[coColor]`) usable both directly in templates
 * and via `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`.
 */
@Directive({
  selector: '[coColor]',
  standalone: true,
})
export class CoColorDirective {
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly color = input<string | null>(null);

  readonly resolvedColor = computed<string | null>(() => normalizeCssColor(this.color()));

  readonly contrastColor = computed<'#1d1d1b' | '#f6f6f6' | null>(() => {
    const c = this.resolvedColor();
    return c ? computeContrastColor(c) : null;
  });

  constructor() {
    effect(() => {
      applyColorVarsToElement(this.hostEl.nativeElement, this.color());
    });
  }
}
