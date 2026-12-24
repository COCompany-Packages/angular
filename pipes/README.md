# `@co-company/angular/pipes`

Pipes standalone puros respaldados por `@co-company/utils` para formatear tamaños de archivo en bytes, duraciones multimedia/operativas y fechas basadas exclusivamente en **TC39 Temporal API** directamente en plantillas Angular.

```ts
import {
  CoBytesPipe,
  CoDurationPipe,
  CoDateTimePipe,
} from '@co-company/angular/pipes';
```

---

## 1. `CoBytesPipe`

- **Nombre en plantilla:** `coBytes`
- **Importación:** `@co-company/angular/pipes`
- **Standalone:** Sí

Convierte un número de bytes en una representación legible (`B`, `KB`, `MB`, `GB`, etc.) delegando en `formatBytes()` de `@co-company/utils`.

### Parámetros de `transform(value, decimals?)`

| Parámetro | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` | `number \| null \| undefined` | — | Cantidad de bytes a formatear. |
| `decimals` | `number` | `1` | Cantidad de cifras decimales mostradas en el resultado. |

---

## 2. `CoDurationPipe`

- **Nombre en plantilla:** `coDuration`
- **Importación:** `@co-company/angular/pipes`
- **Standalone:** Sí

Formatea una duración en segundos numéricos o un objeto `Temporal.Duration` en formato legible (`MM:SS` o `HH:MM:SS`) mediante `formatDuration()` de `@co-company/utils`.

### Parámetros de `transform(input)`

| Parámetro | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `input` | `number \| Temporal.Duration \| null \| undefined` | — | Duración en segundos o instancia `Temporal.Duration`. |

---

## 3. `CoDateTimePipe`

- **Nombre en plantilla:** `coDateTime`
- **Importación:** `@co-company/angular/pipes`
- **Standalone:** Sí

Formatea fechas e instantes compatibles con **TC39 Temporal** (`Temporal.Instant`, `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`, cadenas ISO o milisegundos de época admitidos por `InstantInput`) usando `formatDateTime()` de `@co-company/utils`, sin depender de `Date`.

### Parámetros de `transform(value, includeTime?, locale?, timeZone?)`

| Parámetro | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` | `InstantInput \| Temporal.PlainDate \| Temporal.PlainDateTime \| null \| undefined` | — | Valor temporal a formatear. |
| `includeTime` | `boolean` | `true` | Incluye hora y minutos en el formato cuando es `true`; muestra solo la fecha cuando es `false`. |
| `locale` | `string` | `'en-US'` | Configuración regional BCP 47 para `Intl.DateTimeFormat` (por ejemplo `'es-CO'`, `'es-ES'`). |
| `timeZone` | `string \| undefined` | Zona del entorno | Identificador IANA opcional para proyectar la fecha/hora (por ejemplo `'America/Bogota'`, `'UTC'`). |

---

## Ejemplo práctico completo

```ts
import { Component } from '@angular/core';
import {
  CoBytesPipe,
  CoDateTimePipe,
  CoDurationPipe,
} from '@co-company/angular/pipes';

@Component({
  selector: 'app-recording-summary',
  standalone: true,
  imports: [CoBytesPipe, CoDurationPipe, CoDateTimePipe],
  template: `
    <dl>
      <dt>Tamaño del archivo</dt>
      <dd>{{ fileSizeBytes | coBytes:2 }}</dd>

      <dt>Duración (desde segundos)</dt>
      <dd>{{ durationSeconds | coDuration }}</dd>

      <dt>Duración (desde Temporal.Duration)</dt>
      <dd>{{ temporalDuration | coDuration }}</dd>

      <dt>Fecha y hora (Bogotá)</dt>
      <dd>{{ createdAt | coDateTime:true:'es-CO':'America/Bogota' }}</dd>

      <dt>Solo fecha</dt>
      <dd>{{ scheduledDate | coDateTime:false:'es-ES' }}</dd>
    </dl>
  `,
})
export class RecordingSummaryComponent {
  readonly fileSizeBytes = 18_450_320;
  readonly durationSeconds = 3745;

  // Instancias nativas de TC39 Temporal API (sin usar Date)
  readonly temporalDuration = Temporal.Duration.from({ hours: 1, minutes: 12, seconds: 8 });
  readonly createdAt = Temporal.Instant.from('2026-05-14T18:30:00Z');
  readonly scheduledDate = Temporal.PlainDate.from('2026-06-01');
}
```
