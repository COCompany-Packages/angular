> **Idioma:** [English](./temporal-date-adapter.md) | **Español** · [README del paquete](../../README.es.md)

# Adaptador de Fechas Temporal y Utilidades de Error

```ts
import {
  TemporalDateAdapter,
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
  DEFAULT_FORM_ERROR_MESSAGES,
  createControlErrorSignal,
} from '@co-company/angular/forms';
```

## Descripción general

Esta referencia documenta el adaptador de fechas de Angular Material basado en TC39 `Temporal` y las utilidades compartidas de resolución de errores exportadas desde `@co-company/angular/forms`:

- **`TemporalDateAdapter`**: Subclase `@Injectable()` de `DateAdapter<Temporal.PlainDateTime>` de Angular Material que habilita `MatDatepicker`, `MatDateRangePicker` y `MatTimepicker` sin construir ningún `Date` legado de JavaScript.
- **`TEMPORAL_DATE_FORMATS`**: Configuración `MatDateFormats` predeterminada con opciones `Intl.DateTimeFormatOptions` para parsear y mostrar fechas y horas `Temporal.PlainDateTime`.
- **`provideTemporalDateAdapter`**: Función proveedora que registra `TemporalDateAdapter` y `MAT_DATE_FORMATS` (usando `TEMPORAL_DATE_FORMATS` por defecto).
- **`DEFAULT_FORM_ERROR_MESSAGES`**: Mapa integrado de mensajes de validación en inglés (alias directo de `CO_DEFAULT_FORM_ERROR_MESSAGES` en `@co-company/angular/directives`).
- **`createControlErrorSignal`**: Utilidad reactiva que combina `DEFAULT_FORM_ERROR_MESSAGES`, el token DI opcional `CO_FORM_ERROR_MESSAGES` y una señal local de mensajes en una única `Signal<string>`.

### Cuándo usarlo

