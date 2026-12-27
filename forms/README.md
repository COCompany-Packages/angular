# `@co-company/angular/forms`

Suite unificada de 12 controles de formulario standalone sobre **Angular Material (M3)**, **TC39 Temporal API** (cero `Date` heredado), **ControlValueAccessor**, **Signal Forms (`[formField]`)** y personalización por propiedad `[color]` (con propagación automática a overlays `MatSelect`, `MatAutocomplete`, `MatDatepicker` y `MatTimepicker`).

### 5 modos de enlace soportados en todos los controles

| Modo | Ejemplo | Notas |
| --- | --- | --- |
| 1. `[control]` | `<co-input label="Nombre" [control]="ctrl" />` | `FormControl` directo |
| 2. `formControlName` / `[formControl]` | `<co-select label="Rol" formControlName="role" [options]="opts" />` | Reactive Forms vía `ControlValueAccessor` |
| 3. `[(ngModel)]` | `<co-slider label="Nivel" [(ngModel)]="level" />` | Template-driven Forms |
| 4. Sin formulario | `<co-input [(value)]="val" />` / `<co-toggle [(checked)]="on" />` | `valueChange` / `checkedChange` solo en interacción del usuario |
| 5. Signal Forms (`[formField]`) | `<co-input label="Correo" [formField]="myForm.email" />` | Implementa `FormValueControl<T>` / `FormCheckboxControl` |

- **Regla de conflictos (dev):** combinar dos modos incompatibles en el mismo elemento (p. ej. `[control]` + `formControlName` o `[control]` + `[formField]`) lanza un `Error` descriptivo (`CoFormControl conflict`).
- **Emisión limpia:** `valueChange` / `checkedChange` se emiten únicamente por acciones del usuario (nunca por `setValue()`, `reset()` ni `writeValue()`) y sin duplicados.
- **Color por propiedad (`[color]`):** acepta `hex`, `rgb`, `hsl` y `oklch`; aísla el componente (y su overlay) del acento global conservando siempre los colores de error.

### Tabla de estado de los 12 componentes

| Componente | Selector | `[control]` | `formControlName` / `[formControl]` | `[(ngModel)]` | Standalone | `[formField]` | `[color]` + Overlays |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| `CoInput` | `co-input` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |
| `CoSelect<T>` | `co-select` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ (+ `MatSelect` overlay) |
| `CoAutocomplete<T>` | `co-autocomplete` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ (+ `MatAutocomplete` overlay) |
| `CoTextarea` | `co-textarea` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |
| `CoInputChips` | `co-input-chips` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |
| `CoColorPicker` | `co-color-picker` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ (+ popover) |
| `CoDatePicker` | `co-date-picker` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ (+ Date/Range/Time overlays) |
| `CoSlider` | `co-slider` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |
| `CoRadioGroup<T>` | `co-radio-group` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |
| `CoToggle` | `co-toggle` | ✅ | ✅ | ✅ | `[(checked)]` | ✅ | ✅ |
| `CoCheckbox` | `co-checkbox` | ✅ | ✅ | ✅ | `[(checked)]` | ✅ | ✅ |
| `CoCheckboxGroup<T>` | `co-checkbox-group` | ✅ | ✅ | ✅ | `[(value)]` | ✅ | ✅ |

```ts
import {
  CoInput,
  CoSelect,
  CoToggle,
  CoCheckbox,
  CoCheckboxGroup,
  CoInputChips,
  CoDatePicker,
  CoTextarea,
  CoRadioGroup,
  CoAutocomplete,
  CoColorPicker,
  CoSlider,
  CoProgressBar,
  CoFormControlBase,
  CoBooleanControlBase,
  TemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  provideTemporalDateAdapter,
  DEFAULT_FORM_ERROR_MESSAGES,
  createControlErrorSignal,
} from '@co-company/angular/forms';
```

---

## Utilidades de errores de validación

