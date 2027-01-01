> **Idioma:** [English](./pipes.md) | **Español** · [README del paquete](../../README.es.md)

# Pipes (`@co-company/angular/pipes`)

Pipes standalone y puros de Angular respaldados por `@co-company/utils` para formatear tamaños en bytes, duraciones y fechas/horas de **TC39 Temporal API** directamente en plantillas, sin utilizar el `Date` heredado.

```ts
import {
  CoBytesPipe,
  CoDurationPipe,
  CoDateTimePipe,
} from '@co-company/angular/pipes';
```

## Resumen y cuándo usarlo

Importa estos pipes directamente en el arreglo `imports` de cualquier componente, directiva o módulo standalone cuando necesites un formateo consistente, seguro para SSR y compatible con modo zoneless en plantillas Angular:

- **`CoBytesPipe` (`coBytes`)** — Tamaños de almacenamiento binarios legibles (`B`, `KB`, `MB`, `GB`, `TB`, `PB`). Ideal para vistas previas de carga, listas de adjuntos y cuotas de almacenamiento.
- **`CoDurationPipe` (`coDuration`)** — Duraciones compactas en formato `MM:SS`, `HH:MM:SS` o con unidades de calendario a partir de segundos o `Temporal.Duration`. Ideal para reproductores multimedia, registros de llamadas y tiempos de tareas en segundo plano.
- **`CoDateTimePipe` (`coDateTime`)** — Formateo consciente de configuración regional y zona horaria mediante `Intl.DateTimeFormat` para `Temporal.Instant`, `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, `Temporal.PlainDate`, cadenas ISO-8601, milisegundos de época (`number`) y nanosegundos de época (`bigint`).

> **Nota sobre `Date`:** Ni `@co-company/angular/pipes` ni `@co-company/utils` aceptan objetos `Date` heredados de JavaScript. Pasa siempre instancias de TC39 `Temporal`, cadenas ISO o marcas de tiempo de época.

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Nombre en plantilla | Standalone | Puro | Helper subyacente (`@co-company/utils`) |
| --- | --- | --- | --- | --- | --- |
| `CoBytesPipe` | `class` (`PipeTransform`) | `coBytes` | Sí | Sí (por defecto) | `formatBytes(value, decimals)` |
| `CoDurationPipe` | `class` (`PipeTransform`) | `coDuration` | Sí | Sí (por defecto) | `formatDuration(input)` |
| `CoDateTimePipe` | `class` (`PipeTransform`) | `coDateTime` | Sí | Sí (por defecto) | `formatDateTime(value, options)` |

> Estos pipes no declaran selectores, entradas/salidas (`input()` / `model()` / `output()`), ranuras `ng-content`, tokens de inyección de dependencias, funciones proveedoras ni propiedades personalizadas CSS `--co-*`.

### `CoBytesPipe` (`coBytes`)

```ts
transform(value: number | null | undefined, decimals = 1): string
```

| Parámetro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `value` | `number \| null \| undefined` | — | Cantidad de bytes a formatear usando unidades en base 1024 (`B`, `KB`, `MB`, `GB`, `TB`, `PB`). |
| `decimals` | `number` | `1` | Número de cifras decimales mostradas. Se normaliza a un entero finito no negativo; los valores no finitos usan `1` y los negativos se ajustan a `0`. |

**Valor de retorno y comportamiento:**
- Retorna `string`.
- Retorna `'0 B'` cuando `value` es `null`, `undefined`, no finito (`NaN`, `±Infinity`) o `<= 0`.
- Los valores enteros menores a `1024` bytes (`exponent === 0 && Number.isInteger(value)`) siempre se formatean con `0` decimales (p. ej., `512` → `'512 B'`, sin importar `decimals`).
- Los valores ≥ `1024^5` se acotan a `PB`.
- **Errores lanzados:** Ninguno.

### `CoDurationPipe` (`coDuration`)

```ts
transform(input: number | Temporal.Duration | null | undefined): string
```

| Parámetro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `input` | `number \| Temporal.Duration \| null \| undefined` | — | Duración en segundos (numérica) o instancia `Temporal.Duration`. |

**Valor de retorno y comportamiento:**
- Retorna `string`.
- Retorna `'00:00'` cuando `input` es `null`, `undefined`, un `number` no finito o negativo, o un `Temporal.Duration` negativo (`input.sign < 0`).
- Trunca hacia abajo las fracciones de segundo (`Math.floor`).
- Las duraciones menores a un día se formatean como `MM:SS` (menos de 1 hora) o `HH:MM:SS` (1 hora o más), rellenando con ceros a 2 dígitos por componente.
- Cuando un `Temporal.Duration` tiene valores distintos de cero en `years`, `months` o `weeks`, emite tokens de calendario separados por espacios (`<y>y`, `<mo>mo`, `<w>w`, `<d>d`) seguidos del reloj restante `MM:SS` o `HH:MM:SS` (omitiendo `00:00` si ya existen tokens de calendario y no hay residuo menor a un día).
- **Errores lanzados:** Ninguno para entradas válidas. `Temporal.Duration.total({ unit: 'seconds' })` solo se invoca sobre la parte subdiaria (`hours`–`nanoseconds`) o duraciones sin `years`/`months`/`weeks`; las duraciones que solo usan `days` funcionan sin necesidad de `relativeTo`.

### `CoDateTimePipe` (`coDateTime`)

```ts
transform(
  value: InstantInput | Temporal.PlainDate | Temporal.PlainDateTime | null | undefined,
  includeTime = true,
  locale = 'en-US',
  timeZone?: string,
): string
```

Donde `InstantInput` (re-exportado por `@co-company/utils`) es:

```ts
type InstantInput =
  | Temporal.Instant
  | Temporal.ZonedDateTime
  | string
  | number
  | bigint;
