# `@co-company/angular`

> **Idioma:** [English](./README.md) | **Español**

Librería modular de componentes y utilidades **Angular** standalone (Angular Package Format — compilación parcial) para **C. O. Company**, construida con Angular Signals, `OnPush`, accesibilidad ARIA, theming dinámico CSS/SCSS (claro/oscuro), **100 % TC39 Temporal API** (cero `Date`) y **cero salidas directas a consola** (respaldada por `@co-company/logger/browser`).

- **Entorno de compilación y pruebas:** `Node.js >= 26.0.0`.
- **Compatibilidad Angular:** `@angular/* >= 22.0.0 < 24.0.0`.
- **18 puntos de entrada secundarios APF (*tree-shakeables*):** importa únicamente lo que usas.
- **Selectores limpios `co-*`:** sin `company` en ningún selector (`co-line-chart`, `co-pipeline`, `co-image`, `co-video-player`, etc.).

---

## Instalación

```bash
npm install @co-company/angular @co-company/utils @co-company/logger
```

Peer dependencies opcionales (instálalas solo si las utilizas):
- `@co-company/http` — si integras el cliente HTTP de C. O. Company en DI.
- `hls.js` / `shaka-player` — si utilizas `createHlsJsAdapter()` o `createShakaAdapter()`.

### Política de Temporal en navegadores (Cero `Date`)
Soporte nativo en **Chrome/Edge 144+**, **Firefox 139+** y **Safari 27.3+**. Si necesitas soportar versiones anteriores, carga un polyfill estándar en `main.ts` antes de `bootstrapApplication`:

```ts
if (!('Temporal' in globalThis)) {
  await import('temporal-polyfill/global');
}
```

---

## Los 18 puntos de entrada secundarios APF

| Punto de entrada | Exportaciones |
| --- | --- |
| `@co-company/angular` | `provideCoAngular`, tokens DI (`CO_THEME_CONFIG`, `CO_SEO_CONFIG`, `CO_CLIPBOARD_NOTIFIER`, `CO_TABLE_PREFERENCES`), tipos compartidos |
| `@co-company/angular/components/charts` | `CoLineChart`, `CoAreaChart`, `CoBarChart`, `CoPieChart`, `CoHeatmapChart`, `CoHistogramChart`, `CoScatterChart`, `CoGaugeChart`, `CoSparkline`, `CoKpiCard`, `CoDataTable`, `CoChartFrame`, `downsampleLTTB` |
| `@co-company/angular/components/pipeline` | `CoPipeline` (`co-pipeline`) |
| `@co-company/angular/components/background-tasks` | `CoBackgroundTaskService`, `CoBackgroundTasksPanel` (`co-background-tasks-panel`) |
| `@co-company/angular/components/image` | `CoImage` (`co-image`) |
| `@co-company/angular/components/audio` | `CoAudioPlayerComponent` (`co-audio-player`) |
| `@co-company/angular/components/video` | `CoVideoPlayerComponent` (`co-video-player`) |
| `@co-company/angular/media` | `MediaPlaybackCore`, `detectPlaybackModeAndCapabilities`, `NativeHtml5Adapter`, `WebRtcWhepAdapter`, `createHlsJsAdapter`, `createShakaAdapter` |
| `@co-company/angular/forms` | `TemporalDateAdapter`, `provideTemporalDateAdapter`, `TEMPORAL_DATE_FORMATS`, `CoDatePicker`, `CoInput`, `CoSelect`, `CoToggle`, `CoCheckbox`, `CoCheckboxGroup`, `CoRadioGroup`, `CoTextarea`, `CoAutocomplete`, `CoInputChips`, `createControlErrorSignal` |
| `@co-company/angular/components/ui` | `CoIcon`, `CoBadge`, `CoCard`, `CoPageHeader`, `CoStatePanel`, `CoLoadingScreen`, `CoThemeToggle`, `CoBrandBadge`, `CoAppShell`, `CoUploadFile`, `CoAlert`, `CoAvatar`, `CoAvatarGroup`, `CoSkeleton`, `CoDrawer`, `CoSearchInput`, `CoCopyButton`, `CoChipFilter`, `CoTabs`, `CoAccordion`, `CoStepper`, `CoCommandPalette`, `CoColorPicker`, `CoProgressBar`, `CoMenu`, `CoButton`, `CoButtonToggle`, `CoButtonGroup`, `CoList` |
| `@co-company/angular/components/table` | `CoTable`, `CoTableButton`, `CoTableToggle`, `CoConditionalTableCell`, `CoParallelCell`, `CoTableFilter`, `CoModalFilter` |
| `@co-company/angular/components/modals` | `CoConfirmModal`, `CoConfirmDialogService`, `CoUploadFileModal`, `CoDocumentViewer`, `CoDocumentViewerService` |
| `@co-company/angular/components/toast` | `CoSimpleToast`, `CoDetailedToast`, `CoToastService` |
| `@co-company/angular/services` | `CoThemeService`, `CoClipboardService`, `CoSeoService`, `CoLoggerService`, `CO_LOGGER`, `provideCoLogger`, `createRuntimeConfig` |
| `@co-company/angular/pipes` | `CoBytesPipe`, `CoDurationPipe`, `CoDateTimePipe` |
| `@co-company/angular/directives` | `CoCardHeader`, `CoCardFooter` |
| `@co-company/angular/guards` | `createAuthGuard`, `createGuestGuard`, `createRoleGuard` |
| `@co-company/angular/interceptors` | `extractHttpErrorMessage`, `createApiHeadersInterceptor`, `createUnauthorizedInterceptor` |

