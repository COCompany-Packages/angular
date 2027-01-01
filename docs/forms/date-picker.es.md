> **Idioma:** [English](./date-picker.md) | **Español** · [README del paquete](../../README.es.md)

# `CoDatePicker` (`co-date-picker`)

```ts
import {
  CoDatePicker,
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  TemporalDateAdapter,
} from '@co-company/angular/forms';
import type {
  DateRangeText,
  PickerTypes,
  TemporalRangeValue,
} from '@co-company/angular';
```

## Descripción general

`CoDatePicker` es un selector unificado, *standalone*, con estrategia `OnPush` y **nativo de TC39 `Temporal`**, con tres modos: fecha única (`'date:single'`), rango de fechas (`'date:range'`) y hora (`'time'`). Extiende `CoFormControlBase<Temporal.PlainDateTime | TemporalRangeValue | null>`, provee `TemporalDateAdapter` a nivel de componente sin usar el `Date` heredado de JavaScript, soporta los 5 modos de enlace de formularios de Angular 22+ y propaga `[color]` a los paneles flotantes CDK del calendario y del selector de hora.

### Cuándo usarlo

- Selección de una fecha única `Temporal.PlainDateTime` (`type="date:single"`).
- Selección de un intervalo inicio/fin `TemporalRangeValue` (`type="date:range"`).
- Selección de franjas horarias como `Temporal.PlainDateTime` (`type="time"`) con paso configurable (`interval`).
- Formularios que exijan interoperabilidad estricta con TC39 `Temporal` en Reactive Forms, Template-driven Forms, señales independientes o Signal Forms.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-date-picker` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<Temporal.PlainDateTime \| TemporalRangeValue \| null>` (implementa `ControlValueAccessor`, `FormValueControl<Temporal.PlainDateTime \| TemporalRangeValue \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Proveedores | `[provideTemporalDateAdapter()]` (ámbito de componente) |
| Dependencias de plantilla | `ReactiveFormsModule`, `MatFormFieldModule`, `MatInputModule`, `MatDatepickerModule`, `MatTimepickerModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Definición / Resumen |
| --- | --- | --- | --- |
| `CoDatePicker` | `class` | `@co-company/angular/forms` | Componente unificado de fecha, rango de fechas y hora. |
| `TemporalDateAdapter` | `class` | `@co-company/angular/forms` | `DateAdapter<Temporal.PlainDateTime>` `@Injectable()` respaldado 100% por TC39 `Temporal`. |
| `TEMPORAL_DATE_FORMATS` | `const` | `@co-company/angular/forms` | Configuración `MatDateFormats` por defecto con `Intl.DateTimeFormatOptions`. |
| `provideTemporalDateAdapter` | `function` | `@co-company/angular/forms` | Devuelve `Provider[]` registrando `DateAdapter` con `TemporalDateAdapter` y `MAT_DATE_FORMATS` con `formats` (por defecto `TEMPORAL_DATE_FORMATS`). |
| `PickerTypes` | `type` | `@co-company/angular` | `'date:single' \| 'date:range' \| 'time'` |
| `TemporalRangeValue` | `interface` | `@co-company/angular` | `{ readonly start: Temporal.PlainDateTime \| null; readonly end: Temporal.PlainDateTime \| null; }` |
| `DateRangeText` | `interface` | `@co-company/angular` | `{ readonly start: string; readonly end: string; }` |

### Inputs propios del componente

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `type` | `input()` | `PickerTypes` | `'date:single'` | Modo activo: `'date:single'`, `'date:range'` o `'time'`. |
| `namesRange` | `input()` | `DateRangeText` | `{ start: 'Start', end: 'End' }` | Marcadores de posición para `start` y `end` cuando `type === 'date:range'`. |
| `interval` | `input()` | `string` | `'15m'` | Intervalo de pasos pasado a `<mat-timepicker [interval]="interval()">` en modo `'time'`. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda mostrado en `<mat-hint>`. |
| `icon` | `input()` | `MaterialIcon` | `'calendar_today'` | Icono de apertura renderizado con `CoIcon` en `'date:single'` y `'date:range'`. En modo `'time'` se usa el icono por defecto de `mat-timepicker-toggle`. |
| `disablePast` | `input()` | `boolean` | `false` | Establece `[min]` a `Temporal.Now.plainDateTimeISO()` en `'date:single'` y `'date:range'`. |
| `disableFuture` | `input()` | `boolean` | `false` | Establece `[max]` a `Temporal.Now.plainDateTimeISO()` en `'date:single'` y `'date:range'`. |

> **Notas de comportamiento por modo:**
> - **Controles internos:** Usa `singleControl` (`FormControl<Temporal.PlainDateTime | null>`) para `'date:single'` y `'time'`, y `rangeGroup` (`FormGroup<{ start, end }>`) para `'date:range'`.
> - **Sincronización externa (`onExternalValueSync`):** En `'date:range'` aplica `patchValue({ start, end })` si el valor tiene la propiedad `'start'`; en caso contrario limpia ambos a `null`. En `'date:single'` y `'time'` acepta instancias de `Temporal.PlainDateTime` y normaliza cualquier otro valor a `null`.
> - **`disablePast` / `disableFuture`:** Se enlazan como `[min]` / `[max]` únicamente en `'date:single'` y `'date:range'` (no en `'time'`).
> - **Visualización de errores:** `'date:single'` y `'time'` enlazan `[errorStateMatcher]`; `'date:range'` sincroniza `showError()` mediante un `effect()` que ejecuta `rangeGroup.markAllAsTouched()` y asigna `{ invalid: true }` (limpiándolo cuando `showError()` pasa a `false`).
> - **Propagación de `[color]` a overlays:** Los selectores de fecha y rango aplican `[panelClass]="overlayPanelClass"` y llaman a `syncOverlayColor(true)` en `(opened)`. El selector de hora llama a `syncTimepickerOverlayColor()` en `(opened)`, aplicando `applyColorVarsToElement()` sobre `.mat-timepicker-panel` (protegido con `isBrowser` para SSR).

### Inputs, modelo y outputs heredados (`CoFormControlBase<Temporal.PlainDateTime | TemporalRangeValue | null>` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<T> \| FormControl<T \| null> \| null` | `null` | Enlace directo de Reactive Forms (`T = Temporal.PlainDateTime \| TemporalRangeValue \| null`). |
| `value` | `model()` | `Temporal.PlainDateTime \| TemporalRangeValue \| null` | `null` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormValueControl`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita `singleControl`, `rangeGroup` y los botones de apertura. |
| `readonly` | `input()` | `boolean` | `false` | Establece `[readonly]` en los inputs y bloquea `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marca el control como obligatorio (combinado con `Validators.required` y Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido aplicado al host y propagado a los paneles CDK del calendario/selector de hora. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco. |

### Señales públicas y métodos (heredados de `CoFormControlBase`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<Temporal.PlainDateTime \| TemporalRangeValue \| null>` | Valor Temporal canónico sincronizado en los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado deshabilitado efectivo. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado de solo lectura efectivo. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado obligatorio efectivo. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado tocado efectivo. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `valueChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: Temporal.PlainDateTime \| TemporalRangeValue \| null) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### `TEMPORAL_DATE_FORMATS`

```ts
export const TEMPORAL_DATE_FORMATS: MatDateFormats = {
  parse: {
    dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },
    timeInput: { hour: '2-digit', minute: '2-digit' },
  },
  display: {
    dateInput: { year: 'numeric', month: 'short', day: '2-digit' },
    monthLabel: { month: 'short' },
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
    timeInput: { hour: '2-digit', minute: '2-digit' },
    timeOptionLabel: { hour: '2-digit', minute: '2-digit' },
  },
};
```

### API de `TemporalDateAdapter`

Inyecta `MAT_DATE_LOCALE` (opcional; por defecto `'en-US'`). Utiliza una instancia centinela marcada con el símbolo `INVALID_TEMPORAL` en `invalid()` para que `isValid()` devuelva `false` sin construir un `Date` heredado.

| Método | Firma | Notas / Errores lanzados |
| --- | --- | --- |
| `getYear` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.year`. |
| `getMonth` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.month - 1` (índice base 0 para Material). |
| `getDate` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.day`. |
| `getDayOfWeek` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.dayOfWeek % 7` (`0` = domingo .. `6` = sábado). |
| `getMonthNames` | `(style: 'long' \| 'short' \| 'narrow'): string[]` | Formatea con `Intl.DateTimeFormat` y `Temporal.PlainDate`. |
| `getDateNames` | `(): string[]` | Devuelve `['1', ..., '31']`. |
| `getDayOfWeekNames` | `(style: 'long' \| 'short' \| 'narrow'): string[]` | Formatea los 7 días empezando en domingo (`2026-01-04`). |
| `getYearName` | `(value: Temporal.PlainDateTime): string` | Devuelve `String(value.year)`. |
| `getFirstDayOfWeek` | `(): number` | Devuelve `0` (domingo). |
| `getNumDaysInMonth` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.daysInMonth`. |
| `clone` | `(value: Temporal.PlainDateTime): Temporal.PlainDateTime` | Devuelve `Temporal.PlainDateTime.from(value)`. |
| `createDate` | `(year: number, month: number, day: number): Temporal.PlainDateTime` | **Lanza `RangeError`** si `month < 0 \|\| month > 11` (`Invalid month index "<month>". Month index must be between 0 and 11.`) o `day < 1` (`Invalid day "<day>". Day must be greater than 0.`). |
| `today` | `(): Temporal.PlainDateTime` | `Temporal.Now.plainDateTimeISO()` truncado a `00:00:00.000000000`. |
| `parse` | `(value: unknown): Temporal.PlainDateTime \| null` | Acepta `PlainDateTime`, `PlainDate`, `ZonedDateTime`, `Instant`, cadenas ISO (`YYYY-MM-DD` o `PlainDateTime`) y `MM/DD/YYYY`; devuelve `invalid()` si no es válido. |
| `parseTime` | `(userValue: unknown): Temporal.PlainDateTime \| null` | Acepta `PlainDateTime`, `PlainTime`, cadenas de 12h (`h:mm[:ss] AM/PM`) y 24h (`HH:mm[:ss]`); devuelve `invalid()` si no es válido. |
| `format` | `(value: Temporal.PlainDateTime, displayFormat: Intl.DateTimeFormatOptions): string` | **Lanza `Error`** (`TemporalDateAdapter: cannot format an invalid Temporal.PlainDateTime.`) si `!isValid(value)`. |
| `addCalendarYears` | `(value: Temporal.PlainDateTime, years: number): Temporal.PlainDateTime` | `value.add({ years })`. |
| `addCalendarMonths` | `(value: Temporal.PlainDateTime, months: number): Temporal.PlainDateTime` | `value.add({ months })`. |
| `addCalendarDays` | `(value: Temporal.PlainDateTime, days: number): Temporal.PlainDateTime` | `value.add({ days })`. |
| `addSeconds` | `(value: Temporal.PlainDateTime, amount: number): Temporal.PlainDateTime` | `value.add({ seconds: amount })`. |
| `setTime` | `(target: Temporal.PlainDateTime, hours: number, minutes: number, seconds: number): Temporal.PlainDateTime` | Asigna `hour`, `minute`, `second` y pone a cero los sub-segundos. |
| `getHours` / `getMinutes` / `getSeconds` | `(value: Temporal.PlainDateTime): number` | Devuelve `value.hour` / `value.minute` / `value.second`. |
| `toIso8601` | `(value: Temporal.PlainDateTime): string` | Devuelve `value.toString()`. |
| `deserialize` | `(value: unknown): Temporal.PlainDateTime \| null` | Convierte cadenas ISO `Instant` a `PlainDateTime` local, con respaldo en `parse()`. |
| `isDateInstance` | `(obj: unknown): obj is Temporal.PlainDateTime` | Devuelve `obj instanceof Temporal.PlainDateTime`. |
| `isValid` | `(value: Temporal.PlainDateTime): boolean` | `true` para instancias `Temporal.PlainDateTime` que no sean el centinela. |
| `invalid` | `(): Temporal.PlainDateTime` | Devuelve la instancia centinela inválida. |

### Modos de enlace de formularios soportados (los 5)

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-date-picker [control]="publishDateControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-date-picker formControlName="publishDate" />` o `<co-date-picker [formControl]="publishDateControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-date-picker [(ngModel)]="publishDate" name="publishDate" />` |
| 4 | Independiente `[(value)]` | `<co-date-picker [(value)]="publishDate" />` (o `[value]` + `(valueChange)`) |
| 5 | Signal Forms (`[formField]`) | `<co-date-picker [formField]="eventForm.when" />` |

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento lanza:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de inyección y funciones proveedoras

- `provideTemporalDateAdapter(formats: MatDateFormats = TEMPORAL_DATE_FORMATS): Provider[]` — provisto automáticamente por `CoDatePicker`; también exportado para configuración global o en pruebas (`TestBed.configureTestingModule({ providers: [provideTemporalDateAdapter()] })`).
- `CO_FORM_ERROR_MESSAGES` — token opcional inyectado por `CoFormControlBase` para sobrescribir mensajes globalmente (mediante `provideCoAngular({ formErrorMessages })`).

### Propiedades personalizadas CSS

| Token | Valor de respaldo / origen | Propósito |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Color de acento (sobrescrito por `[color]`). |
| `--co-text-secondary` | `#4a4a46` | Token secundario en la hoja de estilos del campo. |
| `--co-status-error` | `#c91d26` | Color semántico de error (excluido de `[color]`). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Token de error al pasar el cursor en Material 3. |
| `--mat-datepicker-calendar-date-selected-state-background-color` | aplicado por `[color]` | Fondo del día seleccionado en el calendario flotante. |
| `--mat-datepicker-calendar-date-selected-state-text-color` | aplicado por `[color]` | Color de texto contrastante para el día seleccionado. |
| `--mat-datepicker-calendar-date-in-range-state-background-color` | aplicado por `[color]` | Relleno de días dentro del rango en `date:range`. |
| `--mat-datepicker-calendar-date-today-outline-color` | aplicado por `[color]` | Borde indicador del día actual. |
| `--mat-form-field-outlined-focus-outline-color` / `--mat-form-field-outlined-focus-label-text-color` / `--mat-form-field-outlined-caret-color` | aplicados por `[color]` | Estilo del campo en foco. |

---

## Ejemplos

### 1. Inicio rápido — Modos fecha única, rango y hora

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDatePicker } from '@co-company/angular/forms';
import type { TemporalRangeValue } from '@co-company/angular';

@Component({
  selector: 'app-schedule-fields',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoDatePicker],
  template: `
    <co-date-picker
      label="Fecha de publicación"
      type="date:single"
      hint="Selecciona un día futuro de lanzamiento."
      [disablePast]="true"
      [(value)]="publishDate"
    />

    <co-date-picker
      label="Ventana de campaña"
      type="date:range"
      [namesRange]="{ start: 'Inicio', end: 'Cierre' }"
      [(value)]="campaignWindow"
    />

    <co-date-picker
      label="Hora de reunión diaria"
      type="time"
      interval="30m"
      [(value)]="syncTime"
    />
  `,
})
export class ScheduleFieldsComponent {
  readonly publishDate = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(
    Temporal.PlainDateTime.from('2026-12-26T09:00:00'),
  );

