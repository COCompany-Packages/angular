> **Language:** **English** | [Español](./accordion.es.md) · [Package README](../../README.md)

# Accordion (`CoAccordion`)

```ts
import { CoAccordion, type CoAccordionItem } from '@co-company/angular/components/ui';
```

`CoAccordion` (`<co-accordion>`) is an accessible, smoothly animated disclosure list for organizing related text sections under clickable headers. It supports single-panel and multi-panel expansion, optional leading Material icons, subtitles, disabled items, per-instance `[color]` theming, and CSS custom property overrides.

### When to use it
- FAQs, release notes, policy summaries, or help sections where users scan headings before expanding details.
- Compact configuration explanations or troubleshooting checklists inside sidebars, drawers, or settings pages.
- Cases where structured plain-text items (`CoAccordionItem[]`) are preferred over custom projected templates (for arbitrary HTML inside collapsible panels, build a custom wrapper or use `CoDrawer` / `CoTabs`).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoAccordion` | `class` (Component) | `@co-company/angular/components/ui` | Standalone accordion component with selector `co-accordion`. |
| `CoAccordionItem` | `interface` | `@co-company/angular/components/ui` | Data contract describing a single accordion section. |

### `CoAccordion` Metadata

| Property | Value |
| --- | --- |
| Selector | `co-accordion` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `CoIcon` |
| Content Projection (`ng-content`) | None (body text is rendered from `item.content`) |
| DI Tokens / Providers | None |

### `CoAccordion` Inputs, Model & Outputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | `input()` | `readonly CoAccordionItem[]` | `[]` | Array of accordion sections rendered in order (`@for ... track item.id`). |
| `multiple` | `input()` | `boolean` | `false` | When `true`, multiple items can stay open simultaneously. When `false`, opening one item closes the previously open item. |
| `expandedIds` | `model()` | `readonly string[]` | `[]` | Two-way bindable (`[(expandedIds)]`) list of currently expanded item IDs. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Optional per-component CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied to `--co-accent` and related tokens (affects leading icons). Invalid values are ignored. |
| `expandedChange` | `output()` | `OutputEmitterRef<readonly string[]>` | — | Emits the next array of expanded item IDs whenever `toggle()` updates state. |

### `CoAccordion` Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `toggle` | `toggle(item: CoAccordionItem): void` | Toggles an item's expanded state. Returns early without emitting if `item.disabled` is truthy. Updates `expandedIds` and emits `expandedChange`. |

### `CoAccordionItem` Interface

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique identifier used for `@for` tracking, `expandedIds`, and ARIA ID linking (`co-acc-btn-<id>` / `co-acc-panel-<id>`). |
| `title` | `string` | Yes | Primary heading label displayed in the trigger button. |
| `subtitle` | `string` | No | Optional secondary line rendered below the title in `<small>`. |
| `content` | `string` | Yes | Plain-text body copy rendered inside the collapsible `<p class="co-acc-body">` panel. |
| `icon` | `MaterialIcon` | No | Optional leading Material icon displayed before the title block at `1.15rem`. |
| `disabled` | `boolean` | No | Disables the trigger button, applies `co-acc-item--disabled` styling (`opacity: 0.45`), and blocks `toggle()`. |

### Accessibility & Motion
- Each item renders a semantic `<section>` with an `<h3>` heading containing a native `<button type="button">`.
- Trigger buttons bind `[attr.aria-expanded]` and `[attr.aria-controls]="'co-acc-panel-' + item.id"`.
- Collapsible panels render with `role="region"` and `[attr.aria-labelledby]="'co-acc-btn-' + item.id"`.
- Smooth CSS Grid height animation (`grid-template-rows: 0fr -> 1fr`, `260ms cubic-bezier(0.22, 1, 0.36, 1)`) and chevron rotation (`180deg`) automatically disable under `@media (prefers-reduced-motion: reduce)`.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-accordion-border` | `var(--co-border-subtle, #deded9)` | Outer border and divider border between items. |
| `--co-accordion-radius` | `var(--co-radius-md, 6px)` | Outer container border radius. |
| `--co-accordion-bg` | `var(--co-surface-layer-1, #ffffff)` | Container background color. |
| `--co-accordion-text` | `var(--co-text-primary, #1d1d1b)` | Primary title and container text color. |
| `--co-accordion-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family for triggers and body copy. |
| `--co-accordion-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Trigger background on hover (when not disabled). |
| `--co-accordion-muted` | `var(--co-text-secondary, #4a4a46)` | Subtitle, chevron, and body text color. |
| `--co-accent` | `#1652cc` | Leading icon color (overridden by `[color]`). |
| `--co-space-3` | `0.75rem` | Horizontal gap between leading icon, titles, and chevron. |

---

## Examples

