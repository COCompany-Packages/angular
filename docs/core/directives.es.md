> **Idioma:** [English](./directives.md) | **Español** · [README del paquete](../../README.es.md)

# Directivas Core y Clases Base de Controles de Formulario

Directivas marcadoras standalone, la directiva centralizada de tematización por componente `[coColor]`, los mensajes de error de validación por defecto y las clases base abstractas que unifican los 5 modos de enlace de formularios en Angular 22+.

## Importación

```ts
import {
  CoCardHeader,
  CoCardFooter,
  CoColorDirective,
  CO_DEFAULT_FORM_ERROR_MESSAGES,
  CoFormControlBase,
  CoBooleanControlBase,
} from '@co-company/angular/directives';
```

## Descripción General y Cuándo Usarlo

Importa desde `@co-company/angular/directives` cuando necesites:

- **Marcar slots proyectados de encabezado y pie de tarjeta** mediante `[coCardHeader]` y `[coCardFooter]`.
- **Aplicar tematización de acento por componente** con `[coColor]` directamente en plantillas o mediante `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`.
- **Construir controles de formulario personalizados** extendiendo `CoFormControlBase<T>` (controles de valor) o `CoBooleanControlBase` (interruptores/checkboxes) con soporte automático para los 5 modos de enlace de Angular, reactividad zoneless, interoperabilidad con Signal Forms, resolución de mensajes de error y (en `CoFormControlBase`) propagación de color a overlays CDK de Material.
- **Reutilizar o extender** `CO_DEFAULT_FORM_ERROR_MESSAGES` al personalizar textos de validación mediante `CO_FORM_ERROR_MESSAGES` o `[errorMessages]`.

---

## Resumen de Símbolos Exportados

| Símbolo | Tipo | Selector | Standalone / OnPush | Plantilla / `ng-content` |
| --- | --- | --- | --- | --- |
| `CoCardHeader` | Directiva | `[coCardHeader]` | `standalone: true` (sin `changeDetection`) | Sin plantilla; directiva marcadora de slot |
| `CoCardFooter` | Directiva | `[coCardFooter]` | `standalone: true` (sin `changeDetection`) | Sin plantilla; directiva marcadora de slot |
| `CoColorDirective` | Directiva | `[coColor]` | `standalone: true` (sin `changeDetection`) | Sin plantilla; aplica propiedades CSS en el host |
| `CoFormControlBase<T>` | Directiva abstracta | Ninguno (`@Directive()`) | Clase base abstracta | Sin plantilla; implementa `ControlValueAccessor`, `FormValueControl<T>`, `OnInit` |
| `CoBooleanControlBase` | Directiva abstracta | Ninguno (`@Directive()`) | Clase base abstracta | Sin plantilla; implementa `ControlValueAccessor`, `FormCheckboxControl`, `OnInit` |
| `CO_DEFAULT_FORM_ERROR_MESSAGES` | `const` (`ErrorMessages`) | — | — | Diccionario predeterminado de errores (7 claves) |

---

## Referencia de API

### `CoCardHeader` y `CoCardFooter`

Directivas marcadoras ligeras usadas para identificar elementos proyectados de encabezado y pie dentro de componentes de tarjeta.

- **`CoCardHeader`**: `@Directive({ selector: '[coCardHeader]', standalone: true })`. Sin inputs, models, outputs, métodos ni tokens DI.
- **`CoCardFooter`**: `@Directive({ selector: '[coCardFooter]', standalone: true })`. Sin inputs, models, outputs, métodos ni tokens DI.

---

### `CoColorDirective`

`@Directive({ selector: '[coColor]', standalone: true })`

Directiva centralizada de color por componente usable tanto directamente en plantillas (`[coColor]`) como mediante `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]`.

#### Tokens Inyectados

- `ElementRef<HTMLElement>`

#### Inputs

