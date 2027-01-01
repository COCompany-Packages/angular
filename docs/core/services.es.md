> **Idioma:** [English](./services.md) | **Español** · [README del paquete](../../README.es.md)

# Servicios Core y Proveedores de Logger

Servicios de Angular provistos en `root` y seguros para SSR junto con utilidades DI para gestión de tema, copia al portapapeles, metadatos SEO/JSON-LD, transferencia de configuración en tiempo de ejecución servidor→cliente y logging estructurado en navegador.

## Importación

```ts
import {
  CoThemeService,
  CoClipboardService,
  CoSeoService,
  CoLoggerService,
  createRuntimeConfig,
  provideCoLogger,
  CO_LOGGER_CONFIG,
  CO_LOGGER,
  type RuntimeConfigHandle,
} from '@co-company/angular/services';
```

## Descripción General y Cuándo Usarlo

Importa desde `@co-company/angular/services` cuando necesites:

- **`CoThemeService`**: Estado reactivo de tema (`'system'`, `'light'`, `'dark'`) basado en signals, con persistencia en `localStorage`, sincronización entre pestañas (evento `storage`), seguimiento de `prefers-color-scheme`, animación circular con View Transitions API, respeto a `prefers-reduced-motion` y actualización automática de `<meta name="color-scheme">` y `data-theme`.
- **`CoClipboardService`**: Copia asíncrona al portapapeles segura para navegador con respaldo mediante `<textarea>` oculto + `document.execCommand('copy')` e integración opcional de toast a través de `CO_CLIPBOARD_NOTIFIER`.
- **`CoSeoService`**: Actualiza el título del documento, meta description, etiquetas Open Graph, Twitter Card, `robots`, `<link rel="canonical">` y datos estructurados `<script type="application/ld+json">`.
- **`createRuntimeConfig()`**: Crea un par tipado de `InjectionToken` + clave `TransferState` para serializar configuración resuelta en SSR e hidratarla en el navegador.
- **`CoLoggerService` / `provideCoLogger()` / `CO_LOGGER` / `CO_LOGGER_CONFIG`**: Envoltorio DI de Angular para `@co-company/logger/browser` con soporte de cambios de nivel en caliente, transportes personalizados, silenciamiento y loggers hijos.

Todos los servicios usan `@Injectable({ providedIn: 'root' })` y protegen las APIs exclusivas de navegador con `isPlatformBrowser` / `isPlatformServer`.

---

## Referencia de API

### `CoThemeService`

`@Injectable({ providedIn: 'root' })`

#### Tokens Inyectados

- `DOCUMENT`
- `PLATFORM_ID`
- `ApplicationRef`
- `CO_THEME_CONFIG` (`optional: true`)

#### Valores por Defecto de Configuración

| Opción (`CoThemeConfig`) | Valor Predeterminado | Descripción |
| --- | --- | --- |
| `storageKey` | `'co-color-scheme'` | Clave de `localStorage` que guarda `'light'` o `'dark'`. `'system'` elimina la clave. |
| `transitionClass` | `'co-theme-transitioning'` | Clase añadida a `document.documentElement` mientras una View Transition está activa. |
| `fallbackClass` | `'co-theme-fallback-transition'` | Clase añadida a `document.documentElement` durante `320` ms cuando `startViewTransition` no está disponible. |
| `defaultPreference` | `'system'` | Preferencia inicial cuando no existe valor válido en `localStorage` (o en SSR). |

#### Signals y Propiedades

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `preference` | `Signal<ThemePreference>` | Signal de solo lectura con la preferencia explícita (`'system'`, `'light'` o `'dark'`). |
| `effectiveTheme` | `Signal<'light' \| 'dark'>` | Tema efectivo resuelto (`'light'` o `'dark'`), usando `prefers-color-scheme: dark` cuando `preference()` es `'system'`. |
| `isDark` | `Signal<boolean>` | Booleano computado de conveniencia (`effectiveTheme() === 'dark'`). |

#### Métodos

| Método | Firma | Descripción |
| --- | --- | --- |
| `setPreference` | `(pref: ThemePreference, origin?: ThemeTransitionOrigin, options?: { readonly persist?: boolean }) => void` | Actualiza la preferencia, persiste en `localStorage` salvo que `options.persist === false`, actualiza `meta[name="color-scheme"]` y el atributo `data-theme` en `document.documentElement` (se elimina en `'system'`). Anima la transición si está en navegador, cambia el tema efectivo y no está activo `prefers-reduced-motion: reduce`. |
| `toggle` | `(origin?: ThemeTransitionOrigin) => void` | Alterna entre `'light'` y `'dark'`. Si el destino coincide con el esquema del sistema actual, restablece la preferencia a `'system'` en vez de fijar un override explícito. |

