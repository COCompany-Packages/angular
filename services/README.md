# `@co-company/angular/services`

Servicios standalone SSR-safe, fábrica de configuración en tiempo de ejecución con transferencia SSR (`TransferState`) e integración oficial con `@co-company/logger/browser` para gestión de temas visuales, portapapeles, metadatos SEO/JSON-LD y registro estructurado.

```ts
import {
  CoThemeService,
  CoClipboardService,
  CoSeoService,
  createRuntimeConfig,
  CO_LOGGER_CONFIG,
  CO_LOGGER,
  provideCoLogger,
  CoLoggerService,
  type RuntimeConfigHandle,
} from '@co-company/angular/services';
```

---

## 1. `CoThemeService`

- **Tipo:** `@Injectable({ providedIn: 'root' })`
- **DI opcional:** `CO_THEME_CONFIG` (`@co-company/angular`)

Gestiona el esquema de color (`'system' | 'light' | 'dark'`) sincronizado entre `localStorage`, pestañas del navegador (`storage` event), preferencia del sistema operativo (`prefers-color-scheme: dark`), `<meta name="color-scheme">` y el atributo `data-theme` en `<html>`. Al alternar de tema, anima una expansión circular usando **View Transitions API** desde el origen del clic (o usa una transición CSS de respaldo, respetando siempre `prefers-reduced-motion`).

### Señales y métodos públicos

| Miembro | Tipo / Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `preference` | `Signal<ThemePreference>` | `'system'` (o `CO_THEME_CONFIG.defaultPreference`) | Preferencia elegida (`'system' \| 'light' \| 'dark'`). |
| `effectiveTheme` | `Signal<'light' \| 'dark'>` | Según sistema | Tema efectivo actualmente renderizado en pantalla. |
| `isDark` | `Signal<boolean>` | `false` (SSR) | Indica si el tema efectivo actual es `'dark'`. |
| `setPreference(pref, origin?, options?)` | `(pref: ThemePreference, origin?: ThemeTransitionOrigin, options?: { persist?: boolean }) => void` | `persist = true` | Cambia la preferencia, persiste en `localStorage` (borrando la clave en `'system'`) y dispara la transición visual desde `origin` (`{ x, y }`). |
| `toggle(origin?)` | `(origin?: ThemeTransitionOrigin) => void` | Centro del viewport | Alterna entre `'light'` y `'dark'` (si coincide con el tema del sistema, vuelve a `'system'`). |

---

## 2. `CoClipboardService`

- **Tipo:** `@Injectable({ providedIn: 'root' })`
- **DI opcional:** `CO_CLIPBOARD_NOTIFIER` (`@co-company/angular`)

Copia texto al portapapeles de forma segura en navegador usando `navigator.clipboard.writeText()` con respaldo automático a `<textarea>` + `document.execCommand('copy')`, y notifica el resultado si existe un `CO_CLIPBOARD_NOTIFIER` provisto. En SSR devuelve `false` sin lanzar excepciones.

### Métodos públicos

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `copy(text, options?)` | `(text: string, options?: { successMessage?: string; errorMessage?: string }) => Promise<boolean>` | `'Copied to clipboard'` / `'Failed to copy to clipboard'` | Copia `text`, notifica éxito o error y resuelve a `true`/`false`. |

---

## 3. `CoSeoService`

- **Tipo:** `@Injectable({ providedIn: 'root' })`
- **DI opcional:** `CO_SEO_CONFIG` (`@co-company/angular`)

Actualiza de manera declarativa el `<title>`, metaetiquetas `description`, Open Graph (`og:title`, `og:description`, `og:type`, `og:url`), Twitter Card (`twitter:*`), directiva `robots`, `<link rel="canonical">` y datos estructurados `<script type="application/ld+json">`.

### Métodos públicos

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `update(data)` | `(data: SeoMetadata) => void` | `appName = 'C. O. Company'`, `jsonLdScriptId = 'co-json-ld'` | Aplica título (`<title> — <appName>`), etiquetas sociales, enlace canónico (si existen `publicUrl` y `data.path`), `noindex, nofollow` si `data.noIndex` es `true`, y crea/actualiza o elimina el bloque JSON-LD. |

---

## 4. `createRuntimeConfig<T>(name, defaults)`

- **Firma:** `createRuntimeConfig<T extends object>(name: string, defaults: T): RuntimeConfigHandle<T>`
- **Importación:** `@co-company/angular/services`

Fábrica de configuración tipada para aplicaciones SSR + hidratación en cliente. En servidor (`isPlatformServer`), fusiona `defaults` con la configuración inyectada vía `provideServer()` y la almacena automáticamente en Angular `TransferState`; en navegador, hidrata desde `TransferState` sin perder valores por defecto.

### Propiedades y métodos de `RuntimeConfigHandle<T>`