  readonly campaignWindow = signal<Temporal.PlainDateTime | TemporalRangeValue | null>({
    start: Temporal.PlainDateTime.from('2026-12-26T00:00:00'),
    end: Temporal.PlainDateTime.from('2027-01-05T00:00:00'),
  });

  readonly syncTime = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(
    Temporal.PlainDateTime.from('2026-12-26T14:30:00'),
  );
}
```

### 2. Los 5 modos de enlace con Reactive Forms y Signal Forms

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoDatePicker } from '@co-company/angular/forms';
import type { TemporalRangeValue } from '@co-company/angular';

@Component({
  selector: 'app-date-picker-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoDatePicker],
  template: `
    <!-- 1. [control] directo -->
    <co-date-picker
      label="Fecha límite ([control])"
      type="date:single"
      [control]="deadlineControl"
      [errorMessages]="{ required: 'Elige una fecha límite.' }"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="bookingForm">
      <co-date-picker label="Entrada / Salida" type="date:range" formControlName="stay" />
      <co-date-picker label="Hora de llegada" type="time" formControlName="arrival" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-date-picker label="Seguimiento ([(ngModel)])" name="followUp" [(ngModel)]="followUp" />

    <!-- 4. Independiente [(value)] -->
    <co-date-picker label="Recordatorio ([(value)])" [(value)]="reminder" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-date-picker label="Inicio ([formField])" type="date:single" [formField]="sf.kickoff" />
  `,
})
export class DatePickerModesComponent {
  readonly deadlineControl = new FormControl<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateTimeISO(),
    { validators: [Validators.required] },
  );

  readonly bookingForm = new FormGroup({
    stay: new FormControl<TemporalRangeValue | null>({
      start: Temporal.PlainDateTime.from('2026-12-26T00:00:00'),
      end: Temporal.PlainDateTime.from('2026-12-30T00:00:00'),
    }),
    arrival: new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-12-26T15:00:00'),
    ),
  });

  followUp: Temporal.PlainDateTime | null = Temporal.PlainDate.from('2027-01-10').toPlainDateTime();
  readonly reminder = signal<Temporal.PlainDateTime | TemporalRangeValue | null>(null);

  readonly sfModel = signal({
    kickoff: Temporal.PlainDateTime.from('2027-01-15T10:00:00') as
      | Temporal.PlainDateTime
      | TemporalRangeValue
      | null,
  });
  readonly sf = form(this.sfModel);
}
```