- Registra `provideTemporalDateAdapter()` a nivel de aplicación, ruta o componente cuando utilices pickers de fecha/hora de Angular Material con valores TC39 `Temporal` (`CoDatePicker` ya lo provee internamente).
- Sobrescribe `TEMPORAL_DATE_FORMATS` cuando necesites opciones `Intl.DateTimeFormatOptions` personalizadas (por ejemplo, formato de 24 horas o nombres largos de mes).
- Usa `createControlErrorSignal()` al crear controles personalizados fuera de `CoFormControlBase<T>` que deban resolver errores de forma consistente con `DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `TemporalDateAdapter` | `class` | Implementación de `DateAdapter<Temporal.PlainDateTime>` basada 100 % en TC39 `Temporal`. |
| `provideTemporalDateAdapter` | `function` | Retorna `Provider[]` vinculando `DateAdapter` a `TemporalDateAdapter` y `MAT_DATE_FORMATS` a `formats`. |
| `TEMPORAL_DATE_FORMATS` | `const` | Configuración `MatDateFormats` predeterminada para selectores de fecha, rango y hora. |
| `DEFAULT_FORM_ERROR_MESSAGES` | `const` | Mapa predeterminado de `ErrorMessages` (alias de referencia de `CO_DEFAULT_FORM_ERROR_MESSAGES`). |
| `createControlErrorSignal` | `function` | Crea una `Signal<string>` reactiva que resuelve el primer error activo de un `AbstractControl`. |

### `provideTemporalDateAdapter(formats?)`

```ts
export function provideTemporalDateAdapter(
  formats: MatDateFormats = TEMPORAL_DATE_FORMATS,
): Provider[]
```

| Parámetro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `formats` | `MatDateFormats` | `TEMPORAL_DATE_FORMATS` | Definiciones de formato provistas mediante `MAT_DATE_FORMATS`. |

**Retorna:** `Provider[]` con:
- `{ provide: DateAdapter, useClass: TemporalDateAdapter }`
- `{ provide: MAT_DATE_FORMATS, useValue: formats }`

### `TEMPORAL_DATE_FORMATS`

Objeto `MatDateFormats` exacto exportado por `@co-company/angular/forms`:

| Sección | Clave | Valor (`Intl.DateTimeFormatOptions`) |
| --- | --- | --- |
| `parse` | `dateInput` | `{ year: 'numeric', month: '2-digit', day: '2-digit' }` |
| `parse` | `timeInput` | `{ hour: '2-digit', minute: '2-digit' }` |
| `display` | `dateInput` | `{ year: 'numeric', month: 'short', day: '2-digit' }` |
| `display` | `monthLabel` | `{ month: 'short' }` |
| `display` | `monthYearLabel` | `{ year: 'numeric', month: 'short' }` |
| `display` | `dateA11yLabel` | `{ year: 'numeric', month: 'long', day: 'numeric' }` |
| `display` | `monthYearA11yLabel` | `{ year: 'numeric', month: 'long' }` |
| `display` | `timeInput` | `{ hour: '2-digit', minute: '2-digit' }` |
| `display` | `timeOptionLabel` | `{ hour: '2-digit', minute: '2-digit' }` |

### `TemporalDateAdapter`

Extiende `DateAdapter<Temporal.PlainDateTime>`. Decorado con `@Injectable()`.

En su constructor, inyecta `MAT_DATE_LOCALE` (`{ optional: true }`) y llama a `this.setLocale(...)`, usando `'en-US'` como respaldo si `MAT_DATE_LOCALE` no está definido, no es un string o está vacío.

#### Métodos de calendario y acceso a componentes

| Método | Firma | Retorno / Comportamiento |
| --- | --- | --- |
| `getYear` | `getYear(value: Temporal.PlainDateTime): number` | Retorna `value.year`. |
| `getMonth` | `getMonth(value: Temporal.PlainDateTime): number` | Retorna el índice de mes base 0 (`value.month - 1`). |
| `getDate` | `getDate(value: Temporal.PlainDateTime): number` | Retorna el día del mes (`value.day`). |
| `getDayOfWeek` | `getDayOfWeek(value: Temporal.PlainDateTime): number` | Convierte el `dayOfWeek` ISO (`1` lun .. `7` dom) al rango de Material `0` (dom) .. `6` (sáb) mediante `value.dayOfWeek % 7`. |
| `getHours` | `override getHours(value: Temporal.PlainDateTime): number` | Retorna `value.hour`. |
| `getMinutes` | `override getMinutes(value: Temporal.PlainDateTime): number` | Retorna `value.minute`. |
| `getSeconds` | `override getSeconds(value: Temporal.PlainDateTime): number` | Retorna `value.second`. |
| `getMonthNames` | `getMonthNames(style: 'long' \| 'short' \| 'narrow'): string[]` | Formatea los 12 meses con `Intl.DateTimeFormat(this.locale \|\| 'en-US', { month: style })` usando `Temporal.PlainDate.from({ year: 2026, month: idx + 1, day: 1 })`. |
| `getDateNames` | `getDateNames(): string[]` | Retorna `['1', '2', ..., '31']`. |
| `getDayOfWeekNames` | `getDayOfWeekNames(style: 'long' \| 'short' \| 'narrow'): string[]` | Formatea 7 nombres de día empezando el domingo `Temporal.PlainDate.from('2026-01-04')` con `Intl.DateTimeFormat`. |
| `getYearName` | `getYearName(value: Temporal.PlainDateTime): string` | Retorna `String(value.year)`. |
| `getFirstDayOfWeek` | `getFirstDayOfWeek(): number` | Retorna `0` (domingo). |
| `getNumDaysInMonth` | `getNumDaysInMonth(value: Temporal.PlainDateTime): number` | Retorna `value.daysInMonth`. |

#### Métodos de creación, clonación y aritmética

| Método | Firma | Retorno / Comportamiento | Errores lanzados |
| --- | --- | --- | --- |
| `clone` | `clone(value: Temporal.PlainDateTime): Temporal.PlainDateTime` | Retorna `Temporal.PlainDateTime.from(value)`. | Propaga errores de rango/tipo de `Temporal` si la entrada no es válida. |
| `createDate` | `createDate(year: number, month: number, day: number): Temporal.PlainDateTime` | Crea `Temporal.PlainDateTime.from({ year, month: month + 1, day })`. `month` es base 0 (`0`–`11`). | Lanza `RangeError` si `month < 0 \|\| month > 11` (`Invalid month index "<month>". Month index must be between 0 and 11.`) o si `day < 1` (`Invalid day "<day>". Day must be greater than 0.`). |
| `today` | `today(): Temporal.PlainDateTime` | Retorna `Temporal.Now.plainDateTimeISO()` truncado a medianoche (`00:00:00.000000000`). | Ninguno. |
| `addCalendarYears` | `addCalendarYears(value: Temporal.PlainDateTime, years: number): Temporal.PlainDateTime` | Retorna `value.add({ years })`. | Ninguno. |
| `addCalendarMonths` | `addCalendarMonths(value: Temporal.PlainDateTime, months: number): Temporal.PlainDateTime` | Retorna `value.add({ months })`. | Ninguno. |
| `addCalendarDays` | `addCalendarDays(value: Temporal.PlainDateTime, days: number): Temporal.PlainDateTime` | Retorna `value.add({ days })`. | Ninguno. |
| `addSeconds` | `override addSeconds(value: Temporal.PlainDateTime, amount: number): Temporal.PlainDateTime` | Retorna `value.add({ seconds: amount })`. | Ninguno. |
| `setTime` | `override setTime(target: Temporal.PlainDateTime, hours: number, minutes: number, seconds: number): Temporal.PlainDateTime` | Retorna `target.with({ hour: hours, minute: minutes, second: seconds, millisecond: 0, microsecond: 0, nanosecond: 0 })`. | Propaga `RangeError` si algún componente horario está fuera de rango. |

#### Métodos de parseo, formateo, serialización y validación

| Método | Firma | Retorno / Comportamiento | Errores lanzados |
| --- | --- | --- | --- |
| `parse` | `parse(value: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Acepta `Temporal.PlainDateTime`, `Temporal.PlainDate` (`toPlainDateTime()`), `Temporal.ZonedDateTime` (`toPlainDateTime()`), `Temporal.Instant` (convertido usando `Temporal.Now.timeZoneId()`), cadenas ISO `YYYY-MM-DD` o `PlainDateTime`, y fechas con barras `MM/DD/YYYY`. Cualquier otro valor retorna `this.invalid()`. | Ninguno (retorna `this.invalid()` al fallar el parseo). |
| `parseTime` | `override parseTime(userValue: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Acepta `Temporal.PlainDateTime`, `Temporal.PlainTime` (combinado con `Temporal.Now.plainDateISO()`) y cadenas de 12 h (`H:MM[:SS] AM\|PM`) o 24 h (`H:MM[:SS]`). Valores inválidos o no soportados retornan `this.invalid()`. | Ninguno (retorna `this.invalid()` al fallar el parseo). |
| `format` | `format(value: Temporal.PlainDateTime, displayFormat: Intl.DateTimeFormatOptions): string` | Formatea `value` con `new Intl.DateTimeFormat(this.locale \|\| 'en-US', displayFormat).format(value)`. | Lanza `Error('TemporalDateAdapter: cannot format an invalid Temporal.PlainDateTime.')` si `!this.isValid(value)`. |
| `toIso8601` | `toIso8601(value: Temporal.PlainDateTime): string` | Retorna `value.toString()`. | Ninguno. |
| `deserialize` | `override deserialize(value: unknown): Temporal.PlainDateTime \| null` | `null`/`undefined`/`''` → `null`. Retorna sin cambios las instancias `Temporal.PlainDateTime`. Para strings, intenta `Temporal.Instant.from(value).toZonedDateTimeISO(Temporal.Now.timeZoneId()).toPlainDateTime()` y, si falla, recurre a `this.parse(value)`. | Ninguno (recurre a `this.parse(value)`). |
| `isDateInstance` | `isDateInstance(obj: unknown): obj is Temporal.PlainDateTime` | Type guard que retorna `obj instanceof Temporal.PlainDateTime`. | Ninguno. |
| `isValid` | `isValid(value: Temporal.PlainDateTime): boolean` | Retorna `true` cuando `value instanceof Temporal.PlainDateTime` y no está marcado con el símbolo interno `INVALID_TEMPORAL`. | Ninguno. |
| `invalid` | `invalid(): Temporal.PlainDateTime` | Retorna el centinela inválido en caché (`Temporal.PlainDateTime.from({ year: 1970, month: 1, day: 1 })` etiquetado con el símbolo no enumerable `INVALID_TEMPORAL`). | Ninguno. |

### `DEFAULT_FORM_ERROR_MESSAGES`

Exportado como `export const DEFAULT_FORM_ERROR_MESSAGES: ErrorMessages = CO_DEFAULT_FORM_ERROR_MESSAGES`. Entradas exactas (en inglés por defecto en la librería):

| Clave de error | Valor / Formateador |
| --- | --- |
| `required` | `'This field is required.'` |
| `email` | `'Please enter a valid email address.'` |
| `minlength` | ``(e) => `Minimum length is ${e['requiredLength']} characters.` `` |
| `maxlength` | ``(e) => `Maximum length is ${e['requiredLength']} characters.` `` |
| `min` | ``(e) => `Minimum allowed value is ${e['min']}.` `` |
| `max` | ``(e) => `Maximum allowed value is ${e['max']}.` `` |
| `pattern` | `'The entered format is not valid.'` |

### `createControlErrorSignal(controlSignal, customMessagesSignal)`

```ts
export function createControlErrorSignal(
  controlSignal: Signal<AbstractControl | null | undefined>,
  customMessagesSignal: Signal<ErrorMessages>,
): Signal<string>
```

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| `controlSignal` | `Signal<AbstractControl \| null \| undefined>` | Señal que entrega el control reactivo o basado en plantillas activo. |
| `customMessagesSignal` | `Signal<ErrorMessages>` | Señal con sobrescrituras de mensajes de validación a nivel de componente. |

**Retorna:** `Signal<string>` que:
1. Debe invocarse dentro de un contexto de inyección de Angular (llama internamente a `inject(CO_FORM_ERROR_MESSAGES, { optional: true })`, `toObservable()` y `toSignal()`).
2. Se suscribe a `ctrl.statusChanges` y `ctrl.valueChanges` (iniciando con `startWith(ctrl.status)`) cada vez que cambia `controlSignal()`.
3. Retorna `''` cuando no hay control o `ctrl.errors` es `null`.
4. Fusiona los mapas en orden de precedencia (de menor a mayor):
   `DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` (si existe) → `customMessagesSignal()`.
5. Recorre `Object.entries(ctrl.errors)` y retorna la primera coincidencia:
   - Si la plantilla es una función, la invoca con el valor del error (si es un objeto no nulo) o con `ctrl.errors`.
   - Si la plantilla es un string, la retorna directamente.
6. Retorna `'Invalid value.'` si ninguna clave de error coincide con una plantilla.

### Tokens DI y funciones proveedoras

| Token / Helper | Subruta origen | Rol |
| --- | --- | --- |
| `DateAdapter` | `@angular/material/core` | Vinculado a `TemporalDateAdapter` por `provideTemporalDateAdapter()`. |
| `MAT_DATE_FORMATS` | `@angular/material/core` | Vinculado a `formats` (por defecto `TEMPORAL_DATE_FORMATS`). |
| `MAT_DATE_LOCALE` | `@angular/material/core` | Configuración regional opcional inyectada por `TemporalDateAdapter` (por defecto `'en-US'`). |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Mapa global opcional de `ErrorMessages` inyectado por `createControlErrorSignal()`. |

### Propiedades CSS personalizadas

`TemporalDateAdapter` y los helpers de error no definen propiedades CSS personalizadas (son proveedores y utilidades no visuales). Al usarse con `CoDatePicker`, el tematizado de overlays lo gestiona `CoColorDirective` junto con los tokens de Angular Material.

---

## Ejemplos

### 1. Inicio rápido — Adaptador global y mensajes de error en español

```ts
import { type ApplicationConfig } from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';

export const appConfig: ApplicationConfig = {
  providers: [
    // Configura la configuración regional usada por TemporalDateAdapter
    { provide: MAT_DATE_LOCALE, useValue: 'es-CO' },

    // Registra TemporalDateAdapter + TEMPORAL_DATE_FORMATS a nivel de app
    provideTemporalDateAdapter(),

    // Sobrescribe globalmente los mensajes predeterminados en inglés
    provideCoAngular({
      formErrorMessages: {
        required: 'Este campo es obligatorio.',
        email: 'Ingresa un correo electrónico válido.',
        minlength: (e) => `La longitud mínima es de ${e['requiredLength']} caracteres.`,
      },
    }),
  ],
};
```

### 2. `MatDateFormats` personalizados (hora 24 h y meses largos)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MatDateFormats } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  provideTemporalDateAdapter,
  TEMPORAL_DATE_FORMATS,
} from '@co-company/angular/forms';

const BROADCAST_DATE_FORMATS: MatDateFormats = {
  parse: {
    ...TEMPORAL_DATE_FORMATS.parse,
  },
  display: {
    ...TEMPORAL_DATE_FORMATS.display,
    dateInput: { year: 'numeric', month: 'long', day: 'numeric' },
    timeInput: { hour: '2-digit', minute: '2-digit', hour12: false },
    timeOptionLabel: { hour: '2-digit', minute: '2-digit', hour12: false },
  },
};

@Component({
  selector: 'app-broadcast-window',
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatDatepickerModule],
  providers: [provideTemporalDateAdapter(BROADCAST_DATE_FORMATS)],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline">
      <mat-label>Fecha de emisión</mat-label>
      <input
        matInput
        [matDatepicker]="picker"
        [value]="airDate()"
        (dateChange)="airDate.set($event.value)"
      />
      <mat-datepicker-toggle matIconSuffix [for]="picker" />
      <mat-datepicker #picker />
    </mat-form-field>
    <p>Valor ISO programado: {{ airDate()?.toString() ?? 'Ninguno' }}</p>
  `,
})
export class BroadcastWindowComponent {
  readonly airDate = signal<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateISO().toPlainDateTime({ hour: 20, minute: 0 }),
  );
}
```

### 3. Uso directo del adaptador con validación y manejo de errores

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { provideTemporalDateAdapter, TemporalDateAdapter } from '@co-company/angular/forms';

@Component({
  selector: 'app-temporal-parser-demo',
  standalone: true,
  providers: [provideTemporalDateAdapter()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<pre>{{ summary }}</pre>`,
})
export class TemporalParserDemoComponent {
  private readonly adapter = inject<TemporalDateAdapter>(DateAdapter);