| Miembro | Tipo / Firma | Qué hace |
| --- | --- | --- |
| `token` | `InjectionToken<T>` | Token único `CO_RUNTIME_CONFIG_<name>`. |
| `stateKey` | `StateKey<T>` | Clave `co.runtimeConfig.<name>` usada en `TransferState`. |
| `defaults` | `T` | Valores predeterminados de respaldo. |
| `provideServer(config)` | `(config: T) => Provider` | Devuelve el `Provider` para registrar la configuración real en `app.config.server.ts`. |
| `injectConfig()` | `() => T` | Lee la configuración fusionada (respetando SSR y `TransferState`) dentro de un contexto de inyección. |

---

## 5. Logging estructurado: `CO_LOGGER_CONFIG`, `CO_LOGGER`, `provideCoLogger()` y `CoLoggerService`

Integración oficial con `@co-company/logger/browser` utilizada internamente por componentes como `CoBackgroundTaskService`, `CoFallbackImage` y `CoPipeline`.

### Tokens y proveedor

| Símbolo | Tipo / Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `CO_LOGGER_CONFIG` | `InjectionToken<BrowserLoggerConfig>` | Opcional | Configuración de nivel, nombre de servicio y transportes del logger. |
| `CO_LOGGER` | `InjectionToken<Logger>` | `providedIn: 'root'` (`service: 'angular-app'`) | Instancia compartida de `Logger` lista para inyectar con `inject(CO_LOGGER)`. |
| `provideCoLogger(config?)` | `(config?: BrowserLoggerConfig) => EnvironmentProviders` | `{ service: 'angular-app' }` | Registra un logger personalizado (o silenciado) en el arranque de la aplicación. |

### `CoLoggerService` (`@Injectable({ providedIn: 'root' })`)

| Miembro | Firma | Qué hace |
| --- | --- | --- |
| `logger` | `Logger` | Referencia directa a la instancia inyectada de `CO_LOGGER`. |
| `trace` / `debug` / `info` / `warn` / `error` / `fatal` | `(message: string, meta?: Record<string, unknown>) => void` | Emite entradas estructuradas en cada nivel de severidad. |
| `setLevel(level)` | `(level: LogLevelWithSilent) => void` | Ajusta el nivel mínimo de salida en tiempo de ejecución. |
| `setTransports(transports)` | `(transports: readonly LogTransport[]) => void` | Reemplaza dinámicamente los destinos de salida (consola, HTTP, etc.). |
| `silence()` | `() => void` | Silencia toda la salida del logger (útil en producción o pruebas). |
| `child(module, extra?)` | `(module: string, extra?: Record<string, unknown>) => Logger` | Crea un logger hijo con el campo `module` y metadatos contextuales fijos. |

---

## Ejemplo práctico completo

```ts
import { ApplicationConfig, Component, inject, OnInit } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
import {
  CoClipboardService,
  CoLoggerService,
  CoSeoService,
  CoThemeService,
  createRuntimeConfig,
  provideCoLogger,
} from '@co-company/angular/services';

// 1. Configuración runtime compartida SSR -> Cliente
export interface AppRuntimeEnv {
  readonly apiBaseUrl: string;
  readonly releaseDate: string;
}

export const APP_RUNTIME_CONFIG = createRuntimeConfig<AppRuntimeEnv>('app', {
  apiBaseUrl: '/api',
  releaseDate: Temporal.PlainDate.from('2026-05-01').toString(),
});

// 2. Registro en app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      theme: { storageKey: 'portal-theme', defaultPreference: 'system' },
      seo: { appName: 'Portal C. O.', publicUrl: 'https://portal.example.com' },
    }),
    provideCoLogger({
      service: 'portal-web',
      level: 'info',
    }),
    APP_RUNTIME_CONFIG.provideServer({
      apiBaseUrl: 'https://api.example.com',
      releaseDate: Temporal.Now.plainDateISO().toString(),
    }),
  ],
};

// 3. Consumo desde un componente standalone
@Component({
  selector: 'app-settings-page',
  standalone: true,
  template: `
    <p>Tema activo: {{ theme.effectiveTheme() }}</p>
    <p>API base: {{ env.apiBaseUrl }}</p>
    <button type="button" (click)="theme.toggle()">Cambiar tema</button>
    <button type="button" (click)="copyApiUrl()">Copiar URL API</button>
  `,
})
export class SettingsPageComponent implements OnInit {
  readonly theme = inject(CoThemeService);
  private readonly clipboard = inject(CoClipboardService);
  private readonly seo = inject(CoSeoService);
  private readonly logger = inject(CoLoggerService).child('SettingsPage');
  readonly env = APP_RUNTIME_CONFIG.injectConfig();

  ngOnInit(): void {
    this.seo.update({
      title: 'Configuración',
      description: 'Ajustes de tema y entorno de ejecución.',
      path: '/settings',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Configuración',
      },
    });
    this.logger.info('Página de configuración inicializada', {
      at: Temporal.Now.instant().toString(),
    });
  }

  async copyApiUrl(): Promise<void> {
    await this.clipboard.copy(this.env.apiBaseUrl, {
      successMessage: 'URL copiada correctamente',
    });
  }
}
```