#### Comportamiento de Transición y DOM

- **View Transitions API:** Si existe `document.startViewTransition`, anima `clipPath` desde `circle(0px at x y)` hasta `circle(endRadius at x y)` en `::view-transition-new(root)` durante `480` ms (`cubic-bezier(0.22, 1, 0.36, 1)`), usando el centro del viewport si `origin` se omite. Ejecuta `appRef.tick()` dentro del callback (protegido con `try/catch`). Si `startViewTransition` lanza error, elimina `transitionClass` y aplica el cambio directamente.
- **Transición de respaldo:** Si `startViewTransition` no está disponible, aplica `fallbackClass` durante `320` ms alrededor de `commit()` (cancelando cualquier temporizador previo).
- **Actualizaciones en el documento:** Configura `<meta name="color-scheme" content="light dark | light | dark">` y establece o elimina `data-theme` en `document.documentElement`.
- **Listeners de navegador:** Escucha cambios de `matchMedia('(prefers-color-scheme: dark)')` y eventos `storage` cuya clave coincida con `storageKey`.

> **Manejo de errores:** Los errores de lectura/escritura en `localStorage` (por ejemplo modo privado o almacenamiento bloqueado) se capturan silenciosamente para mantener operativo el estado en memoria.

---

### `CoClipboardService`

`@Injectable({ providedIn: 'root' })`

#### Tokens Inyectados

- `PLATFORM_ID`
- `DOCUMENT`
- `CO_CLIPBOARD_NOTIFIER` (`optional: true`)

#### Métodos

| Método | Firma | Opciones por Defecto | Retorno | Descripción |
| --- | --- | --- | --- | --- |
| `copy` | `(text: string, options?: { readonly successMessage?: string; readonly errorMessage?: string }) => Promise<boolean>` | `successMessage = 'Copied to clipboard'`, `errorMessage = 'Failed to copy to clipboard'` | `Promise<boolean>` | Devuelve `false` en SSR. En navegador intenta `navigator.clipboard.writeText(text)`; si no está disponible o falla, recurre a un `<textarea>` oculto `readonly` y `document.execCommand('copy')`. Llama a `notifier.notify(msg, 'success')` al copiar o `notifier.notify(msg, 'error')` si ambos métodos fallan. |

---

### `CoSeoService`

`@Injectable({ providedIn: 'root' })`

#### Tokens Inyectados

- `Title` (`@angular/platform-browser`)
- `Meta` (`@angular/platform-browser`)
- `DOCUMENT`
- `CO_SEO_CONFIG` (`optional: true`)

#### Valores por Defecto de Configuración

| Opción (`CoSeoConfig`) | Valor Predeterminado | Descripción |
| --- | --- | --- |
| `appName` | `'C. O. Company'` | Se añade como `` `${data.title} — ${appName}` `` salvo que `data.title.includes(appName)`. |
| `publicUrl` | `''` | URL base sin barras finales. `og:url` y canonical solo se escriben cuando tanto `data.path` como `publicUrl` no están vacíos. |
| `jsonLdScriptId` | `'co-json-ld'` | `id` DOM del elemento `<script type="application/ld+json">` en `<head>`. |

#### Métodos

| Método | Firma | Descripción |
| --- | --- | --- |
| `update` | `(data: SeoMetadata) => void` | Actualiza título, `meta[name="description"]`, `og:title`, `og:description`, `og:type` (`'website'`), `twitter:card` (`'summary_large_image'`), `twitter:title`, `twitter:description` y `robots` (`'noindex, nofollow'` si `data.noIndex` es verdadero, si no `'index, follow'`). Actualiza condicionalmente `og:url` y `<link rel="canonical">`. Crea, actualiza o elimina el script JSON-LD según exista `data.jsonLd`. |

---

### `createRuntimeConfig` y `RuntimeConfigHandle<T>`

#### Función

| Función | Firma | Retorno | Descripción |
| --- | --- | --- | --- |
| `createRuntimeConfig` | `<T extends object>(name: string, defaults: T) => RuntimeConfigHandle<T>` | `RuntimeConfigHandle<T>` | Crea un `InjectionToken<T>` (`CO_RUNTIME_CONFIG_${name}`) y una clave `StateKey<T>` de `TransferState` (`co.runtimeConfig.${name}`) para transferir configuración del servidor al navegador durante la hidratación SSR. |

#### Interfaz: `RuntimeConfigHandle<T extends object>`