  readonly summary = this.inspect('12/31/2026');

  private inspect(rawInput: string): string {
    const parsed = this.adapter.parse(rawInput);
    if (!parsed || !this.adapter.isValid(parsed)) {
      return `Fecha inválida: "${rawInput}"`;
    }

    const formatted = this.adapter.format(parsed, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });

    const nextQuarter = this.adapter.addCalendarMonths(parsed, 3);
    const utcDeserialized = this.adapter.deserialize('2026-12-31T18:19:07Z');

    return [
      `Parseada: ${this.adapter.toIso8601(parsed)}`,
      `Formateada: ${formatted}`,
      `+3 meses: ${this.adapter.toIso8601(nextQuarter)}`,
      `Deserializada UTC: ${utcDeserialized?.toString() ?? 'null'}`,
    ].join('\n');
  }
}
```

### 4. Control personalizado con `createControlErrorSignal`

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ErrorMessages } from '@co-company/angular';
import {
  createControlErrorSignal,
  DEFAULT_FORM_ERROR_MESSAGES,
} from '@co-company/angular/forms';

@Component({
  selector: 'app-validated-badge-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label>
      Código de canal
      <input [formControl]="control()" />
    </label>
    @if (control().touched && errorText()) {
      <p class="error" role="alert">{{ errorText() }}</p>
    }
  `,
})
export class ValidatedBadgeFieldComponent {
  readonly control = input<FormControl<string | null>>(
    new FormControl('', [Validators.required, Validators.minLength(4)]),
  );