```

| Parámetro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `value` | `InstantInput \| Temporal.PlainDate \| Temporal.PlainDateTime \| null \| undefined` | — | Valor temporal, cadena ISO-8601, milisegundos de época (`number`) o nanosegundos de época (`bigint`). |
| `includeTime` | `boolean` | `true` | Incluye hora y minutos a 2 dígitos cuando es `true`; muestra solo la fecha (`year: 'numeric'`, `month: 'short'`, `day: '2-digit'`) cuando es `false`. Se ignora en `Temporal.PlainDate`. |
| `locale` | `string` | `'en-US'` | Etiqueta de configuración regional BCP 47 enviada a `Intl.DateTimeFormat` (p. ej., `'es-CO'`, `'es-ES'`, `'en-US'`). |
| `timeZone` | `string \| undefined` | `undefined` (usa `value.timeZoneId` en `ZonedDateTime`, de lo contrario `Temporal.Now.timeZoneId()`) | Identificador IANA opcional (p. ej., `'America/Bogota'`, `'UTC'`). Las cadenas vacías se omiten y usan la resolución por defecto. Se ignora en `Temporal.PlainDate` y `Temporal.PlainDateTime`. |

**Valor de retorno y comportamiento:**
- Retorna `string`.
- Retorna `'—'` (el respaldo por defecto de `formatDateTime`; no configurable desde los argumentos del pipe) cuando `value` es `null`, `undefined` o `''`.
- Formatea `Temporal.PlainDate` sin hora ni zona horaria.
- Formatea `Temporal.PlainDateTime` con hora/minutos opcionales y sin desplazamiento de zona horaria.
- Convierte valores `InstantInput` mediante `toInstant()` y los formatea en la `timeZone` resuelta.
- **Errores lanzados:** Ninguno. Los errores de conversión o de `Intl.DateTimeFormat` (como cadenas ISO mal formadas o zonas horarias IANA inválidas) se capturan dentro de `formatDateTime()` y retornan `'—'`.

## Ejemplos

### 1. Inicio rápido — Resumen de grabación en plantilla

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

      <dt>Duración (segundos)</dt>
      <dd>{{ durationSeconds | coDuration }}</dd>

      <dt>Retención (Temporal.Duration)</dt>
      <dd>{{ retentionWindow | coDuration }}</dd>

      <dt>Subido (Bogotá)</dt>
      <dd>{{ uploadedAt | coDateTime:true:'es-CO':'America/Bogota' }}</dd>

      <dt>Fecha de publicación</dt>
      <dd>{{ releaseDate | coDateTime:false:'es-ES' }}</dd>
    </dl>
  `,
})
export class RecordingSummaryComponent {
  readonly fileSizeBytes = 18_450_320; // "17.60 MB"
  readonly durationSeconds = 3745; // "01:02:25"
  readonly retentionWindow = Temporal.Duration.from({ months: 3, days: 5 }); // "3mo 5d"
  readonly uploadedAt = Temporal.Instant.from('2026-05-14T18:30:00Z');
  readonly releaseDate = Temporal.PlainDate.from('2026-06-01');
}
```

### 2. Manejo de valores nulos, inválidos y casos límite

Dado que los tres pipes gestionan `null`, `undefined`, números negativos y entradas mal formadas sin lanzar excepciones, puedes enlazar directamente señales opcionales o campos DTO de una API:

```ts
import { Component, signal } from '@angular/core';
import {
  CoBytesPipe,
  CoDateTimePipe,
  CoDurationPipe,
} from '@co-company/angular/pipes';

interface UploadAuditRow {
  readonly name: string;
  readonly bytes: number | null;
  readonly elapsedSeconds: number | null;
  readonly finishedAt: string | null;
}

