> **Idioma:** [English](./interceptors.md) | **Español** · [README del paquete](../../README.es.md)

# Interceptors (`@co-company/angular/interceptors`)

Interceptores HTTP funcionales de Angular (`HttpInterceptorFn`) seguros para SSR y una utilidad de extracción de mensajes de error para estandarizar IDs de correlación, claves de idempotencia en `POST`, cabeceras CSRF double-submit, inyección multi-tenant, redirecciones `401 Unauthorized` y mensajes de error legibles para el usuario.

```ts
import {
  createApiHeadersInterceptor,
  createUnauthorizedInterceptor,
  extractHttpErrorMessage,
  type ApiHeadersInterceptorOptions,
  type UnauthorizedInterceptorOptions,
  type ExtractHttpErrorOptions,
} from '@co-company/angular/interceptors';
```

## Resumen y cuándo usarlo

Registra estos interceptores mediante `provideHttpClient(withInterceptors([...]))` en el `ApplicationConfig` de tu aplicación Angular (o proveedores de funcionalidad) e invoca `extractHttpErrorMessage()` donde muestres errores de API al usuario:

- **`createApiHeadersInterceptor`** — Coincide con peticiones cuya URL inicia con `apiPrefix` (por defecto `'/api'`), habilita credenciales, adjunta UUID de correlación e idempotencia en `POST`, reenvía una cabecera de cookie CSRF en peticiones mutadoras del navegador e inyecta opcionalmente una cabecera multi-tenant dinámica.
- **`createUnauthorizedInterceptor`** — Intercepta respuestas `HttpErrorResponse` con estado `401` únicamente en el navegador (omitiendo SSR y patrones excluidos), ejecuta un hook opcional de limpieza, redirige a `loginRoute?returnUrl=<urlActual>` sin bucles y siempre relanza el error original.
- **`extractHttpErrorMessage`** — Normaliza `HttpErrorResponse`, `Error` o cualquier valor desconocido en un mensaje limpio para el usuario, descartando páginas de error HTML crudas de proxies o gateways.

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Firma |
| --- | --- | --- |
| `ExtractHttpErrorOptions` | `interface` | Opciones para `extractHttpErrorMessage` |
| `extractHttpErrorMessage` | `function` | `(err: unknown, options?: ExtractHttpErrorOptions) => string` |
| `ApiHeadersInterceptorOptions` | `interface` | Opciones para `createApiHeadersInterceptor` |
| `createApiHeadersInterceptor` | `function` | `(options?: ApiHeadersInterceptorOptions) => HttpInterceptorFn` |
| `UnauthorizedInterceptorOptions` | `interface` | Opciones para `createUnauthorizedInterceptor` |
| `createUnauthorizedInterceptor` | `function` | `(options?: UnauthorizedInterceptorOptions) => HttpInterceptorFn` |

### `ExtractHttpErrorOptions` y `extractHttpErrorMessage(err, options?)`

```ts
export interface ExtractHttpErrorOptions {
  readonly fallback?: string;
  readonly statusMessages?: Readonly<Record<number, string>>;
}

export function extractHttpErrorMessage(
  err: unknown,
  options: ExtractHttpErrorOptions = {},
): string
```

| Opción | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `fallback` | `string` | No | `'An unexpected error occurred.'` | Mensaje retornado cuando no se puede extraer uno más específico. |
| `statusMessages` | `Readonly<Record<number, string>>` | No | Mensajes integrados para `0`, `413`, `429` | Sobrescrituras personalizadas por código de estado HTTP evaluadas antes de los valores integrados. |

**Mensajes integrados por defecto:**

| Estado | Mensaje por defecto |
| --- | --- |
| `0` | `'Unable to reach the server. Please check your network connection.'` |
| `413` | `'The uploaded file or request payload exceeds the maximum allowed size.'` |
| `429` | `'Too many requests. Please try again in a moment.'` |

**Orden de resolución:**
1. Si `err` es una instancia de `HttpErrorResponse`:
   1. `err.error.message.trim()` cuando `err.error` es un objeto no nulo con propiedad `message` string no vacía.
   2. `err.error.trim()` cuando `err.error` es una cadena no vacía que **no** comienza con `'<'` (filtra páginas HTML crudas de proxy).
   3. `options.statusMessages?.[err.status]` o el mensaje integrado para los estados `0`, `413` o `429`.
   4. `err.message` cuando tiene valor.
2. Si no, si `err instanceof Error` y `err.message.trim()` no está vacío, retorna `err.message.trim()`.
3. De lo contrario retorna `options.fallback` (`'An unexpected error occurred.'`).

**Errores lanzados:** Ninguno.

### `ApiHeadersInterceptorOptions` y `createApiHeadersInterceptor(options?)`