| Nombre | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `color` | `InputSignal<string \| null>` | `null` | Color CSS explícito (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`). Valores vacíos o inválidos limpian los tokens gestionados para heredar el acento del tema global. |

#### Models, Outputs y Métodos

- **Models:** Ninguno
- **Outputs:** Ninguno
- **Métodos:** Ninguno

#### Signals Computadas

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `resolvedColor` | `Signal<string \| null>` | Devuelve `normalizeCssColor(this.color())` (color válido recortado o `null`). |
| `contrastColor` | `Signal<'#1d1d1b' \| '#f6f6f6' \| null>` | Devuelve `computeContrastColor(c)` si `resolvedColor()` no es nulo; de lo contrario `null`. |

#### Efectos Secundarios y Propiedades CSS

Ejecuta un `effect()` que llama a `applyColorVarsToElement(this.hostEl.nativeElement, this.color())`, gestionando las `68` propiedades CSS de `CO_MANAGED_COLOR_VARS` (`26` tokens `--co-*` + `42` tokens `--mat-*`; consulta [tokens-and-providers.es.md](./tokens-and-providers.es.md#constante-co_managed_color_vars)):

- Tokens `--co-*` principales y de componente: `--co-accent`, `--co-accent-hover`, `--co-accent-subtle`, `--co-accent-contrast`, `--co-color-primary`, `--co-focus-ring`, `--co-btn-accent`, `--co-form-accent`, `--co-slider-accent`, `--co-progress-fill`, `--co-progress-buffer`, `--co-tabs-active-text`, `--co-tabs-active-bg`, `--co-tabs-indicator`, `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-stepper-accent`, `--co-cmd-accent`, `--co-search-border-focus`, `--co-list-marker-color`, `--co-bt-active-text`, `--co-player-accent`, `--co-player-accent-contrast`, `--co-chart-color-1`, `--co-chart-color-2`.
- Los tokens semánticos de error (`--co-status-error`, `--mat-sys-error`) se excluyen intencionadamente.
- Establece `data-co-color="<color-normalizado>"` cuando el color es válido; elimina todas las variables gestionadas y el atributo cuando está vacío o es inválido.

---

### `CO_DEFAULT_FORM_ERROR_MESSAGES`

- **Tipo:** `ErrorMessages`

Diccionario de respaldo fusionado con menor prioridad antes de `CO_FORM_ERROR_MESSAGES` (token DI) y `[errorMessages]` (por instancia):

| Clave | Valor / Formateador por Defecto |
| --- | --- |
| `required` | `'This field is required.'` |
| `email` | `'Please enter a valid email address.'` |
| `minlength` | `(e) => \`Minimum length is ${e['requiredLength']} characters.\`` |
| `maxlength` | `(e) => \`Maximum length is ${e['requiredLength']} characters.\`` |
| `min` | `(e) => \`Minimum allowed value is ${e['min']}.\`` |
| `max` | `(e) => \`Maximum allowed value is ${e['max']}.\`` |
| `pattern` | `'The entered format is not valid.'` |

Si la clave del error no existe en el mapa fusionado, devuelve `'Invalid value.'`.

---

### Modos de Enlace Soportados (los 5 modos + `[color]`)

Tanto `CoFormControlBase<T>` como `CoBooleanControlBase` unifican los 5 modos de enlace de formularios de Angular 22+ junto con tematización opcional `[color]`:

| # | Modo de Enlace | Control de Valor (`CoFormControlBase<T>`) | Control Booleano (`CoBooleanControlBase`) | Notas |
| --- | --- | --- | --- | --- |
| 1 | Control Reactivo Directo | `[control]="myControl"` | `[control]="myControl"` | Se suscribe a `ctrl.events` para reactividad zoneless; `commitUserValue`/`commitUserChecked` llama a `setValue()` + `markAsDirty()`. |
| 2 | Reactive Forms (`NgControl`) | `formControlName="field"` / `[formControl]="myControl"` | `formControlName="flag"` / `[formControl]="myControl"` | Se enlaza mediante `ControlValueAccessor` (`FormControlName` o `FormControlDirective`). |
| 3 | Template-driven Forms | `[(ngModel)]="modelValue"` | `[(ngModel)]="modelFlag"` | Se enlaza mediante `ControlValueAccessor` (`NgModel`). |
| 4 | Standalone Bidireccional / Unidireccional | `[(value)]="val"` o `[value]="val"` + `(valueChange)="..."` | `[(checked)]="flag"` o `[checked]="flag"` + `(checkedChange)="..."` | Usa signal `model()`; emite únicamente ante interacción del usuario. |
| 5 | Signal Forms (`@angular/forms/signals`) | `[formField]="myForm.field"` (`FormValueControl<T>`) | `[formField]="myForm.flag"` (`FormCheckboxControl`) | Lee estado de `FORM_FIELD` (`disabled`, `readonly`, `required`, `touched`, `invalid`, `errors`) y emite `touch` en blur. |
| + | Color por componente `[color]` | Vía `hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }]` + `syncOverlayColor()` | Vía `hostDirectives` en la subclase (no inyectado por la base) | Aplica tokens de acento localmente; `CoFormControlBase` además los propaga a overlays CDK. |

#### Error de Conflicto en Modo Desarrollo

Combinar modos incompatibles en el mismo componente lanza un `Error` en modo dev (`typeof ngDevMode === 'undefined' || ngDevMode`):

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

Las etiquetas reportadas son `'[control]'`, `'formControlName/[formControl]/[(ngModel)]'` y `'[formField]'`.

#### Garantías de Comportamiento

- **`valueChange` / `checkedChange` solo se emiten por interacción del usuario** — nunca en `setValue()`, `reset()` ni `writeValue()` programáticos.
- **Deduplicación:** Valores idénticos (`Object.is`, y comparación elemento a elemento para arrays en `CoFormControlBase`) no re-emiten ni marcan el control como dirty.
- **Sincronización zoneless:** Se suscribe a `ctrl.events` tanto en `effect()` (con limpieza) como en `ngOnInit()` (limpiado con `DestroyRef`) para actualizar signals computadas sin `zone.js`.
- **Prioridad de resolución de errores:**
  1. `AbstractControl.errors` activo (Reactive / Template-driven Forms)
  2. Errores de Signal Forms (`errors()` si no está vacío, si no `signalFormField.state().errors()`) — prioriza `first.message` si existe; en otro caso busca `first.kind` en el mapa fusionado
  3. Validación standalone `required` cuando `isRequired()` y `isTouched()` y el valor está vacío (`null`, `undefined`, `''` o `[]` en controles de valor; `!currentChecked()` en booleanos)

---

### `CoFormControlBase<T>`

Clase abstracta `@Directive()` que implementa `ControlValueAccessor`, `FormValueControl<T>` y `OnInit`.

#### Tokens Inyectados

- `NgControl` (`optional: true, self: true`) — conservado solo si es `FormControlName`, `FormControlDirective` o `NgModel`
- `FORM_FIELD` (`optional: true, self: true`, de `@angular/forms/signals`)
- `CoColorDirective` (`optional: true`)
- `DestroyRef`
- `DOCUMENT`
- `PLATFORM_ID`
- `CO_FORM_ERROR_MESSAGES` (`optional: true`)

#### Inputs

| Nombre | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `label` | `InputSignal<string>` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre de ruta). |
| `name` | `InputSignal<string>` | `''` | Etiqueta retrocompatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `InputSignal<FormControl<T> \| FormControl<T \| null> \| null>` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `disabled` | `InputSignal<boolean>` | `false` | Deshabilita el control (sincronizado con CVA, `AbstractControl` y Signal Forms). |
| `readonly` | `InputSignal<boolean>` | `false` | Impide edición del usuario (sincronizado con Signal Forms). |
| `required` | `InputSignal<boolean>` | `false` | Marca el campo como obligatorio (detecta `Validators.required` y Signal Forms `required()`). |
| `invalid` | `InputSignal<boolean>` | `false` | Fuerza estado inválido en modo standalone. |
| `touched` | `InputSignal<boolean>` | `false` | Fuerza estado tocado en modo standalone. |
| `errors` | `InputSignal<readonly ValidationError.WithOptionalFieldTree[]>` | `[]` | Arreglo explícito de errores de Signal Forms. |
| `errorMessages` | `InputSignal<ErrorMessages>` | `{}` | Mensajes propios por instancia fusionados sobre `CO_FORM_ERROR_MESSAGES` y `CO_DEFAULT_FORM_ERROR_MESSAGES`. |