### `DEFAULT_FORM_ERROR_MESSAGES` y `createControlErrorSignal()`

- **`DEFAULT_FORM_ERROR_MESSAGES`:** Diccionario predeterminado de mensajes para `required`, `email`, `minlength`, `maxlength`, `min`, `max` y `pattern`.
- **`createControlErrorSignal(controlSignal, customMessagesSignal)`:** Crea una `Signal<string>` reactiva que combina `DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` (global vía DI) → `errorMessages` (por instancia) y se actualiza ante cualquier `statusChanges` o `valueChanges`.

---

## 1. `CoInput` (`co-input`)

Campo de entrada basado en `MatFormField` (`appearance="outline"`), con botón mostrar/ocultar contraseña automático para `type="password"`, desactivación automática de corrector ortográfico en `email`/`url`/`password` y registro dinámico de validadores `min`/`max`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta `<mat-label>` del campo. |
| `control` *(requerido)* | `FormControl` | — | Control reactivo de Angular Forms. |
| `fieldName` | `string` | `''` | Atributo HTML `name` del `<input>` (útil para autocompletado del navegador). |
| `placeHolder` | `string` | `''` | Texto placeholder del campo. |
| `type` | `HTMLInputTypeAttributeText` (`'text' \| 'email' \| 'password' \| 'number' \| 'tel' \| 'url'`) | `'text'` | Tipo HTML del input. En `'password'` habilita el botón de visibilidad. |
| `autocomplete` | `string` | `'off'` | Atributo HTML `autocomplete`. |
| `enterkeyhint` | `string` | `''` | Atributo `enterkeyhint` para teclados móviles. |
| `required` / `readonly` | `boolean` | `false` | Marca requerido o solo lectura. |
| `hint` | `string` | `''` | Texto de ayuda `<mat-hint>`. |
| `submitOnEnter` | `boolean` | `true` | Si es `false`, llama a `preventDefault()` al pulsar `Enter`. |
| `min` / `max` | `number \| null` | `null` | Límites numéricos HTML y validadores `Validators.min`/`max` aplicados al `control`. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de error específicos de esta instancia. |
| `valueChange` *(output)* | `unknown` | — | Emite el valor actualizado en cada evento `input`. |

---

## 2. `CoSelect` (`co-select`)

Selector desplegable simple o múltiple con comparación tolerante de tipos (`String(a) === String(b)`) y control interno de respaldo si no se pasa `[control]`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta del selector. |
| `options` *(requerido)* | `readonly SelectOptionsData[]` | — | Opciones `{ value: string \| number; label: string }`. |
| `control` | `FormControl \| null` | `null` | Control reactivo opcional (si se omite, crea uno interno). |
| `required` | `boolean` | `false` | Marca como obligatorio. |
| `isMultiple` | `boolean` | `false` | Habilita selección múltiple. |
| `hint` | `string` | `''` | Texto de ayuda inferior. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de error personalizados. |
| `selectionChange` *(output)* | `MatSelectChange` | — | Se emite cuando cambia la selección. |

---

## 3. `CoToggle` (`co-toggle`)

Interruptor deslizante `MatSlideToggle` con control de respaldo opcional.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta visible del interruptor. |
| `control` | `FormControl<boolean \| null> \| null` | `null` | Control booleano opcional. |
| `labelPosition` | `'before' \| 'after'` | `'after'` | Ubicación de la etiqueta respecto al interruptor. |
| `toggleChange` *(output)* | `MatSlideToggleChange` | — | Se emite al cambiar el estado del interruptor. |

---

## 4. `CoCheckbox` (`co-checkbox`)

Casilla de verificación `MatCheckbox` con despliegue reactivo de errores al marcarse como `touched`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Texto de la casilla. |
| `control` *(requerido)* | `FormControl<boolean \| null>` | — | Control booleano obligatorio. |
| `required` | `boolean` | `false` | Marca requerido. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de error personalizados. |
| `checkedChange` *(output)* | `boolean` | — | Emite el nuevo valor booleano al cambiar. |

