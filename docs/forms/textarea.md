> **Language:** **English** | [Español](./textarea.es.md) · [Package README](../../README.md)

# `CoTextarea` (`co-textarea`)

```ts
import { CoTextarea } from '@co-company/angular/forms';
```

## Overview

`CoTextarea` is a standalone, `OnPush`, Signal-based multi-line text field wrapping Angular Material's outline `mat-form-field` and CDK's `cdkTextareaAutosize`. It extends `CoFormControlBase<string | null>`, supporting all 5 Angular form binding modes (including Signal Forms `[formField]`), optional auto-resizing between `rows` and `maxRows`, an automatic end-aligned character counter when `maxLength` is set, zoneless validation updates, and per-instance `[color]` theming via `CoColorDirective`.

### When to use it

- Descriptions, notes, release summaries, support tickets, or JSON/text payloads requiring multiple lines.
- Forms that need automatic height expansion (`autoResize`) with a live `currentLength / maxLength` counter.
- For single-line text, emails, passwords, or numbers, use `CoInput` instead.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-textarea` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Base Class | `CoFormControlBase<string \| null>` (`ControlValueAccessor`, `FormValueControl<string \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (exposes `[color]`) |
| Template Dependencies | `TextFieldModule`, `MatFormFieldModule`, `MatInputModule` |
| Projected `ng-content` Slots | None |

### Exported Symbols

| Symbol | Kind | Summary |
| --- | --- | --- |
| `CoTextarea` | `class` | Multi-line form textarea supporting all 5 binding modes, CDK auto-resize, character counter, and `[color]` theming. |

### Component Inputs

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `placeHolder` | `input()` | `string` | `''` | Placeholder text passed to the native `<textarea matInput>`. |
| `rows` | `input()` | `number` | `3` | Initial row count and `cdkAutosizeMinRows` bound value. |
| `maxRows` | `input()` | `number` | `8` | Maximum expanded row count passed to `cdkAutosizeMaxRows`. |
| `autoResize` | `input()` | `boolean` | `true` | Enables or disables `cdkTextareaAutosize`. |
| `maxLength` | `input()` | `number \| null \| undefined` | `null` | Native `maxlength` attribute. When non-null/defined, also displays an end-aligned `<mat-hint align="end">{{ currentLength() }} / {{ maxLength() }}</mat-hint>` counter. |
| `hint` | `input()` | `string` | `''` | Helper text rendered inside `<mat-hint>`. |