#### Models y Outputs

| Tipo | Nombre | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `model` | `value` | `ModelSignal<T>` | `this.getEmptyValue()` | Enlace bidireccional standalone `[(value)]` y Signal Forms `FormValueControl<T>`. |
| `output` | `touch` | `OutputEmitterRef<void>` | — | Salida `FormUiControl.touch` emitida al ejecutarse `markTouched()` (por ejemplo en blur). |

#### Signals Computadas Públicas

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `currentValue` | `Signal<T>` | Valor canónico sincronizado en los 5 modos de enlace. |
| `isDisabled` | `Signal<boolean>` | Verdadero si está deshabilitado por input, CVA `setDisabledState`, `AbstractControl` o Signal Forms. |
| `isReadonly` | `Signal<boolean>` | Verdadero si es solo lectura por input o Signal Forms. |
| `isRequired` | `Signal<boolean>` | Verdadero si es requerido por input, `Validators.required` o Signal Forms. |
| `isTouched` | `Signal<boolean>` | Verdadero si fue tocado por input, interacción interna, `AbstractControl` o Signal Forms. |
| `errorMessage` | `Signal<string>` | Primer mensaje de error resuelto (o `''`). |
| `isInvalid` | `Signal<boolean>` | Verdadero si es inválido por input, `AbstractControl`, Signal Forms o `errorMessage()` no vacío. |
| `showError` | `Signal<boolean>` | `this.isTouched() && Boolean(this.errorMessage())`. |