  // Sobrescribe solo las claves necesarias; el resto hereda de
  // CO_FORM_ERROR_MESSAGES y DEFAULT_FORM_ERROR_MESSAGES.
  readonly customMessages = input<ErrorMessages>({
    minlength: (e) => `Ingresa al menos ${e['requiredLength']} caracteres (tienes ${e['actualLength']}).`,
  });

  readonly errorText = createControlErrorSignal(this.control, this.customMessages);

  readonly defaultRequiredCopy = DEFAULT_FORM_ERROR_MESSAGES['required'];
}
```

---

## Notas de SSR, Zoneless y entorno de ejecución

- **Cero uso de `Date` legado:** `TemporalDateAdapter` utiliza exclusivamente `Temporal.PlainDateTime`, `Temporal.PlainDate`, `Temporal.PlainTime`, `Temporal.ZonedDateTime`, `Temporal.Instant` y `Temporal.Now`, incluyendo su centinela inválido (`1970-01-01` marcado con un `Symbol` privado).
- **Requisito de runtime:** El entorno (o el polyfill cargado antes del bootstrap de Angular) debe proveer el objeto global TC39 `Temporal` y soporte de `Intl.DateTimeFormat` para valores `Temporal`.
- **Compatibilidad zoneless:** `createControlErrorSignal` enlaza `statusChanges` / `valueChanges` de RxJS mediante `toSignal()`, garantizando actualizaciones reactivas con `ChangeDetectionStrategy.OnPush` y sin Zone.js.
- **Zona horaria en SSR:** `parse()` (para `Temporal.Instant`) y `deserialize()` (para cadenas ISO UTC terminadas en `Z`) convierten instantes usando `Temporal.Now.timeZoneId()`, que corresponde a la zona horaria del servidor en SSR y la del navegador en cliente.
