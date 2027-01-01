> **Idioma:** [English](./checkbox-group.md) | **Español** · [README del paquete](../../README.es.md)

# `CoCheckboxGroup<T>` (`co-checkbox-group`)

```ts
import {
  CoCheckboxGroup,
  type CoCheckboxGroupVariant,
  type CoCheckboxOption,
} from '@co-company/angular/forms';
```

## Descripción general

`CoCheckboxGroup<T = string>` es un grupo accesible de casillas de selección múltiple, *standalone* y con estrategia `OnPush`, que extiende `CoFormControlBase<readonly T[]>`. Soporta dos variantes visuales: `standard` (casillas animadas) y `cards` (tarjetas seleccionables con iconos `CoIcon` y descripciones opcionales). También incluye un control opcional indeterminado "Select all", límite máximo `maxSelected`, disposición horizontal o vertical, soporte para `prefers-reduced-motion`, los 5 modos de enlace de formularios de Angular 22+ y tematización por instancia con `[color]`.

### Cuándo usarlo

- Selección múltiple de permisos, canales de notificación, formatos de exportación o módulos a partir de un conjunto conocido de opciones.
- Selectores visuales tipo tarjeta (`variant="cards"`) con iconos y descripciones.
- Grupos que se beneficien de un encabezado indeterminado "Seleccionar todo" o un límite máximo (`maxSelected`).

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-checkbox-group` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<readonly T[]>` (implementa `ControlValueAccessor`, `FormValueControl<readonly T[]>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatFormFieldModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoCheckboxOption<T = string>` | `interface` | Descriptor de opción: `{ readonly value: T; readonly label: string; readonly description?: string; readonly icon?: MaterialIcon; readonly disabled?: boolean; }` |
| `CoCheckboxGroupVariant` | `type` | `'standard' \| 'cards'` |
| `CoCheckboxGroup<T = string>` | `class` | Control de grupo de casillas multiselección *standalone* que extiende `CoFormControlBase<readonly T[]>`. |

### Inputs y outputs propios del componente

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly CoCheckboxOption<T>[]` | — | Lista obligatoria de opciones seleccionables. Rastreada por `opt.value`. |
| `variant` | `input()` | `CoCheckboxGroupVariant` | `'standard'` | `'standard'` renderiza casillas animadas compactas; `'cards'` renderiza tarjetas con borde e icono `CoIcon` opcional. |
| `orientation` | `input()` | `'vertical' \| 'horizontal'` | `'vertical'` | Orientación del listado. En `'cards'` + `'horizontal'` usa CSS Grid `repeat(auto-fit, minmax(190px, 1fr))`. |
| `showSelectAll` | `input()` | `boolean` | `false` | Muestra el botón indeterminado "Select all" (`role="checkbox"`, `aria-checked="true" \| "false" \| "mixed"`) cuando hay al menos una opción habilitada. |
| `selectAllLabel` | `input()` | `string` | `'Select all'` | Texto de la etiqueta del control "Select all". |
| `maxSelected` | `input()` | `number \| null` | `null` | Límite máximo de selecciones simultáneas. Cuando `> 0` y se alcanza, deshabilita las opciones no marcadas restantes y `toggleSelectAll()` se detiene en el límite. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda debajo del grupo cuando `!showError()`. |
| `selectionChange` | `output()` | `readonly T[]` | — | Se emite ante interacción del usuario en una opción o en "Select all" después de `commitUserValue(next)` y `markTouched()`. |

> **Notas de comportamiento:**
> - `opt.icon` solo se renderiza cuando `variant() === 'cards'`. `opt.description` se muestra en ambas variantes.
> - Valores entrantes que no sean arreglos se normalizan a `[]` en `normalizeIncomingValue()`. `getEmptyValue()` devuelve `[]`.
> - Las opciones deshabilitadas se excluyen de `selectableOptions()`, de modo que "Select all" solo alterna las habilitadas conservando las deshabilitadas ya seleccionadas al desmarcar todo.
> - El contenedor usa `role="group"` con `aria-label` igual a `displayLabel() || 'Checkbox group'`, y cada botón expone `role="checkbox"` y `[attr.aria-checked]`.
> - Las transiciones CSS se desactivan automáticamente con `@media (prefers-reduced-motion: reduce)`.

### Inputs, modelo y outputs heredados (`CoFormControlBase<readonly T[]>` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta `<legend>` preferida (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<readonly T[]> \| FormControl<readonly T[] \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="miControl"`). |
| `value` | `model()` | `readonly T[]` | `[]` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormValueControl<readonly T[]>`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el `<fieldset>`, "Select all" y todos los botones de opción. |
| `readonly` | `input()` | `boolean` | `false` | Impide que `toggleOption()` y `toggleSelectAll()` muten el estado. |
| `required` | `input()` | `boolean` | `false` | Muestra `*` en la leyenda y aplica validación obligatoria independiente cuando está vacío. |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido aplicado a `--co-form-accent`, `--co-accent` y tokens relacionados del host. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al alternar una opción o "Select all". |

### Señales públicas y métodos (heredados de `CoFormControlBase<readonly T[]>`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<readonly T[]>` | Arreglo canónico seleccionado sincronizado en los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado efectivo deshabilitado. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado efectivo de solo lectura. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado efectivo obligatorio. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado efectivo tocado. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `valueChange` ni `selectionChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: readonly T[]) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios soportados (los 5)

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-checkbox-group [options]="opts" [control]="permsControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-checkbox-group [options]="opts" formControlName="perms" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-checkbox-group [options]="opts" [(ngModel)]="perms" name="perms" />` |
| 4 | Independiente `[(value)]` | `<co-checkbox-group [options]="opts" [(value)]="perms" />` |
| 5 | Signal Forms (`[formField]`) | `<co-checkbox-group [options]="opts" [formField]="roleForm.perms" />` |

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento lanza:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de inyección y funciones proveedoras