```ts
export interface ApiHeadersInterceptorOptions {
  readonly apiPrefix?: string;
  readonly withCredentials?: boolean;
  readonly correlationHeader?: string;
  readonly idempotencyHeader?: string;
  readonly csrfCookieName?: string;
  readonly csrfHeaderName?: string;
  readonly resolveTenantHeader?: (
    req: HttpRequest<unknown>,
  ) => { readonly name: string; readonly value: string } | null;
}

export function createApiHeadersInterceptor(
  options: ApiHeadersInterceptorOptions = {},
): HttpInterceptorFn
```

| Opción | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `apiPrefix` | `string` | No | `'/api'` | Las peticiones donde `req.url.startsWith(apiPrefix)` es `false` continúan intactas. |
| `withCredentials` | `boolean` | No | `true` | Valor aplicado en `req.clone({ withCredentials, setHeaders })`. |
| `correlationHeader` | `string` | No | `'X-Correlation-Id'` | Cabecera asignada a un nuevo UUIDv4 RFC 4122 con `generateUuid()` de `@co-company/utils` si no existe aún. |
| `idempotencyHeader` | `string` | No | `'Idempotency-Key'` | Cabecera asignada a un UUIDv4 con `generateUuid()` en peticiones donde `req.method === 'POST'` y no existe la cabecera. |
| `csrfCookieName` | `string` | No | `undefined` | Nombre de la cookie leída desde `DOCUMENT.cookie` (solo navegador) para protección CSRF double-submit en métodos distintos de `GET`, `HEAD` y `OPTIONS`. |
| `csrfHeaderName` | `string` | No | `'X-CSRF-Token'` | Cabecera rellenada con el valor decodificado de `csrfCookieName` cuando existe y no está ya definida. |
| `resolveTenantHeader` | `(req: HttpRequest<unknown>) => { readonly name: string; readonly value: string } \| null` | No | `undefined` | Resolvedor opcional que devuelve una cabecera dinámica de *tenant* (o `null` para omitirla). Nunca sobrescribe una cabecera ya existente con el mismo nombre. |

**Comportamiento y notas de SSR:**
- Utiliza `inject(PLATFORM_ID)` e `inject(DOCUMENT)`.
- Las cabeceras ya presentes en `req` nunca se sobrescriben (`!req.headers.has(...)`).
- La generación de UUID usa `generateUuid()` de `@co-company/utils`, seguro en navegador, SSR y Node.js.
- La lectura de cookie solo ocurre cuando `options.csrfCookieName` está definido **y** `isPlatformBrowser(platformId)` es `true`, convirtiendo `req.method` a mayúsculas para excluir `'GET'`, `'HEAD'` y `'OPTIONS'`.
- **Errores lanzados:** El interceptor no lanza errores de forma explícita. Sin embargo, la decodificación de cookies usa `decodeURIComponent(...)`, por lo que una cookie CSRF mal codificada puede lanzar `URIError`. Cualquier excepción lanzada por `resolveTenantHeader(req)` también se propaga.

### `UnauthorizedInterceptorOptions` y `createUnauthorizedInterceptor(options?)`

```ts
export interface UnauthorizedInterceptorOptions {
  readonly loginRoute?: string;
  readonly excludeUrlPatterns?: readonly (string | RegExp)[];
  readonly onUnauthorized?: (req: HttpRequest<unknown>, err: HttpErrorResponse) => void;
}

export function createUnauthorizedInterceptor(
  options: UnauthorizedInterceptorOptions = {},
): HttpInterceptorFn
```

| Opción | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `loginRoute` | `string` | No | `'/auth/login'` | Ruta de destino ante respuestas `401`. |
| `excludeUrlPatterns` | `readonly (string \| RegExp)[]` | No | `[]` | Patrones de URL excluidos de `onUnauthorized` y de la redirección. Las cadenas usan `req.url.includes(pattern)`; las expresiones regulares usan `pattern.test(req.url)`. |
| `onUnauthorized` | `(req: HttpRequest<unknown>, err: HttpErrorResponse) => void` | No | `undefined` | Callback opcional invocado justo antes de navegar a `loginRoute` (útil para limpiar estado local o registrar el evento). |

**Comportamiento y notas de SSR:**
- Utiliza `inject(PLATFORM_ID)` e `inject(Router)`.
- Solo actúa cuando `error instanceof HttpErrorResponse && error.status === 401 && isPlatformBrowser(platformId)`.
- Durante SSR (`!isPlatformBrowser`), los errores `401` simplemente se relanzan sin ejecutar `onUnauthorized` ni navegación de navegador.
- Protección contra bucles de redirección: invoca `router.navigate([loginRoute], { queryParams: { returnUrl: currentUrl } })` solo cuando `!router.url.startsWith(loginRoute)`.
- Siempre relanza el error original mediante `throwError(() => error)` para que los suscriptores lo reciban intacto.
- **Errores lanzados:** Relanza sin cambios el error interceptado en el flujo observable.