### Inherited Inputs & Models (`CoFormControlBase<T>` & `CoColorDirective`)

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Preferred field label (takes precedence over `name` when Signal Forms binds `name`). |
| `name` | `input()` | `string` | `''` | Backwards-compatible field label fallback or Signal Forms `FormUiControl.name` binding. |
| `control` | `input()` | `FormControl<string \| null> \| null` | `null` | Direct Reactive Forms binding (`[control]="myControl"`). |
| `value` | `model()` | `string \| null` | `null` | Two-way standalone binding (`[(value)]`) and Signal Forms `FormValueControl` model. Emits `valueChange` strictly on user input. |
| `disabled` | `input()` | `boolean` | `false` | Disables the textarea (synced with `[control]`, `NgControl`, and `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Sets native `readonly` and blocks `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marks the field required (also inferred from `Validators.required` or Signal Forms state). |
| `invalid` | `input()` | `boolean` | `false` | External invalid flag combined with control/Signal Forms state. |
| `touched` | `input()` | `boolean` | `false` | External touched flag combined with blur, control, and Signal Forms state. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Explicit Signal Forms errors array (used when non-empty; otherwise reads `FORM_FIELD` state errors). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Component-level validation message overrides merged over `CO_FORM_ERROR_MESSAGES` and `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Validated CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-*` and Material M3 CSS custom properties on the host element. |

### Outputs

| Name | Type | Description |
| --- | --- | --- |
| `valueChange` | `string \| null` | Emitted by the `value` `model()` strictly on user typing (deduplicated against the previous value). |
| `touch` | `void` | Inherited Signal Forms `FormUiControl.touch` output emitted on blur. |

### Public Properties & Methods

Inherited public readonly signals from `CoFormControlBase<string | null>`:
- `currentValue: Signal<string | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Public `ControlValueAccessor` methods:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: string | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Thrown Errors

In dev mode (`ngDevMode`), combining more than one binding mode on the same `<co-textarea>` throws:

```text
Error: CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

where modes are `'[control]'`, `'formControlName/[formControl]/[(ngModel)]'`, and `'[formField]'`.

### DI Tokens & Provider Functions

| Token | Source | Purpose |
| --- | --- | --- |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Optional global `ErrorMessages` map merged between defaults and `[errorMessages]`. |
| `NgControl` | `@angular/forms` | Optional self-injected control (`FormControlName`, `FormControlDirective`, or `NgModel`). |
| `FORM_FIELD` | `@angular/forms/signals` | Optional self-injected Signal Forms binding token. |

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--mat-form-field-outlined-focus-outline-color` | Managed by `CoColorDirective` | Outlined border color on focus when `[color]` is set. |
| `--mat-form-field-outlined-focus-label-text-color` | Managed by `CoColorDirective` | Floating label color on focus when `[color]` is set. |
| `--mat-form-field-outlined-caret-color` | Managed by `CoColorDirective` | Text caret color when `[color]` is set. |
| `--co-accent` | `#1652cc` | Base accent token updated by `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Error color (intentionally not overridden by `[color]`). |

---

## Supported Binding Modes (All 5)

| # | Mode | Template Syntax | Notes |
| --- | --- | --- | --- |
| 1 | Direct control | `<co-textarea [control]="notesCtrl" />` | Subscribes to `ctrl.events` for zoneless status/reset updates. |
| 2 | Reactive Forms | `<co-textarea formControlName="notes" />` or `<co-textarea [formControl]="notesCtrl" />` | Uses `ControlValueAccessor` with automatic `NgControl` wiring. |
| 3 | Template-driven | `<co-textarea [(ngModel)]="notesModel" name="notes" />` | Uses `ControlValueAccessor` with `FormsModule`. |
| 4 | Standalone Signal | `<co-textarea [(value)]="notesText" />` | Two-way `model()` binding; emits `valueChange` only on user typing. |
| 5 | Signal Forms | `<co-textarea [formField]="ticketForm.summary" />` | Implements `FormValueControl<string \| null>`; syncs `disabled`, `readonly`, `required`, `touched`, `invalid`, and `errors`. |

---

## Examples

### 1. Quick Start — All 5 Binding Modes

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-textarea-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Direct [control] binding -->
    <co-textarea
      label="Release notes"
      [control]="directNotes"
      placeHolder="Summarize what changed…"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="incidentForm">
      <co-textarea label="Root cause" formControlName="rootCause" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-textarea
      label="Editorial memo"
      name="memo"
      [(ngModel)]="memoModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-textarea
      label="Short bio"
      [(value)]="bioText"
      [maxLength]="240"
      hint="Shown on your public profile"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-textarea label="Escalation context" [formField]="ticketForm.context" />
  `,
})
export class TextareaBindingModesComponent {
  readonly directNotes = new FormControl<string | null>('', Validators.required);

  readonly incidentForm = new FormGroup({
    rootCause: new FormControl<string | null>('', Validators.required),
  });

  memoModel: string | null = 'Publish after QA sign-off.';
  readonly bioText = signal<string | null>('Platform engineering lead.');

  private readonly ticketModel = signal({ context: '' });
  readonly ticketForm = form(this.ticketModel, (path) => {
    required(path.context, { message: 'Provide escalation context.' });
  });
}
```

### 2. Fixed Height vs. Auto-Resize with Character Counter & Validation

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-changelog-editor',
  standalone: true,
  imports: [CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Auto-expands smoothly from 3 to 10 rows with live character counter -->
    <co-textarea
      label="Changelog entry"
      [control]="changelogCtrl"
      [rows]="3"
      [maxRows]="10"
      [maxLength]="500"
      hint="Markdown supported"
      [errorMessages]="{
        required: 'Please enter a release summary.',
        minlength: (e) => 'Write at least ' + e['requiredLength'] + ' characters.'
      }"
    />

    <!-- Fixed-height textarea (autoResize disabled) -->
    <co-textarea
      label="Archive snapshot"
      [autoResize]="false"
      [rows]="6"
      [readonly]="true"
      [value]="snapshotText()"
    />
  `,
})
export class ChangelogEditorComponent {
  readonly changelogCtrl = new FormControl<string | null>('', [
    Validators.required,
    Validators.minLength(20),
    Validators.maxLength(500),
  ]);

  readonly snapshotText = signal<string | null>(
    `Snapshot captured on ${Temporal.Now.plainDateTimeISO().toString()}`,
  );
}
```

### 3. Light/Dark & Custom `[color]` Theming

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-textarea',
  standalone: true,
  imports: [CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-textarea
      label="Broadcast cue script"
      color="#d97706"
      [(value)]="cueScript"
      [maxLength]="300"
      hint="Amber focus outline in both light and dark modes"
    />

    <co-textarea
      label="Reviewer comment"
      color="#0f766e"
      [(value)]="reviewerComment"
      placeHolder="Add approval notes…"
    />
  `,
})
export class ThemedTextareaComponent {
  readonly cueScript = signal<string | null>('Stand by for lower-third overlay at 00:15.');
  readonly reviewerComment = signal<string | null>('');
}
```

---

## SSR, Zoneless & Accessibility Notes

- **Zoneless readiness:** Uses `ChangeDetectionStrategy.OnPush`, Signals, and `effect()`-driven `matInputRef()?.updateErrorState()` so validation styles always stay in sync without Zone.js.
- **SSR safety:** `CoTextarea` displays clean plain `<textarea>` markup during server-side rendering; `cdkTextareaAutosize` measures height once hydrated on the client.
- **Counter accuracy:** `currentLength()` derives directly from `displayValue().length` (where `null` maps to `''`), updating immediately on every keystroke and programmatic reset.
- **Error precedence:** Resolves Reactive/Template-driven errors first, then Signal Forms errors, and finally standalone required errors when `isRequired() && isTouched()` and the value is empty.