@Component({
  selector: 'app-upload-audit',
  standalone: true,
  imports: [CoBytesPipe, CoDurationPipe, CoDateTimePipe],
  template: `
    <table>
      <tbody>
        @for (row of rows(); track row.name) {
          <tr>
            <td>{{ row.name }}</td>
            <td>{{ row.bytes | coBytes }}</td>
            <td>{{ row.elapsedSeconds | coDuration }}</td>
            <td>{{ row.finishedAt | coDateTime:true:userLocale():'UTC' }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UploadAuditComponent {
  readonly userLocale = signal('es-CO');

  readonly rows = signal<readonly UploadAuditRow[]>([
    {
      name: 'factura-2026-05.pdf',
      bytes: 512, // "512 B" (los enteros en bytes siempre usan 0 decimales)
      elapsedSeconds: 42.9, // "00:42" (truncado a segundos enteros)
      finishedAt: Temporal.Now.instant().toString(),
    },
    {
      name: 'exportacion-pendiente.zip',
      bytes: null, // "0 B"
      elapsedSeconds: -5, // "00:00"
      finishedAt: null, // "—"
    },
    {
      name: 'metadatos-corruptos.bin',
      bytes: 0, // "0 B"
      elapsedSeconds: Number.NaN, // "00:00"
      finishedAt: 'cadena-iso-invalida', // "—" (sin error en tiempo de ejecución)
    },
  ]);
}
```

### 3. Múltiples zonas horarias y formatos de época

`CoDateTimePipe` admite `Temporal.ZonedDateTime`, `Temporal.PlainDateTime`, milisegundos de época y nanosegundos de época (`bigint`) además de cadenas ISO:

```ts
import { Component, signal } from '@angular/core';
import { CoDateTimePipe } from '@co-company/angular/pipes';

@Component({
  selector: 'app-deployment-window',
  standalone: true,
  imports: [CoDateTimePipe],
  template: `
    <ul>
      <li>Evento (zona explícita): {{ zonedStart | coDateTime:true:'es-CO' }}</li>
      <li>Mismo instante en UTC: {{ zonedStart | coDateTime:true:'es-CO':'UTC' }}</li>
      <li>Desde epoch ms: {{ epochMs | coDateTime:true:'en-US':'America/New_York' }}</li>
      <li>Desde epoch ns: {{ epochNs | coDateTime:true:'es-ES':'Europe/Madrid' }}</li>
      <li>Fecha/hora local de pared: {{ maintenanceSlot | coDateTime:true:'es-CO' }}</li>
    </ul>
  `,
})
export class DeploymentWindowComponent {
  readonly zonedStart = Temporal.ZonedDateTime.from(
    '2026-11-02T09:00:00-05:00[America/Bogota]',
  );
  readonly epochMs = this.zonedStart.epochMilliseconds;
  readonly epochNs = this.zonedStart.epochNanoseconds;
  readonly maintenanceSlot = Temporal.PlainDateTime.from('2026-11-03T02:30:00');
  readonly compact = signal(false);
}
```

### 4. Composición con Signals, SSR y aplicaciones zoneless

Al ser puros y sin estado, estos pipes encajan de forma natural en aplicaciones Angular modernas:

- **Detección de cambios zoneless:** Pasa señales de Angular (`usedBytes()`, `syncedAt()`) directamente en la expresión del pipe; Angular reevaluará el pipe puro únicamente cuando cambie la referencia o el valor primitivo.
- **Consistencia de hidratación SSR:** Pasa un `locale` y `timeZone` explícitos a `coDateTime` (por ejemplo `'es-CO'` y `'UTC'`) cuando renderices tanto en servidor como en cliente para evitar diferencias causadas por la zona horaria del servidor.
- **Reutilización directa en TypeScript:** Fuera de plantillas (por ejemplo en exportaciones CSV o notificaciones), importa `formatBytes`, `formatDuration` y `formatDateTime` directamente desde `@co-company/utils` en lugar de instanciar las clases de pipe.

```ts
import { Component, computed, signal } from '@angular/core';
import { CoBytesPipe, CoDateTimePipe } from '@co-company/angular/pipes';
import { formatBytes } from '@co-company/utils';

@Component({
  selector: 'app-storage-quota',
  standalone: true,
  imports: [CoBytesPipe, CoDateTimePipe],
  template: `
    <p [attr.aria-label]="quotaSummary()">
      Usado {{ usedBytes() | coBytes:1 }} de {{ limitBytes() | coBytes:0 }}
      — sincronizado {{ syncedAt() | coDateTime:true:'es-CO':'UTC' }}
    </p>
  `,
})
export class StorageQuotaComponent {
  readonly usedBytes = signal(3_221_225_472); // "3.0 GB"
  readonly limitBytes = signal(10_737_418_240); // "10 GB"
  readonly syncedAt = signal(Temporal.Now.instant());

  // Usa @co-company/utils directamente en cadenas computadas fuera de la plantilla
  readonly quotaSummary = computed(
    () => `Usado ${formatBytes(this.usedBytes(), 1)} de ${formatBytes(this.limitBytes(), 0)}`,
  );
}
```