## Ejemplos

### 1. Inicio rápido — Composición de ambos interceptores en `app.config.ts`

```ts
import type { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  createApiHeadersInterceptor,
  createUnauthorizedInterceptor,
} from '@co-company/angular/interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        // 1. Adjunta correlación, idempotencia en POST y CSRF en /api/*
        createApiHeadersInterceptor({
          apiPrefix: '/api',
          withCredentials: true,
          csrfCookieName: 'XSRF-TOKEN',
          csrfHeaderName: 'X-XSRF-TOKEN',
        }),
        // 2. Redirige al login ante 401 (solo navegador), excluyendo rutas de auth
        createUnauthorizedInterceptor({
          loginRoute: '/auth/login',
          excludeUrlPatterns: ['/api/auth/login', '/api/auth/refresh', /^\/api\/public\//],
        }),
      ]),
    ),
  ],
};
```

### 2. Cabecera multi-tenant dinámica y limpieza en `onUnauthorized`

```ts
import { inject, type ApplicationConfig } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  createApiHeadersInterceptor,
  createUnauthorizedInterceptor,
} from '@co-company/angular/interceptors';
import { TenantContextService } from './tenant-context.service';
import { SessionStore } from './session.store';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        createApiHeadersInterceptor({
          apiPrefix: '/api/v2',
          correlationHeader: 'X-Request-Id',
          idempotencyHeader: 'X-Idempotency-Key',
          // Se ejecuta dentro del contexto de inyección del interceptor
          resolveTenantHeader: (req) => {
            if (req.url.startsWith('/api/v2/global/')) {
              return null; // Omite la cabecera de tenant en endpoints globales
            }
            const tenantId = inject(TenantContextService).activeTenantId();
            return tenantId ? { name: 'X-Tenant-Id', value: tenantId } : null;
          },
        }),
        createUnauthorizedInterceptor({
          loginRoute: '/auth/login',
          excludeUrlPatterns: ['/api/v2/auth/login'],
          onUnauthorized: (req, err) => {
            inject(SessionStore).clear();
            console.warn(
              `[auth] ${err.status} en ${req.url} (${Temporal.Now.instant().toString()})`,
            );
          },
        }),
      ]),
    ),
  ],
};
```

### 3. Extracción de errores con mensajes personalizados por estado

`extractHttpErrorMessage()` gestiona respuestas JSON con `{ message }`, texto plano, páginas HTML de gateway, fallos de red (`status: 0`), instancias `Error` y valores desconocidos:

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { extractHttpErrorMessage } from '@co-company/angular/interceptors';

@Component({
  selector: 'app-invoice-uploader',
  standalone: true,
  template: `
    <button type="button" (click)="submitInvoice()">Subir factura</button>
    @if (errorMessage(); as msg) {
      <p role="alert">{{ msg }}</p>
    }
  `,
})
export class InvoiceUploaderComponent {
  private readonly http = inject(HttpClient);
  readonly errorMessage = signal<string | null>(null);

  submitInvoice(): void {
    this.errorMessage.set(null);
    this.http.post('/api/invoices', { createdAt: Temporal.Now.instant().toString() }).subscribe({
      error: (err: unknown) => {
        this.errorMessage.set(
          extractHttpErrorMessage(err, {
            fallback: 'No fue posible subir la factura. Inténtalo nuevamente.',
            statusMessages: {
              403: 'No tienes permisos para subir facturas.',
              503: 'El servicio de facturación no está disponible temporalmente.',
            },
          }),
        );
      },
    });
  }
}
```

### 4. Conservación de cabeceras de idempotencia o correlación enviadas por el llamador

Como `createApiHeadersInterceptor` verifica `!req.headers.has(...)` antes de generar cabeceras, puedes enviar una clave determinista al reintentar una petición `POST`:

```ts
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject } from '@angular/core';
import type { Observable } from 'rxjs';

export function createPayment(
  http: HttpClient = inject(HttpClient),
  attemptKey: string,
  amountCents: number,
): Observable<{ readonly id: string }> {
  const headers = new HttpHeaders({
    // Se preserva tal cual en createApiHeadersInterceptor (no se reemplaza por un UUID aleatorio)
    'Idempotency-Key': attemptKey,
  });

  return http.post<{ readonly id: string }>(
    '/api/payments',
    { amountCents, requestedAt: Temporal.Now.instant().toString() },
    { headers },
  );
}
```