---

## 1. Configuración inicial (Theming, Logger y TemporalDateAdapter)

```ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';
import { provideCoLogger } from '@co-company/angular/services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({ theme: { defaultPreference: 'system', storageKey: 'my-app-theme' } }),
    provideCoLogger({ service: 'mi-app-angular', level: 'info' }),
    provideTemporalDateAdapter(),
  ],
};
```

En `styles.css` (o `styles.scss`), importa los tokens y sobrescribe cualquier variable CSS sin recompilar la librería:

```css
@import '@co-company/angular/styles/tokens.css';

:root {
  --co-accent: #1d4ed8;
  --co-radius-lg: 14px;
}
```

---

## 2. Gráficos y Analítica (`@co-company/angular/components/charts`)

Los 11 componentes son standalone, `OnPush`, con Signals, SVG/HTML responsivos, accesibles (ARIA y teclado), compatibles con tema claro y oscuro y con una API común (`series`, `xAxis`, `yAxis`, `colors`, `tooltip`, `legend`, `loading`, `empty`, `error`).

- **`co-line-chart`**: Gráfico de líneas y series de tiempo con soporte nativo de `Temporal.Instant` y **downsampling LTTB** automático para alto volumen (`[maxPoints]="240"`).
- **`co-area-chart`**: Gráfico de área (normal o apilado `[stacked]="true"`).
- **`co-bar-chart`**: Gráfico de barras agrupadas o apiladas (`[stacked]="true"`).
- **`co-pie-chart`**: Gráfico circular o donut (`[donut]="true"`, `[innerRadiusRatio]="0.58"`, `centerLabel`).
- **`co-heatmap-chart`**: Mapa de calor 2D con escala de intensidad y celdas enfocables por teclado.
- **`co-histogram-chart`**: Histograma de frecuencias a partir de `values` numéricos y `binCount`.
- **`co-scatter-chart`**: Gráfico de dispersión X/Y multiserie.
- **`co-gauge-chart`**: Medidor semicircular (`role="meter"`) con `min`, `max`, `unit` y umbrales (`thresholds`).
- **`co-sparkline`**: Mini línea de tendencia inline con relleno opcional y punto final.
- **`co-kpi-card`**: Tarjeta KPI con `label`, `value`, `delta`, `trend` (`'up' | 'down' | 'neutral'`) y `sparklineData` opcional.
- **`co-data-table`**: Tabla de datos standalone ligera y accesible con ordenamiento `aria-sort`, búsqueda y paginación.

```html
<co-line-chart
  title="Peticiones por minuto"
  [series]="trafficSeries()"
  [maxPoints]="200"
  [loading]="isLoading()"
  [error]="errorMsg()"
/>

<co-bar-chart title="Tráfico por dispositivo" [series]="deviceSeries()" [stacked]="true" />

<co-pie-chart title="Distribución por protocolo" [series]="protocolSeries()" [donut]="true" centerLabel="Streams" />

<co-kpi-card
  label="Transmisiones activas"
  value="1,284"
  delta="+14%"
  trend="up"
  [sparklineData]="[900, 1020, 1100, 1210, 1284]"
/>

<co-data-table
  title="Estado de nodos"
  [columns]="columns"
  [rows]="rows()"
  [pageSize]="10"
/>
```

---

## 3. Pipeline visual (`@co-company/angular/components/pipeline`)

Conectado a `executeObservablePipeline` de `@co-company/utils/patterns`. Muestra en tiempo real el progreso de tareas secuenciales (`pending`, `running`, `completed`, `error`, `skipped`), duración con `Temporal`, errores y botón de reintento desde el paso fallido, en orientación `'horizontal'` o `'vertical'`.

```ts
import { Component } from '@angular/core';
import { CoPipeline } from '@co-company/angular/components/pipeline';
import type { NamedPipelineStage } from '@co-company/utils/patterns';

@Component({
  standalone: true,
  imports: [CoPipeline],
  template: `
    <co-pipeline
      #pipe
      orientation="horizontal"
      [stages]="stages"
      [initialInput]="payload"
      (completed)="onDone($event)"
    />
    <button (click)="pipe.run()">Ejecutar Pipeline</button>
  `,
})
export class DeployWizardComponent {
  readonly stages: NamedPipelineStage<unknown, unknown>[] = [
    { id: 'validate', label: 'Validar configuración', run: (v) => v },
    { id: 'upload', label: 'Subir paquete', run: async (v) => v },
    { id: 'activate', label: 'Activar versión', run: (v) => v },
  ];
  payload = { releaseId: 'rel_42' };
  onDone(result: unknown): void { /* manejar finalización */ }
}
```

