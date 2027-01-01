> **Language:** **English** | [Español](./stepper.es.md) · [Package README](../../README.md)

# `CoStepper` (`co-stepper`)

```ts
import {
  CoStepper,
  type CoStepperOrientation,
  type CoStepperStep,
} from '@co-company/angular/components/ui';
```

## Overview

`CoStepper` is a standalone, `OnPush`, interactive multi-step wizard component supporting horizontal and vertical layouts, animated progress connectors, directional content enter transitions, optional linear progression, and automatic container-query fallback to vertical layout at widths `<= 440px`.

### When to use it

- Multi-step onboarding, upload, checkout, or configuration wizards with clear step progression and back/next/finish controls.
- Vertical timeline-style workflows in narrow sidebars or mobile views.
- Use `CoTabs` instead when users should switch freely between independent sibling views with no sequential progress indicator.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-stepper` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `CoIcon`, `CoButton` |
| Projected `ng-content` Slots | Single unnamed default `<ng-content />` slot rendered inside `.co-stepper-content` below the optional `step.description`. |

### Exported Symbols

| Symbol | Kind | Definition / Summary |
| --- | --- | --- |
| `CoStepperOrientation` | `type` | `'horizontal' \| 'vertical'` |
| `CoStepperStep` | `interface` | Step descriptor object for the `steps` input array. |
| `CoStepper` | `class` | Standalone multi-step wizard/stepper component. |

### `CoStepperStep` Interface

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique step identifier (used as `@for` track key and for directional transition remounting). |
| `label` | `string` | Yes | Step title rendered below (horizontal) or beside (vertical) the step circle. |
| `description` | `string` | No | Optional paragraph displayed inside `.co-stepper-content` above projected `<ng-content />`. |
| `icon` | `MaterialIcon` | No | Optional icon rendered inside the step circle when not completed (otherwise shows the 1-based step number). |
| `optional` | `boolean` | No | When `true`, renders `optionalLabel()` beneath the step label. |
| `completed` | `boolean` | No | Explicitly marks the step completed (shows a checkmark icon). Steps with `index < activeStepIndex()` also render as completed automatically. |
| `disabled` | `boolean` | No | Prevents clicking or programmatically jumping to this step via `goToStep()`. |

### Inputs & Models

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `steps` | `input()` | `readonly CoStepperStep[]` | `[]` | Ordered list of steps to render. |
| `activeStepIndex` | `model()` | `number` | `0` | Zero-based active step index. Supports two-way binding (`[(activeStepIndex)]`). |
| `orientation` | `input()` | `CoStepperOrientation` | `'horizontal'` | Layout orientation. `'horizontal'` automatically stacks vertically when container width `<= 440px` via `@container co-stepper`. |
| `linear` | `input()` | `boolean` | `false` | When `true`, disables jumping forward past `activeStepIndex() + 1`. |
| `showNavigation` | `input()` | `boolean` | `true` | Shows or hides the footer containing Back, Next, and Finish `CoButton` controls. |
| `backLabel` | `input()` | `string` | `'Back'` | Label for the previous-step button. |
| `nextLabel` | `input()` | `string` | `'Next'` | Label for the next-step button (shown when not on the final step). |
| `finishLabel` | `input()` | `string` | `'Finish'` | Label for the final-step button. |
| `optionalLabel` | `input()` | `string` | `'Optional'` | Sub-label displayed beneath steps where `step.optional === true`. |
| `ariaLabel` | `input()` | `string` | `'Step wizard'` | Accessible landmark label bound to `<section aria-label>`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Per-instance accent color applied to host `--co-*` CSS variables. |

> **Linear progression note:** In `canJumpTo(index)`, `[linear]="true"` restricts navigation to `!step.disabled && index <= activeStepIndex() + 1`. It does **not** block advancing based on `step.completed`. To gate advancing behind form validation, disable subsequent steps or hide default navigation (`[showNavigation]="false"`) and call `next()` only after validating the current step.

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `stepChange` | `{ readonly index: number; readonly step: CoStepperStep }` | Emitted by `goToStep()` (and therefore `previous()`, `next()`, and header clicks) when the active step actually changes. |
| `finished` | `void` | Emitted when the Finish button is clicked or `finish()` is called. |

### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `goToStep` | `goToStep(index: number): void` | Validates bounds, `canJumpTo(index)`, and `index !== activeStepIndex()`, sets directional transition (`'forward'` or `'backward'`), updates `activeStepIndex`, and emits `stepChange`. |
| `previous` | `previous(): void` | Calls `goToStep(this.activeStepIndex() - 1)`. |
| `next` | `next(): void` | Calls `goToStep(this.activeStepIndex() + 1)`. |
| `finish` | `finish(): void` | Emits the `finished` output. |

### DI Tokens & Provider Functions

None.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-stepper-radius` | `var(--co-radius-md, 6px)` | Outer stepper container border radius. |
| `--co-stepper-border` | `var(--co-border-subtle, #deded9)` | Outer border and unfilled connector track color. |
| `--co-stepper-bg` | `var(--co-surface-layer-1, #ffffff)` | Container and idle step circle background. |
| `--co-stepper-text` | `var(--co-text-primary, #1d1d1b)` | Primary text and active/completed step label color. |
| `--co-stepper-muted` | `var(--co-text-secondary, #4a4a46)` | Idle step label, number, optional label, and description text color. |
| `--co-stepper-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family. |
| `--co-stepper-accent` | `var(--co-accent, #1652cc)` | Active step circle fill/ring and primary footer button accent (`--co-btn-accent`). |
| `--co-accent-contrast` | `#f6f6f6` | Foreground color inside the active step circle. |
| `--co-stepper-success` | `var(--co-status-success, #15803d)` | Completed step circle and filled connector track color. |
| `--co-border-strong` | `#8a8a84` | Idle step circle border color. |
| `--co-surface-layer-2` | `#ecece9` | Step content panel background. |
| `--co-radius-sm` | `4px` | Content panel and trigger focus border radius. |
| `--co-space-4` / `--co-space-3` / `--co-space-2` | `1rem` / `0.75rem` / `0.5rem` | Container padding, gaps, and footer button spacing. |

---

## Examples

### 1. Quick Start — Multi-Step Wizard with Projected Content

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-onboarding-wizard',
  standalone: true,
  imports: [CoStepper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-stepper
      [steps]="steps"
      [(activeStepIndex)]="stepIndex"
      ariaLabel="Workspace setup wizard"
      (finished)="onComplete()"
    >
      @switch (steps[stepIndex()]?.id) {
        @case ('account') {
          <p>Enter your organization name and primary contact email.</p>
        }
        @case ('billing') {
          <p>Choose an invoicing plan (you can update this later).</p>
        }
        @case ('review') {
          <p>Confirm details and provision your workspace.</p>
        }
      }
    </co-stepper>
  `,
})
export class OnboardingWizardComponent {
  readonly stepIndex = signal(0);

  readonly steps: readonly CoStepperStep[] = [
    { id: 'account', label: 'Account', icon: 'person', description: 'Basic organization details.' },
    { id: 'billing', label: 'Billing', optional: true, description: 'Optional payment setup.' },
    { id: 'review', label: 'Review', icon: 'check_circle', description: 'Ready to launch.' },
  ];

  onComplete(): void {
    const completedAt = Temporal.Now.instant();
    console.info('Onboarding completed', completedAt.toString());
  }
}
```

### 2. Vertical Linear Stepper with Validation-Gated Custom Footer

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoButton, CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-release-checklist',
  standalone: true,
  imports: [CoStepper, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-stepper
      #wizard
      orientation="vertical"
      [linear]="true"
      [showNavigation]="false"
      [steps]="steps()"
      [(activeStepIndex)]="activeIdx"
      (stepChange)="lastTransitionAt.set(nowIso())"
    >
      @if (activeIdx() === 0) {
        <label>
          <input type="checkbox" [checked]="testsPassed()" (change)="testsPassed.set(!testsPassed())" />
          Confirm automated test suite passed
        </label>
      } @else if (activeIdx() === 1) {
        <p>Staging smoke verification completed.</p>
      } @else {
        <p>Release ready for production promotion.</p>
      }

      <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
        <co-button variant="outline" size="sm" [disabled]="activeIdx() === 0" (clicked)="wizard.previous()">
          Previous
        </co-button>
        @if (activeIdx() < steps().length - 1) {
          <co-button variant="solid" size="sm" [disabled]="!canAdvance()" (clicked)="wizard.next()">
            Continue
          </co-button>
        } @else {
          <co-button variant="solid" size="sm" (clicked)="wizard.finish()">Deploy</co-button>
        }
      </div>
    </co-stepper>
  `,
})
export class ReleaseChecklistComponent {
  readonly wizard = viewChild.required<CoStepper>('wizard');
  readonly activeIdx = signal(0);
  readonly testsPassed = signal(false);
  readonly lastTransitionAt = signal<string | null>(null);

  readonly steps = computed<readonly CoStepperStep[]>(() => [
    { id: 'ci', label: 'CI Checks', completed: this.testsPassed() },
    { id: 'staging', label: 'Staging QA', disabled: !this.testsPassed() },
    { id: 'prod', label: 'Production', disabled: !this.testsPassed() },
  ]);

  readonly canAdvance = computed(() => (this.activeIdx() === 0 ? this.testsPassed() : true));

  nowIso(): string {
    return Temporal.Now.instant().toString();
  }
}
```

### 3. Per-Instance `[color]` & Light/Dark Custom Token Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-stepper',
  standalone: true,
  imports: [CoStepper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .brand-wizard {
      --co-stepper-accent: #7c3aed;
      --co-stepper-success: #0d9488;
      --co-stepper-radius: 12px;
    }
    :host-context(.dark-theme) .brand-wizard {
      --co-stepper-bg: #111827;
      --co-stepper-border: #374151;
      --co-stepper-text: #f9fafb;
      --co-stepper-muted: #9ca3af;
      --co-surface-layer-2: #1f2937;
    }
  `,
  template: `
    <co-stepper
      class="brand-wizard"
      color="#7c3aed"
      [steps]="steps"
      [(activeStepIndex)]="idx"
      backLabel="Back"
      nextLabel="Next step"
      finishLabel="Submit"
    >
      <p>Step {{ idx() + 1 }} content</p>
    </co-stepper>
  `,
})
export class ThemedStepperComponent {
  readonly idx = signal(1);
  readonly steps: readonly CoStepperStep[] = [
    { id: 's1', label: 'Draft' },
    { id: 's2', label: 'Configure' },
    { id: 's3', label: 'Publish' },
  ];
}
```

---

## SSR, Zoneless & Accessibility Notes

- **SSR & responsive behavior:** Uses pure CSS `@container co-stepper (max-width: 440px)` with zero JavaScript resize listeners, so narrow containers automatically switch from horizontal to vertical layout cleanly during SSR and hydration.
- **Zoneless readiness:** Signal-based inputs, model, output, and `ChangeDetectionStrategy.OnPush`.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables connector transitions, circle transitions, check-pop animation, and directional slide animations.
- **Accessibility:** Renders steps in an `<ol role="list">` inside `<section [attr.aria-label]="ariaLabel()">`. The active step button carries `aria-current="step"`.