#### Métodos Públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `ngOnInit` | `() => void` | Comprueba conflictos de enlace y se suscribe a `ngControl.control.events` cuando corresponde. |
| `writeValue` | `(obj: unknown) => void` | Método CVA. Normaliza `obj`, actualiza el valor programático interno, actualiza signals e invoca `onExternalValueSync`. |
| `registerOnChange` | `(fn: (val: T) => void) => void` | Registra el callback `onChange` de CVA. |
| `registerOnTouched` | `(fn: () => void) => void` | Registra el callback `onTouched` de CVA. |
| `setDisabledState` | `(isDisabled: boolean) => void` | Callback CVA de estado deshabilitado. |

#### Miembros y Hooks Protegidos

| Miembro | Tipo / Firma | Descripción |
| --- | --- | --- |
| `ngControl` | `readonly NgControl \| null` | `NgControl` activo (`FormControlName`, `FormControlDirective` o `NgModel`). |
| `signalFormField` | `readonly FormField \| null` | Token `FORM_FIELD` opcional. |
| `colorDir` | `readonly CoColorDirective \| null` | `CoColorDirective` opcional para propagación a overlays. |
| `destroyRef` | `readonly DestroyRef` | `DestroyRef` de Angular. |
| `document` | `readonly Document` | `DOCUMENT` inyectado. |
| `isBrowser` | `readonly boolean` | Resultado de `isPlatformBrowser(inject(PLATFORM_ID))`. |
| `overlayPanelClass` | `readonly string` | Clase única autoincremental (`co-color-overlay-${n}`) para overlays CDK (`MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`). |
| `displayLabel` | `Signal<string>` | `this.label().trim() \|\| this.name().trim()`. |
| `activeAbstractControl` | `Signal<AbstractControl \| null>` | `[control]` explícito o `ngControl?.control`, si no `null`. |
| `commitUserValue` | `(next: T) => void` | Confirma un cambio del usuario (no-op si está deshabilitado, solo lectura o igual a `currentValue()`). Actualiza el control/CVA activo y llama a `this.value.set(next)`. |
| `markTouched` | `() => void` | Marca como tocado en standalone, llama a `onTouchedFn`, llama a `explicitCtrl.markAsTouched()`, actualiza signals y emite `touch`. |
| `syncOverlayColor` | `(open?: boolean) => void` | Predeterminado `open = true`. Propaga `colorDir?.resolvedColor()` a `overlayPanelClass` inmediatamente y en el siguiente `requestAnimationFrame`. |
| `getEmptyValue` | `abstract () => T` | Devuelve el valor vacío/inicial para `T`. |
| `normalizeIncomingValue` | `(raw: unknown) => T` | Convierte `undefined` a `getEmptyValue()` por defecto. |
| `onExternalValueSync` | `(_value: T) => void` | Hook invocado al recibir actualizaciones externas o programáticas. |

---

### `CoBooleanControlBase`

Clase abstracta `@Directive()` que implementa `ControlValueAccessor`, `FormCheckboxControl` y `OnInit` (utilizada por controles booleanos como `CoToggle` y `CoCheckbox`).

#### Diferencias respecto a `CoFormControlBase<T>`

- La signal `model` es `checked = model<boolean>(false)` en lugar de `value`.
- La signal pública de valor es `currentChecked = computed<boolean>(...)` en lugar de `currentValue`.
- El input `control` es de tipo `FormControl<boolean | null> | FormControl<boolean> | null`.
- `isRequired` comprueba **tanto** `Validators.required` como `Validators.requiredTrue` (además del input y `required()` de Signal Forms).
- La validación standalone `required` se dispara cuando `this.isRequired() && this.isTouched() && !this.currentChecked()`.
- **No** inyecta `CoColorDirective`, `DOCUMENT` ni `PLATFORM_ID`, y **no** define `overlayPanelClass`, `syncOverlayColor()`, `getEmptyValue()`, `normalizeIncomingValue()` ni `onExternalValueSync()`.
- El método auxiliar es `commitUserChecked(next: boolean): void` (coerciona valores entrantes con `Boolean(...)`).