`CoFormControlBase` inyecta opcionalmente `CO_FORM_ERROR_MESSAGES` (tipo `ErrorMessages`, configurado mediante `provideCoAngular({ formErrorMessages })`). Orden de resolución:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` global → `[errorMessages]` de la instancia.

### Propiedades personalizadas CSS

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-form-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del conjunto de campos. |
| `--co-form-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto de la leyenda y etiquetas. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | Color de "Select all", descripciones y texto de ayuda. |
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Color de casilla marcada, borde de tarjeta seleccionada, foco e icono (sobrescrito por `[color]`). |
| `--co-accent-contrast` | `#f6f6f6` | Color del check y guion indeterminado (calculado automáticamente por `[color]`). |
| `--co-form-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de tarjeta (mezclado con 10% del acento al seleccionarse). |
| `--co-form-border` | `var(--co-border-subtle, #deded9)` | Borde de tarjeta no seleccionada. |
| `--co-border-strong` | `#8a8a84` | Borde de casilla sin marcar. |
| `--co-surface-layer-2` | `#ecece9` | Fondo hover en elementos estándar y "Select all". |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Radio de borde de tarjetas. |
| `--co-radius-sm` | `4px` | Radio de la casilla y del botón "Select all". |
| `--co-radius-md` | `6px` | Radio del fondo hover estándar. |
| `--co-space-2` | `0.5rem` | Espaciado entre encabezado, lista y tarjetas. |

---

## Ejemplos

### 1. Inicio rápido — Tarjetas seleccionables con iconos y "Select all"

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCheckboxGroup, type CoCheckboxOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-channel-selector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCheckboxGroup],
  template: `
    <co-checkbox-group
      label="Canales de entrega"
      variant="cards"
      orientation="horizontal"
      hint="Elige dónde enviar las alertas."
      [options]="channels"
      [showSelectAll]="true"
      selectAllLabel="Activar todos"
      [(value)]="selectedChannels"
      (selectionChange)="onSelectionChanged($event)"
    />
  `,
})
export class ChannelSelectorComponent {
  readonly channels: readonly CoCheckboxOption<'email' | 'sms' | 'webhook'>[] = [
    { value: 'email', label: 'Correo', description: 'Resumen y alertas instantáneas', icon: 'inbox' },
    { value: 'sms', label: 'SMS', description: 'Avisos de caída crítica', icon: 'warning' },
    { value: 'webhook', label: 'Webhook', description: 'Payloads JSON firmados', icon: 'open_in_new' },
  ];

  readonly selectedChannels = signal<readonly ('email' | 'sms' | 'webhook')[]>(['email']);
  readonly lastChanged = signal<string>('');

  onSelectionChanged(_next: readonly ('email' | 'sms' | 'webhook')[]): void {
    this.lastChanged.set(Temporal.Now.instant().toString());
  }
}
```

### 2. Los 5 modos de enlace en una sola plantilla

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoCheckboxGroup, type CoCheckboxOption } from '@co-company/angular/forms';

const PERM_OPTIONS: readonly CoCheckboxOption<string>[] = [
  { value: 'read', label: 'Lectura', description: 'Inspeccionar recursos' },
  { value: 'write', label: 'Escritura', description: 'Crear y editar registros' },
  { value: 'admin', label: 'Admin', description: 'Gestionar políticas', disabled: true },
];

@Component({
  selector: 'app-cbg-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoCheckboxGroup],
  template: `
    <!-- 1. [control] directo -->
    <co-checkbox-group label="Alcances ([control])" [options]="opts" [control]="scopesControl" />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="roleForm">
      <co-checkbox-group label="Permisos (formControlName)" [options]="opts" formControlName="perms" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-checkbox-group label="Capacidades ([(ngModel)])" [options]="opts" name="caps" [(ngModel)]="caps" />

    <!-- 4. Independiente [(value)] -->
    <co-checkbox-group label="Independiente ([(value)])" [options]="opts" [(value)]="selected" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-checkbox-group label="Signal Forms ([formField])" [options]="opts" [formField]="sf.perms" />
  `,
})
export class CbgModesComponent {
  readonly opts = PERM_OPTIONS;

  readonly scopesControl = new FormControl<readonly string[]>(['read'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly roleForm = new FormGroup({
    perms: new FormControl<readonly string[]>(['read', 'write'], { nonNullable: true }),
  });

  caps: readonly string[] = ['read'];
  readonly selected = signal<readonly string[]>(['read']);

  readonly sfModel = signal({ perms: ['write'] as readonly string[] });
  readonly sf = form(this.sfModel);
}
```

### 3. Límite `maxSelected` y tematización `[color]`

```html
<co-checkbox-group
  label="Elige hasta 2 regiones principales"
  variant="cards"
  orientation="horizontal"
  color="#0F766E"
  [options]="regionOptions"
  [maxSelected]="2"
  [showSelectAll]="true"
  [required]="true"
  [errorMessages]="{ required: 'Selecciona al menos una región.' }"
  [(value)]="regions"
/>
```

### 4. Notas sobre SSR, accesibilidad y zoneless

- Emplea `<fieldset>`, `<legend>`, `role="group"`, `role="checkbox"` y `aria-checked="true" | "false" | "mixed"` en el botón indeterminado "Select all".
- Respeta `@media (prefers-reduced-motion: reduce)` desactivando transiciones.
- Compatible con SSR y Angular zoneless gracias a `ChangeDetectionStrategy.OnPush` y las señales de `CoFormControlBase`.