| Miembro | Tipo / Firma | Descripción |
| --- | --- | --- |
| `token` | `readonly InjectionToken<T>` | Token generado con nombre `CO_RUNTIME_CONFIG_${name}`. |
| `stateKey` | `readonly StateKey<T>` | Clave `TransferState` generada con nombre `co.runtimeConfig.${name}`. |
| `defaults` | `readonly T` | Configuración por defecto fusionada superficialmente bajo los valores inyectados/transferidos. |
| `provideServer` | `(config: T) => Provider` | Devuelve `{ provide: token, useValue: config }` para proveedores de arranque en servidor. |
| `injectConfig` | `() => T` | Debe llamarse en un contexto de inyección. En servidor (`isPlatformServer`), fusiona `{ ...defaults, ...(injected ?? {}) }`, lo guarda en `TransferState` y lo devuelve. En navegador, lee de `TransferState` si existe (`{ ...defaults, ...transferred }`), o usa `{ ...defaults, ...(injected ?? {}) }`. |

---

### Logging: `CO_LOGGER_CONFIG`, `CO_LOGGER`, `provideCoLogger`, `CoLoggerService`

#### Tokens DI (`const`)

| Token | Tipo | Predeterminado / Factory | Descripción |
| --- | --- | --- | --- |
| `CO_LOGGER_CONFIG` | `InjectionToken<BrowserLoggerConfig>` | Opcional (sin factory) | Objeto de configuración opcional para `createBrowserLogger()`. |
| `CO_LOGGER` | `InjectionToken<Logger>` | Factory con `providedIn: 'root'` | Resuelve una instancia compartida de `Logger` de `@co-company/logger/browser`, usando por defecto `{ service: 'angular-app', ...(config ?? {}) }`. |

#### Función Proveedora

| Función | Firma | Predeterminado | Retorno | Descripción |
| --- | --- | --- | --- | --- |
| `provideCoLogger` | `(config?: BrowserLoggerConfig) => EnvironmentProviders` | `config = {}` | `EnvironmentProviders` | Registra `CO_LOGGER_CONFIG` y una factory personalizada de `CO_LOGGER` fusionando `{ service: 'angular-app', ...config }`. |

#### Clase: `CoLoggerService`

`@Injectable({ providedIn: 'root' })`

| Miembro | Firma / Tipo | Descripción |
| --- | --- | --- |
| `logger` | `readonly Logger` | Instancia subyacente de `CO_LOGGER` inyectada desde DI. |
| `trace` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `trace`. |
| `debug` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `debug`. |
| `info` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `info`. |
| `warn` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `warn`. |
| `error` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `error`. |
| `fatal` | `(message: string, meta?: Record<string, unknown>) => void` | Emite un registro de nivel `fatal`. |
| `setLevel` | `(level: LogLevelWithSilent) => void` | Cambia el nivel de log activo (o `'silent'`) en tiempo de ejecución. |
| `setTransports` | `(transports: readonly LogTransport[]) => void` | Reemplaza los transportes de salida activos. |
| `silence` | `() => void` | Silencia toda salida de logs. |
| `child` | `(module: string, extra?: Record<string, unknown>) => Logger` | Devuelve un logger hijo con contexto `{ module, ...(extra ?? {}) }`. |

---

## Ejemplos

### 1. Inicio Rápido: Cambio de Tema con Revelado Circular y Persistencia

Pasa las coordenadas del clic (`ThemeTransitionOrigin`) a `CoThemeService.toggle()` para que la transición se expanda desde el botón pulsado.

```ts
import { Component, inject } from '@angular/core';
import { CoThemeService } from '@co-company/angular/services';
import type { ThemePreference } from '@co-company/angular';

@Component({
  selector: 'app-theme-switch',
  standalone: true,
  template: `
    <div class="theme-controls">
      <button type="button" (click)="onToggle($event)">
        Activo: {{ theme.effectiveTheme() }} ({{ theme.isDark() ? 'oscuro' : 'claro' }})
      </button>
      <button type="button" (click)="previewTemporarily('dark')">
        Vista previa oscura (sin persistir)
      </button>
      <button type="button" (click)="theme.setPreference('system')">
        Seguir sistema ({{ theme.preference() }})
      </button>
    </div>
  `,
})
export class ThemeSwitchComponent {
  readonly theme = inject(CoThemeService);

  onToggle(event: MouseEvent): void {
    this.theme.toggle({ x: event.clientX, y: event.clientY });
  }

  previewTemporarily(pref: ThemePreference): void {
    this.theme.setPreference(pref, undefined, { persist: false });
  }
}
```