### 3. Formatos personalizados con `provideTemporalDateAdapter` y propagación de `[color]`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTemporalDateAdapter, TEMPORAL_DATE_FORMATS } from '@co-company/angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'es-CO' },
    provideTemporalDateAdapter({
      ...TEMPORAL_DATE_FORMATS,
      display: {
        ...TEMPORAL_DATE_FORMATS.display,
        dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },
      },
    }),
  ],
};
```

```html
<!-- El color de acento se propaga a los overlays de MatDatepicker y MatTimepicker -->
<co-date-picker
  label="Corte histórico"
  type="date:single"
  icon="calendar_today"
  color="#0F766E"
  [disableFuture]="true"
  [(value)]="cutoff"
/>
```

### 4. Notas sobre SSR, zoneless y entorno de ejecución `Temporal`

- `CoDatePicker` requiere el global TC39 `Temporal` (nativo o mediante polyfill en el arranque) tanto en servidor como en navegador. Ni `CoDatePicker` ni `TemporalDateAdapter` crean instancias del `Date` heredado de JavaScript.
- `syncTimepickerOverlayColor()` protege las consultas DOM con `this.isBrowser`, y `CoColorDirective` es seguro durante SSR.
- Con `ChangeDetectionStrategy.OnPush`, las actualizaciones programáticas mediante `AbstractControl.events` y modelos de señales se propagan de forma confiable en modo zoneless.