---

## 4. Tareas en segundo plano (`@co-company/angular/components/background-tasks`)

`CoBackgroundTaskService` gestiona colas con prioridad (`critical` > `high` > `normal` > `low`), concurrencia limitada (`setMaxConcurrency`), ejecución en Web Workers mediante `workerFactory` (con respaldo automático en hilo principal), cancelación vía `AbortController`, reintentos con backoff exponencial y estado observable con Angular Signals.

```ts
import { Component, inject } from '@angular/core';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
} from '@co-company/angular/components/background-tasks';

@Component({
  standalone: true,
  imports: [CoBackgroundTasksPanel],
  template: `
    <button (click)="startExport()">Exportar CSV</button>
    <co-background-tasks-panel title="Tareas activas" />
  `,
})
export class ExportComponent {
  private readonly tasks = inject(CoBackgroundTaskService);

  startExport(): void {
    this.tasks.setMaxConcurrency(2);
    const handle = this.tasks.enqueue<string>({
      name: 'Generar reporte mensual',
      priority: 'high',
      maxRetries: 2,
      run: async (ctx) => {
        ctx.reportProgress(50, 'Formateando filas…');
        // verifica ctx.signal.aborted para cancelación cooperativa
        return 'reporte-2026.csv';
      },
    });
    // handle.snapshot() es un Signal reactivo; handle.cancel() cancela la tarea
  }
}
```

---

## 5. Imagen (`@co-company/angular/components/image`)

Detecta fallos mediante el evento `error`, `timeoutMs` opcional e `img.decode()`. Cambia automáticamente a `fallbackSrc`, y si ambas fallan muestra `fallbackText` centrado respetando siempre `aspectRatio` (cero saltos de diseño / CLS) y `loading="lazy"`.

```html
<co-image
  [src]="channel.thumbnailUrl"
  [fallbackSrc]="channel.defaultCoverUrl"
  fallbackText="Vista previa no disponible"
  alt="Vista previa del canal"
  aspectRatio="16 / 9"
  [timeoutMs]="4000"
  loading="lazy"
/>
```

---

## 6. Reproductores inteligentes de Audio y Vídeo (`components/audio`, `components/video`, `media`)

Separa **`PlaybackMode`** (`vod` | `live` | `live-dvr`), **`PlaybackState`** (`idle` | `loading` | `ready` | `playing` | `paused` | `buffering` | `ended` | `error` | `reconnecting`) y **`PlaybackCapabilities`** (`canPause`, `canSeek`, `canGoLive`, `hasTimeline`, `hasDvrWindow`, etc.) para adaptar dinámicamente los controles a las capacidades reales de cada fuente.

```html
<co-video-player
  [source]="{ src: 'https://live.example.com/channel/index.m3u8', protocol: 'hls', isLive: true }"
  mode="auto"
  [adapters]="[hlsAdapter]"
  title="Transmisión Principal"
/>
```

---

## 7. Formularios Temporal, UI, Tablas, Modales, Toasts, Servicios, Pipes, Guards e Interceptores

- **Formularios (`@co-company/angular/forms`):** `CoDatePicker` (respaldado por `TemporalDateAdapter`), `CoInput`, `CoSelect`, `CoToggle`, `CoCheckbox`, `CoInputChips`, `createControlErrorSignal`.
- **UI (`@co-company/angular/components/ui`):** `CoAppShell`, `CoCard`, `CoPageHeader`, `CoBadge`, `CoBrandBadge` (`brandName` + logo/isologo), `CoIcon`, `CoStatePanel`, `CoLoadingScreen`, `CoThemeToggle`, `CoUploadFile`.
- **Servicios (`@co-company/angular/services`):** `CoThemeService` (claro/oscuro/sistema con View Transitions), `CoLoggerService` (`CO_LOGGER`, `provideCoLogger`), `CoClipboardService`, `CoSeoService`, `createRuntimeConfig`.
- **Pipes (`@co-company/angular/pipes`):** `CoBytesPipe` (`1536 | coBytes` → `'1.5 KB'`), `CoDurationPipe` (`125 | coDuration` → `'02:05'`), `CoDateTimePipe` (`instant | coDateTime`).
- **Guards (`@co-company/angular/guards`):** `createAuthGuard`, `createGuestGuard`, `createRoleGuard`.
- **Interceptores (`@co-company/angular/interceptors`):** `createApiHeadersInterceptor`, `createUnauthorizedInterceptor`, `extractHttpErrorMessage`.

---

## Comandos

```bash
npm run check:policy       # Verifica Node >= 26, solo Temporal, selectores co-* y docs bilingües
npm run typecheck          # Chequeo estricto de TypeScript (librería)
npm run typecheck:showcase # Chequeo estricto de TypeScript (app showcase HMR)
npm run lint               # ESLint (no-console: error)
npm run build              # Compilación APF parcial (los 18 puntos de entrada)
npm test                   # Suite Vitest de componentes y servicios
npm run test:integration   # Verifica los 18 exports APF, estilos, showcase y tarball
npm run docs:api           # Genera documentación HTML con TypeDoc en docs/api/
```