### 1. Basic Single-Expand FAQ

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAccordion, type CoAccordionItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-faq-section',
  standalone: true,
  imports: [CoAccordion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-accordion
      [items]="faqItems()"
      [(expandedIds)]="openIds"
      (expandedChange)="onExpandedChange($event)"
    />
  `,
})
export class FaqSectionComponent {
  readonly openIds = signal<readonly string[]>(['billing-cycle']);

  readonly faqItems = signal<readonly CoAccordionItem[]>([
    {
      id: 'billing-cycle',
      title: 'When does my billing cycle reset?',
      subtitle: 'Invoices & renewals',
      content: 'Usage counters reset on the first day of each calendar month at 00:00 UTC.',
      icon: 'calendar_today',
    },
    {
      id: 'data-retention',
      title: 'How long are audit logs stored?',
      subtitle: 'Security & compliance',
      content: 'Audit logs remain searchable for 90 days by default and can be exported anytime.',
      icon: 'description',
    },
    {
      id: 'legacy-export',
      title: 'CSV v1 legacy export (Deprecated)',
      content: 'This export format has been replaced by NDJSON streaming exports.',
      disabled: true,
    },
  ]);

  onExpandedChange(ids: readonly string[]): void {
    // React to state changes (e.g. persist UI preference or emit analytics)
    void ids;
  }
}
```

### 2. Multi-Expand Release Notes Using `Temporal` & Programmatic `toggle()`

Because `expandedIds` is a `model()` signal and `toggle()` is public, parent components can control panels programmatically (for example, "Expand all" / "Collapse all" or toggling a specific entry).

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoAccordion, CoButton, type CoAccordionItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-release-notes',
  standalone: true,
  imports: [CoAccordion, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
      <co-button variant="outline" size="sm" (clicked)="expandAll()">Expand all</co-button>
      <co-button variant="ghost" size="sm" (clicked)="collapseAll()">Collapse all</co-button>
      <co-button variant="soft" size="sm" (clicked)="toggleLatest()">Toggle latest</co-button>
    </div>

    <co-accordion
      #accordion
      [items]="releases()"
      [multiple]="true"
      [(expandedIds)]="expandedIds"
    />
  `,
})
export class ReleaseNotesComponent {
  private readonly accordion = viewChild<CoAccordion>('accordion');

  readonly expandedIds = signal<readonly string[]>([]);

  readonly releases = computed<readonly CoAccordionItem[]>(() => {
    const today = Temporal.Now.plainDateISO('UTC');
    const previous = today.subtract({ days: 14 });
    return [
      {
        id: 'v2-4',
        title: 'Release 2.4.0',
        subtitle: `Published ${today.toString()}`,
        content: 'Added container-query responsiveness to alerts and reduced-motion support.',
        icon: 'check_circle',
      },
      {
        id: 'v2-3',
        title: 'Release 2.3.0',
        subtitle: `Published ${previous.toString()}`,
        content: 'Migrated all timestamp examples and date pickers to the TC39 Temporal API.',
        icon: 'info',
      },
    ];
  });

  expandAll(): void {
    this.expandedIds.set(this.releases().filter((i) => !i.disabled).map((i) => i.id));
  }

  collapseAll(): void {
    this.expandedIds.set([]);
  }

  toggleLatest(): void {
    const first = this.releases()[0];
    if (first) {
      this.accordion()?.toggle(first);
    }
  }
}
```

### 3. Light, Dark, and Custom `[color]` / CSS Token Theming

`CoAccordion` automatically adapts to light and dark modes via global `--co-surface-*`, `--co-border-subtle`, and `--co-text-*` tokens, and supports per-instance `[color]` plus fine-grained `--co-accordion-*` overrides:

```html
<!-- Per-instance accent color for leading icons -->
<co-accordion [items]="securityItems" color="#0f766e" />

<!-- Custom surface and radius tokens -->
<co-accordion
  class="compact-slate-accordion"
  [items]="securityItems"
  [multiple]="true"
/>
```

```css
.compact-slate-accordion {
  --co-accordion-bg: var(--co-surface-layer-2, #18181b);
  --co-accordion-border: var(--co-border-strong, #3f3f46);
  --co-accordion-text: var(--co-text-primary, #f4f4f5);
  --co-accordion-muted: var(--co-text-secondary, #a1a1aa);
  --co-accordion-hover-bg: color-mix(in srgb, #14b8a6 12%, transparent);
  --co-accordion-radius: 12px;
}
```

### SSR & Zoneless Notes
- **SSR safe:** Zero direct `window`, `document`, or `ResizeObserver` access. Renders complete semantic HTML and ARIA attributes on the server.
- **Zoneless ready:** Uses `ChangeDetectionStrategy.OnPush`, `input()`, `model()`, and `output()` exclusively—no `Zone.js` dependency or manual `ChangeDetectorRef` calls.
- **Avoid duplicate IDs:** Always keep `CoAccordionItem.id` unique within a rendered page because DOM element IDs use the prefix `co-acc-btn-<id>` and `co-acc-panel-<id>`.
