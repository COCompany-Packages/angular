# `@co-company/angular` — Tokens de Inyección de Dependencias (`src/tokens`)

Tokens de inyección (`InjectionToken`) e interfaces de configuración global exportados desde la raíz `@co-company/angular`, junto con el helper `provideCoAngular()` para configurar el paquete de forma declarativa durante el arranque de la aplicación (`app.config.ts`).

```ts
import {
  CO_THEME_CONFIG,
  CO_SEO_CONFIG,
  CO_FORM_ERROR_MESSAGES,
  CO_TABLE_PREFERENCES,
  CO_CLIPBOARD_NOTIFIER,
  provideCoAngular,
  type CoThemeConfig,
  type CoSeoConfig,
  type CoTablePreferencesAdapter,
  type CoClipboardNotifier,
  type CoAngularProviderOptions,
} from '@co-company/angular';
```

---

## Tokens exportados

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `CO_THEME_CONFIG` | `InjectionToken<CoThemeConfig>` | Opcional (`null`) | Configura `CoThemeService`: clave de persistencia en `localStorage`, clases CSS de transición de tema y preferencia inicial (`'system' \| 'light' \| 'dark'`). |
| `CO_SEO_CONFIG` | `InjectionToken<CoSeoConfig>` | Opcional (`null`) | Configura `CoSeoService`: nombre de la aplicación (`appName`), URL pública canónica (`publicUrl`) e ID del script JSON-LD (`jsonLdScriptId`). |
| `CO_FORM_ERROR_MESSAGES` | `InjectionToken<ErrorMessages>` | Opcional (`null`) | Sobrescribe o amplía los mensajes de error de validación usados por `createControlErrorSignal` y todos los componentes de `@co-company/angular/forms`. |
| `CO_TABLE_PREFERENCES` | `InjectionToken<CoTablePreferencesAdapter>` | Opcional (`null`) | Adaptador inyectado en `CoTable` para leer y guardar el tamaño de página elegido por el usuario (por ejemplo en `localStorage` o preferencias de perfil). |
| `CO_CLIPBOARD_NOTIFIER` | `InjectionToken<CoClipboardNotifier>` | Opcional (`null`) | Notificador usado por `CoClipboardService` (y por `CoCopyButton`) para mostrar feedback visual (por ejemplo conectándola a `CoToastService`). |

---

## Interfaces de configuración

### `CoThemeConfig`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `storageKey` | `string` | `'co-color-scheme'` | Clave en `localStorage` donde se guarda la preferencia de tema del usuario. |
| `transitionClass` | `string` | `'co-theme-transitioning'` | Clase CSS aplicada a `:root` durante View Transitions API. |
| `fallbackClass` | `string` | `'co-theme-fallback-transition'` | Clase CSS de respaldo cuando View Transitions API no está disponible. |
| `defaultPreference` | `ThemePreference` (`'system' \| 'light' \| 'dark'`) | `'system'` | Tema predeterminado cuando no existe preferencia almacenada. |

### `CoSeoConfig`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `appName` | `string` | *(requerido)* | Nombre de marca añadido a los títulos de página gestionados por `CoSeoService`. |
| `publicUrl` | `string` | `undefined` | Origen público base (ej. `'https://app.example.com'`) para generar enlaces canónicos y URLs Open Graph. |
| `jsonLdScriptId` | `string` | `'co-json-ld'` | Atributo `id` del bloque `<script type="application/ld+json">` gestionado en el `<head>`. |

### `CoTablePreferencesAdapter`

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `getPageSize()` | `() => number \| undefined` | — | Devuelve el último tamaño de página guardado para inicializar `CoTable`. |
| `setPageSize(size)` | `(size: number) => void` | — | Persiste el tamaño de página cada vez que el usuario cambia el paginador en `CoTable`. |

### `CoClipboardNotifier`

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `notify(message, variant)` | `(message: string, variant: ToastVariant) => void` | — | Recibe notificaciones de éxito o error al copiar al portapapeles. |

---

## Función helper `provideCoAngular(options)`

- **Firma:** `provideCoAngular(options?: CoAngularProviderOptions): EnvironmentProviders`
- **Importación:** `@co-company/angular`

Registra en un solo llamado todos los tokens de configuración indicados en `CoAngularProviderOptions`.

| Propiedad de `CoAngularProviderOptions` | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `theme` | `CoThemeConfig` | `undefined` | Provee `CO_THEME_CONFIG`. |
| `seo` | `CoSeoConfig` | `undefined` | Provee `CO_SEO_CONFIG`. |
| `formErrorMessages` | `ErrorMessages` | `undefined` | Provee `CO_FORM_ERROR_MESSAGES`. |
| `tablePreferences` | `CoTablePreferencesAdapter` | `undefined` | Provee `CO_TABLE_PREFERENCES`. |
| `clipboardNotifier` | `CoClipboardNotifier` | `undefined` | Provee `CO_CLIPBOARD_NOTIFIER`. |

---

## Ejemplo práctico completo

```ts
import { ApplicationConfig, inject } from '@angular/core';
import { provideCoAngular, CO_CLIPBOARD_NOTIFIER } from '@co-company/angular';
import { CoToastService } from '@co-company/angular/components/toast';

export const appConfig: ApplicationConfig = {
  providers: [
    // Configuración centralizada de tokens de @co-company/angular
    provideCoAngular({
      theme: {
        storageKey: 'mi-app-theme',
        defaultPreference: 'system',
      },
      seo: {
        appName: 'Portal Corporativo',
        publicUrl: 'https://portal.example.com',
        jsonLdScriptId: 'portal-jsonld',
      },
      formErrorMessages: {
        required: 'Este campo es obligatorio.',
        email: 'Ingresa un correo electrónico válido.',
        minlength: (err) => `Mínimo ${err['requiredLength']} caracteres.`,
      },
      tablePreferences: {
        getPageSize: () => {
          const raw = Number(globalThis.localStorage?.getItem('mi-app-page-size'));
          return Number.isFinite(raw) && raw > 0 ? raw : undefined;
        },
        setPageSize: (size) => {
          globalThis.localStorage?.setItem('mi-app-page-size', String(size));
        },
      },
    }),

    // Conecta el notificador del portapapeles directamente con CoToastService
    {
      provide: CO_CLIPBOARD_NOTIFIER,
      useFactory: () => {
        const toast = inject(CoToastService);
        return {
          notify: (message, variant) => toast.simple(message, variant),
        };
      },
    },
  ],
};
```