#### Tokens Inyectados

- `NgControl` (`optional: true, self: true`)
- `FORM_FIELD` (`optional: true, self: true`)
- `DestroyRef`
- `CO_FORM_ERROR_MESSAGES` (`optional: true`)

#### Inputs, Model y Output

| Tipo | Nombre | Tipo TS | Predeterminado |
| --- | --- | --- | --- |
| `input` | `label` | `InputSignal<string>` | `''` |
| `input` | `name` | `InputSignal<string>` | `''` |
| `input` | `control` | `InputSignal<FormControl<boolean \| null> \| FormControl<boolean> \| null>` | `null` |
| `model` | `checked` | `ModelSignal<boolean>` | `false` |
| `input` | `disabled` | `InputSignal<boolean>` | `false` |
| `input` | `readonly` | `InputSignal<boolean>` | `false` |
| `input` | `required` | `InputSignal<boolean>` | `false` |
| `input` | `invalid` | `InputSignal<boolean>` | `false` |
| `input` | `touched` | `InputSignal<boolean>` | `false` |
| `input` | `errors` | `InputSignal<readonly ValidationError.WithOptionalFieldTree[]>` | `[]` |
| `input` | `errorMessages` | `InputSignal<ErrorMessages>` | `{}` |
| `output` | `touch` | `OutputEmitterRef<void>` | — |

#### Signals Computadas y Métodos Públicos

- **Signals:** `currentChecked`, `isDisabled`, `isReadonly`, `isRequired`, `isTouched`, `errorMessage`, `isInvalid`, `showError`.
- **Métodos públicos:** `ngOnInit()`, `writeValue(obj: unknown)`, `registerOnChange(fn: (val: boolean) => void)`, `registerOnTouched(fn: () => void)`, `setDisabledState(isDisabled: boolean)`.
- **Miembros/métodos protegidos:** `ngControl`, `signalFormField`, `destroyRef`, `displayLabel`, `activeAbstractControl`, `commitUserChecked(next: boolean)`, `markTouched()`.

---

## Ejemplos

### 1. Inicio Rápido: Tematización `[coColor]` y Directivas de Slot de Tarjeta

Usa `[coColor]` para tematizar cualquier subárbol con contraste automático en modo claro/oscuro, y `[coCardHeader]` / `[coCardFooter]` para marcar slots proyectados.

```html
<section [coColor]="'#0f766e'" class="themed-section">
  <h2 coCardHeader>Operaciones Trimestrales</h2>
  <p>Todo el interior hereda --co-accent, --co-accent-contrast y tokens primarios M3.</p>
  <footer coCardFooter>
    <button type="button" class="primary-btn">Inspeccionar métricas</button>
  </footer>
</section>

<!-- Acento dinámico con retorno al tema global cuando es null -->
<div [coColor]="selectedTenantAccent()">
  <app-status-widget />
</div>
```

### 2. Campo de Fecha Temporal Extendiendo `CoFormControlBase<T>`

Crea un control de fecha standalone respaldado por `Temporal.PlainDate` compatible con los 5 modos de enlace y `[color]`.

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoColorDirective, CoFormControlBase } from '@co-company/angular/directives';