---

## 5. `CoInputChips` (`co-input-chips`)

Campo de etiquetas múltiples (`MatChipGrid`) sobre `FormControl<string[] | null>` con control de duplicados y límite máximo de elementos.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta del campo. |
| `control` *(requerido)* | `FormControl<string[] \| null>` | — | Control de arreglo de cadenas. |
| `placeHolder` / `hint` | `string` | `''` | Placeholder y texto de ayuda. |
| `required` / `readonly` | `boolean` | `false` | Estado obligatorio o solo lectura (oculta botones de borrado). |
| `allowDuplicates` | `boolean` | `false` | Permite o bloquea agregar chips repetidos. |
| `maxItems` | `number \| null` | `null` | Límite máximo de chips permitidos. |
| `separatorKeys` | `readonly number[]` | `[ENTER, COMMA]` | Códigos de tecla CDK que confirman un nuevo chip. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de validación personalizados. |
| `valueChange` *(output)* | `string[]` | — | Emite el arreglo actualizado al añadir o eliminar un chip. |

---

## 6. `CoDatePicker` (`co-date-picker`)

Selector unificado de fecha única, rango de fechas y hora respaldado 100 % por `TemporalDateAdapter` (`Temporal.PlainDateTime`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta del campo. |
| `control` *(requerido)* | `FormControl` | — | Control reactivo: recibe `Temporal.PlainDateTime \| null` en `'date:single'`/`'time'`, o `TemporalRangeValue` (`{ start, end }`) en `'date:range'`. |
| `type` | `PickerTypes` (`'date:single' \| 'date:range' \| 'time'`) | `'date:single'` | Modo de selector. |
| `namesRange` | `DateRangeText` | `{ start: 'Start', end: 'End' }` | Placeholders de inicio y fin para `'date:range'`. |
| `interval` | `string` | `'15m'` | Intervalo de opciones de `MatTimepicker` en modo `'time'`. |
| `icon` | `MaterialIcon` | `'calendar_today'` | Icono del botón de calendario. |
| `disablePast` / `disableFuture` | `boolean` | `false` | Restringe fechas anteriores o posteriores a `Temporal.Now.plainDateTimeISO()`. |
| `required` | `boolean` | `false` | Marca el campo como obligatorio. |
| `hint` | `string` | `''` | Texto de ayuda inferior. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de validación personalizados. |

---

## 7. `CoTextarea` (`co-textarea`)

Área de texto multilínea con autoajuste CDK (`cdkTextareaAutosize`) y contador de caracteres opcional.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta del campo. |
| `control` *(requerido)* | `FormControl<string \| null>` | — | Control reactivo de texto. |
| `placeHolder` / `hint` | `string` | `''` | Placeholder y texto de ayuda. |
| `rows` / `maxRows` | `number` | `3` / `8` | Filas mínimas y máximas para autoajuste. |
| `autoResize` | `boolean` | `true` | Activa `cdkTextareaAutosize`. |
| `maxLength` | `number \| null` | `null` | Limita caracteres y muestra el contador `actual / maxLength`. |
| `required` / `readonly` | `boolean` | `false` | Estado obligatorio o solo lectura. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de validación personalizados. |
| `valueChange` *(output)* | `string \| null` | — | Emite el texto en cada evento `input`. |

---

## 8. `CoRadioGroup<T>` (`co-radio-group`)

Grupo de selección única accesible con dos presentaciones: radios clásicos de Material (`standard`) o tarjetas clicables (`cards`) con icono y descripción.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Leyenda `<legend>` del `<fieldset>` y `aria-label`. |
| `options` *(requerido)* | `readonly CoRadioOption<T>[]` | — | Opciones `{ value, label, description?, icon?, disabled? }`. |
| `control` *(requerido)* | `FormControl<T \| null>` | — | Control reactivo de la opción elegida. |
| `variant` | `CoRadioVariant` (`'standard' \| 'cards'`) | `'standard'` | Presentación visual del grupo. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Disposición en columna o fila/rejilla. |
| `required` | `boolean` | `false` | Muestra asterisco en la leyenda. |
| `hint` | `string` | `''` | Texto auxiliar inferior. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de validación personalizados. |
| `valueChange` *(output)* | `T` | — | Emite el valor seleccionado al pulsar una opción. |

---

## 9. `CoAutocomplete<T>` (`co-autocomplete`)

Autocompletado accesible compatible con filtrado local, búsqueda remota asíncrona (`searchChange` + `loading`), texto libre opcional, `[control]`, `[(value)]` y `ControlValueAccessor` (`formControlName`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Etiqueta `<mat-label>` del campo. |
| `options` | `readonly CoAutocompleteOption<T>[]` | `[]` | Opciones `{ value, label, description?, icon?, disabled? }`. |
| `value` *(model)* | `T \| null` | `null` | Valor seleccionado con enlace bidireccional `[(value)]`. |
| `control` | `FormControl<T \| null> \| null` | `null` | Control reactivo opcional sincronizado bidireccionalmente. |
| `placeHolder` / `hint` | `string` | `''` | Placeholder y texto de ayuda. |
| `prefixIcon` | `MaterialIcon \| null` | `'search'` | Icono prefijo dentro del campo (pasa `null` para ocultarlo). |
| `required` / `disabled` / `loading` | `boolean` | `false` | Estados de validación, bloqueo o spinner de carga remota. |
| `clearable` | `boolean` | `true` | Muestra botón `close` para vaciar la selección. |
| `allowFreeText` | `boolean` | `false` | Si es `true`, conserva texto escrito que no coincida con una opción; en `false`, revierte o limpia al perder foco. |
| `noResultsLabel` / `clearAriaLabel` | `string` | `'No matching options'` / `'Clear selection'` | Etiquetas localizables. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes de validación personalizados. |
| `filterFn` | `((option: CoAutocompleteOption<T>, query: string) => boolean) \| null` | `null` | Predicado personalizado de filtrado local. |
| `searchChange` *(output)* | `string` | — | Emite el texto de búsqueda al enfocar, escribir o limpiar (útil para consultas HTTP). |
| `optionSelect` *(output)* | `CoAutocompleteOption<T> \| null` | — | Emite la opción completa seleccionada o `null` al limpiar. |
| `clear()` *(método)* | `() => void` | — | Limpia el texto y restablece el valor a `null`. |

---

## 10 y 11. `CoColorPicker` y `CoProgressBar` (reexportados)

Reexportados directamente desde `@co-company/angular/components/ui` para facilitar el armado de formularios desde un único punto de entrada.

- **`CoColorPicker` (`co-color-picker`):** Soporta `variant="field"`, `[(value)]`, `[control]` y `formControlName` (`ControlValueAccessor`) con paleta HSV, HEX y presets. Ver tabla detallada en `components/ui/README.md`.
- **`CoProgressBar` (`co-progress-bar`):** Útil para indicar completitud de formularios por pasos o cargas de archivos. Ver tabla detallada en `components/ui/README.md`.

---

## 12. `TemporalDateAdapter`, `TEMPORAL_DATE_FORMATS` y `provideTemporalDateAdapter()`

Adaptador completo de Angular Material `DateAdapter<Temporal.PlainDateTime>` construido 100 % sobre **TC39 Temporal API** (compatible con `MatDatepicker`, `MatDateRangePicker` y `MatTimepicker` sin crear nunca una instancia de `Date`).

| Símbolo | Tipo / Firma | Qué hace |
| --- | --- | --- |
| `TemporalDateAdapter` | `class extends DateAdapter<Temporal.PlainDateTime>` | Parsea cadenas ISO (`YYYY-MM-DD`, `YYYY-MM-DDTHH:mm`), `MM/DD/YYYY`, horas 12h/24h (`parseTime`), `Temporal.PlainDate`, `Temporal.ZonedDateTime` y `Temporal.Instant`; formatea con `Intl.DateTimeFormat` usando `MAT_DATE_LOCALE`. |
| `TEMPORAL_DATE_FORMATS` | `MatDateFormats` | Formatos predeterminados de parseo y visualización para fechas y horas. |
| `provideTemporalDateAdapter(formats?)` | `(formats?: MatDateFormats) => Provider[]` | Registra `DateAdapter` (`TemporalDateAdapter`) y `MAT_DATE_FORMATS` a nivel de aplicación o componente. |

---

## Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-form-bg` / `--co-form-border` | Color CSS | `var(--co-surface-layer-1)` / `var(--co-border-subtle)` | Superficie y borde de tarjetas de `CoRadioGroup`, `CoCheckboxGroup` y `CoColorPicker` en modo `field`. |
| `--co-form-text` / `--co-form-muted` | Color CSS | `var(--co-text-primary)` / `var(--co-text-secondary)` | Colores de etiquetas, leyendas, descripciones e iconos prefijo. |
| `--co-form-accent` | Color CSS | `var(--co-accent)` | Color activo de selección y spinners. |
| `--co-form-radius` / `--co-form-font` | Longitud / Fuente CSS | `var(--co-radius-md)` / `var(--co-font-sans)` | Radio de borde y tipografía de los controles de formulario. |

---

## `CoCheckboxGroup<T>` (`co-checkbox-group`)

Grupo de casillas de verificación accesible con animación fluida de check e indeterminado, soporte para variante `standard` y `cards`, casilla maestra opcional (`showSelectAll`), límite `maxSelected`, `[control]`, `[(value)]` y `ControlValueAccessor` (`formControlName`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Leyenda (`<legend>`) del grupo. |
| `options` *(requerido)* | `readonly CoCheckboxOption<T>[]` | — | Opciones (`{ value, label, description?, icon?, disabled? }`). |
| `control` | `FormControl<readonly T[] \| null> \| null` | `null` | `FormControl` reactivo opcional sincronizado bidireccionalmente. |
| `value` *(model)* | `readonly T[]` | `[]` | Valores seleccionados (`[(value)]`). |
| `variant` | `CoCheckboxGroupVariant` (`'standard' \| 'cards'`) | `'standard'` | Casillas animadas clásicas o tarjetas seleccionables con icono y descripción. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Disposición vertical o en cuadrícula/fila horizontal. |
| `showSelectAll` / `selectAllLabel` | `boolean` / `string` | `false` / `'Select all'` | Muestra control maestro con estado `mixed` (indeterminado). |
| `maxSelected` | `number \| null` | `null` | Máximo de opciones seleccionables simultáneamente. |
| `required` / `disabled` / `hint` / `errorMessages` | — | — | Validación reactiva, ayuda y estado deshabilitado. |
| `selectionChange` *(output)* | `readonly T[]` | — | Se emite cada vez que cambia la selección. |

---

## Ejemplo práctico completo

```ts
import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  CoAutocomplete,
  CoCheckbox,
  CoColorPicker,
  CoDatePicker,
  CoInput,
  CoInputChips,
  CoProgressBar,
  CoRadioGroup,
  CoSelect,
  CoTextarea,
  CoToggle,
  provideTemporalDateAdapter,
  type CoAutocompleteOption,
  type CoRadioOption,
} from '@co-company/angular/forms';
import type { SelectOptionsData, TemporalRangeValue } from '@co-company/angular';

@Component({
  selector: 'app-project-form',
  standalone: true,
  providers: [provideTemporalDateAdapter()],
  imports: [
    ReactiveFormsModule,
    CoProgressBar,
    CoInput,
    CoSelect,
    CoAutocomplete,
    CoDatePicker,
    CoInputChips,
    CoTextarea,
    CoRadioGroup,
    CoColorPicker,
    CoToggle,
    CoCheckbox,
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" style="display: grid; gap: 1rem; max-width: 640px;">
      <co-progress-bar label="Completitud" [value]="completion()" [showValue]="true" />

      <co-input
        name="Nombre del proyecto"
        placeHolder="Ej. Plataforma de analítica"
        [control]="form.controls.name"
        [required]="true"
      />

      <co-select
        name="Departamento"
        [options]="departments"
        [control]="form.controls.department"
        [required]="true"
      />

      <co-autocomplete
        name="Responsable"
        placeHolder="Busca por nombre o equipo…"
        [options]="owners"
        [control]="form.controls.ownerId"
      />

      <!-- Rango nativo con TC39 Temporal.PlainDateTime -->
      <co-date-picker
        name="Ventana de ejecución"
        type="date:range"
        [namesRange]="{ start: 'Inicio', end: 'Fin' }"
        [disablePast]="true"
        [control]="form.controls.window"
      />

      <co-input-chips
        name="Etiquetas"
        placeHolder="Añade etiquetas con Enter o coma"
        [maxItems]="5"
        [control]="form.controls.tags"
      />

      <co-textarea
        name="Resumen"
        [rows]="3"
        [maxLength]="240"
        [control]="form.controls.summary"
      />

      <co-radio-group
        name="Visibilidad"
        variant="cards"
        orientation="horizontal"
        [options]="visibilityOptions"
        [control]="form.controls.visibility"
      />

      <co-color-picker
        name="Color de marca"
        variant="field"
        hint="Usado en reportes e insignias"
        [control]="form.controls.brandColor"
      />

      <co-toggle name="Notificar cambios por correo" [control]="form.controls.notify" />
      <co-checkbox name="Acepto las políticas internas" [control]="form.controls.accepted" [required]="true" />

      <button type="submit" [disabled]="form.invalid">Guardar proyecto</button>
    </form>
  `,
})
export class ProjectFormComponent {
  readonly completion = signal(65);

  readonly departments: readonly SelectOptionsData[] = [
    { value: 'eng', label: 'Ingeniería' },
    { value: 'ops', label: 'Operaciones' },
    { value: 'fin', label: 'Finanzas' },
  ];

  readonly owners: readonly CoAutocompleteOption<string>[] = [
    { value: 'u1', label: 'Valeria Soto', description: 'Arquitectura', icon: 'person' },
    { value: 'u2', label: 'Diego Paredes', description: 'Plataforma', icon: 'person' },
  ];

  readonly visibilityOptions: readonly CoRadioOption<'private' | 'org'>[] = [
    { value: 'private', label: 'Privado', description: 'Solo miembros invitados', icon: 'lock' },
    { value: 'org', label: 'Organización', description: 'Visible para toda la empresa', icon: 'public' },
  ];

  readonly form = new FormGroup({
    name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    department: new FormControl<string | null>('eng', Validators.required),
    ownerId: new FormControl<string | null>('u1'),
    window: new FormControl<TemporalRangeValue | null>({
      start: Temporal.Now.plainDateTimeISO(),
      end: Temporal.Now.plainDateTimeISO().add({ days: 14 }),
    }),
    tags: new FormControl<string[] | null>(['angular', 'temporal']),
    summary: new FormControl<string | null>(''),
    visibility: new FormControl<'private' | 'org' | null>('org'),
    brandColor: new FormControl<string | null>('#1652CC'),
    notify: new FormControl<boolean | null>(true),
    accepted: new FormControl<boolean | null>(false, Validators.requiredTrue),
  });

  submit(): void {
    console.info('Proyecto guardado:', this.form.getRawValue());
  }
}
```