### 2. Configuración en Tiempo de Ejecución SSR→Navegador con `createRuntimeConfig()`

Comparte configuración entre los archivos de servidor y navegador sin filtrar secretos ni duplicar peticiones.

```ts
// runtime-config.ts
import { createRuntimeConfig } from '@co-company/angular/services';

export interface AppRuntimeConfig {
  readonly apiBaseUrl: string;
  readonly releaseTimestamp: string;
  readonly enableTelemetry: boolean;
}

export const appRuntimeConfig = createRuntimeConfig<AppRuntimeConfig>('APP', {
  apiBaseUrl: '/api',
  releaseTimestamp: Temporal.Now.instant().toString(),
  enableTelemetry: false,
});
```

```ts
// app.config.server.ts
import { mergeApplicationConfig, type ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { appRuntimeConfig } from './runtime-config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    appRuntimeConfig.provideServer({
      apiBaseUrl: process.env['PUBLIC_API_URL'] ?? 'https://api.acme.example',
      releaseTimestamp: Temporal.Now.instant().toString(),
      enableTelemetry: true,
    }),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

```ts
// api-client.service.ts
import { Injectable } from '@angular/core';
import { appRuntimeConfig } from './runtime-config';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  // Hidrata automáticamente los valores del servidor mediante TransferState
  private readonly runtime = appRuntimeConfig.injectConfig();

  get endpoint(): string {
    return this.runtime.apiBaseUrl;
  }
}
```

### 3. Composición: Portapapeles + Metadatos SEO + Logger Hijo

Combina `CoClipboardService`, `CoSeoService` y `CoLoggerService` en una vista de detalle con manejo de errores y marcas de tiempo TC39 `Temporal`.

```ts
import { Component, inject, OnInit } from '@angular/core';
import {
  CoClipboardService,
  CoLoggerService,
  CoSeoService,
} from '@co-company/angular/services';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  template: `
    <button type="button" (click)="shareReportLink()">Copiar enlace</button>
  `,
})
export class ReportDetailComponent implements OnInit {
  private readonly seo = inject(CoSeoService);
  private readonly clipboard = inject(CoClipboardService);
  private readonly log = inject(CoLoggerService).child('ReportDetailComponent', {
    feature: 'reports',
  });

  readonly reportUrl = 'https://ops.acme.example/reports/q4-summary';

  ngOnInit(): void {
    const publishedAt = Temporal.Now.zonedDateTimeISO('UTC').toString();

    this.seo.update({
      title: 'Reporte Resumen Q4',
      description: 'Métricas operativas y cumplimiento de SLA para el Q4.',
      path: '/reports/q4-summary',
      noIndex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Report',
        name: 'Reporte Resumen Q4',
        datePublished: publishedAt,
      },
    });

    this.log.info('Metadatos SEO del reporte actualizados', { publishedAt });
  }

  async shareReportLink(): Promise<void> {
    const copied = await this.clipboard.copy(this.reportUrl, {
      successMessage: '¡Enlace del reporte copiado!',
      errorMessage: 'No se pudo copiar el enlace. Cópialo manualmente.',
    });

    if (!copied) {
      this.log.warn('Fallo o indisponibilidad al copiar', { url: this.reportUrl });
    }
  }
}
```

### 4. Configuración de `provideCoLogger()` en Producción

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideCoLogger } from '@co-company/angular/services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoLogger({
      service: 'acme-web-portal',
      level: 'info',
    }),
  ],
};
```

Para silenciar logs dinámicamente (por ejemplo en pruebas o rechazo de consentimiento), inyecta `CoLoggerService` y llama a `loggerService.silence()` o `loggerService.setLevel('error')`.

---

## Notas de SSR y Zoneless

- **Prevención de parpadeo de tema:** Durante SSR, `CoThemeService` utiliza `config.defaultPreference ?? 'system'` y omite listeners de `window`/`localStorage`. En navegador sincroniza inmediatamente `data-theme` y `meta[name="color-scheme"]`.
- **Detección de cambios zoneless:** Todo el estado de `CoThemeService` se expone mediante Angular Signals (`preference`, `effectiveTheme`, `isDark`), por lo que las plantillas se actualizan sin `zone.js`.
- **Portapapeles en SSR:** `CoClipboardService.copy()` comprueba `isPlatformBrowser()` y devuelve `false` en servidor sin lanzar errores ni invocar `CO_CLIPBOARD_NOTIFIER`.
- **Ciclo de vida de TransferState:** Invoca `runtimeConfigHandle.injectConfig()` dentro de un contexto de inyección de Angular (inicializador de campo, constructor o `runInInjectionContext`).