@Component({
  selector: 'app-iso-date-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <label class="co-field" [class.invalid]="showError()">
      @if (displayLabel()) {
        <span>{{ displayLabel() }}{{ isRequired() ? ' *' : '' }}</span>
      }
      <input
        type="date"
        [value]="currentValue()?.toString() ?? ''"
        [disabled]="isDisabled()"
        [readOnly]="isReadonly()"
        (change)="onDateChange($event)"
        (blur)="markTouched()"
      />
      @if (showError()) {
        <small role="alert">{{ errorMessage() }}</small>
      }
    </label>
  `,
})
export class IsoDateInputComponent extends CoFormControlBase<Temporal.PlainDate | null> {
  protected override getEmptyValue(): Temporal.PlainDate | null {
    return null;
  }

  protected override normalizeIncomingValue(raw: unknown): Temporal.PlainDate | null {
    if (!raw) return null;
    if (raw instanceof Temporal.PlainDate) return raw;
    if (typeof raw === 'string') {
      try {
        return Temporal.PlainDate.from(raw);
      } catch {
        return null;
      }
    }
    return null;
  }

  onDateChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const next = raw ? Temporal.PlainDate.from(raw) : null;
    this.commitUserValue(next);
  }
}
```

### 3. Control Booleano Extendiendo `CoBooleanControlBase`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoBooleanControlBase, CoColorDirective } from '@co-company/angular/directives';

@Component({
  selector: 'app-consent-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <label class="consent-row">
      <input
        type="checkbox"
        [checked]="currentChecked()"
        [disabled]="isDisabled()"
        (change)="onToggle($event)"
        (blur)="markTouched()"
      />
      <span>{{ displayLabel() }}</span>
    </label>
    @if (showError()) {
      <small role="alert">{{ errorMessage() }}</small>
    }
  `,
})
export class ConsentSwitchComponent extends CoBooleanControlBase {
  onToggle(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.commitUserChecked(checked);
  }
}
```

### 4. Uso de los 5 Modos de Enlace + `[color]` y Manejo de Errores

```ts
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { IsoDateInputComponent } from './iso-date-input.component';
import { ConsentSwitchComponent } from './consent-switch.component';

@Component({
  selector: 'app-binding-modes-demo',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    FormField,
    IsoDateInputComponent,
    ConsentSwitchComponent,
  ],
  template: `
    <!-- 1. [control] directo -->
    <app-iso-date-input label="Control Directo" [control]="directDate" color="#2563eb" />

    <!-- 2. Reactive formControlName / [formControl] -->
    <form [formGroup]="profileForm">
      <app-iso-date-input label="Fecha de inicio" formControlName="startDate" />
      <app-consent-switch label="Aceptar términos" formControlName="accepted" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <app-iso-date-input label="Fecha NgModel" [(ngModel)]="ngModelDate" color="oklch(0.65 0.18 145)" />

    <!-- 4. Standalone [(value)] / [(checked)] -->
    <app-iso-date-input
      label="Fecha Standalone"
      [(value)]="standaloneDate"
      [required]="true"
      [errorMessages]="{ required: 'Selecciona una fecha objetivo.' }"
    />
    <app-consent-switch label="Actualizaciones por correo" [(checked)]="emailUpdates" />

    <!-- 5. Signal Forms [formField] -->
    <app-iso-date-input label="Fecha Signal Form" [formField]="signalForm.dueDate" />
    <app-consent-switch label="Consentimiento Signal Form" [formField]="signalForm.approved" />
  `,
})
export class BindingModesDemoComponent {
  readonly today = Temporal.Now.plainDateISO();

  readonly directDate = new FormControl<Temporal.PlainDate | null>(this.today);

  readonly profileForm = new FormGroup({
    startDate: new FormControl<Temporal.PlainDate | null>(this.today, Validators.required),
    accepted: new FormControl<boolean>(false, Validators.requiredTrue),
  });

  ngModelDate: Temporal.PlainDate | null = this.today.add({ days: 7 });

  readonly standaloneDate = signal<Temporal.PlainDate | null>(null);
  readonly emailUpdates = signal<boolean>(true);

  private readonly signalModel = signal({
    dueDate: this.today.add({ days: 14 }) as Temporal.PlainDate | null,
    approved: false,
  });
  readonly signalForm = form(this.signalModel);
}
```

> **Error de conflicto de enlace:** Nunca combines modos en el mismo elemento (por ejemplo `[control]` + `formControlName`, o `[(ngModel)]` + `[formField]`). En modo desarrollo Angular lanzará `CoFormControl conflict: Cannot combine ... on the same component. Use a single form binding mode.`.

---

## Notas de SSR, Zoneless y Tematización

- **Seguridad en SSR:** `CoColorDirective` delega en `applyColorVarsToElement()`, que no hace nada si `style` no está disponible. `CoFormControlBase.syncOverlayColor()` comprueba `this.isBrowser` antes de acceder a `document` o `requestAnimationFrame`.
- **Detección de cambios zoneless:** `CoFormControlBase` y `CoBooleanControlBase` se suscriben a `AbstractControl.events` e incrementan la signal interna `controlEventTick`, garantizando actualización confiable de estados deshabilitado, tocado, inválido y errores sin `zone.js`.
- **Modo claro / oscuro:** Como `CoColorDirective` aplica tokens `color-mix()` construidos con `light-dark()`, los acentos `[color]` personalizados se adaptan automáticamente cuando `CoThemeService` cambia entre tema claro y oscuro.
