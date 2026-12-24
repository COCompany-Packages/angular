# `@co-company/angular/interceptors`

Interceptores HTTP funcionales (`HttpInterceptorFn`) compatibles con SSR y utilidades de extracción de errores HTTP para estandarizar cabeceras de trazabilidad, idempotencia, protección CSRF double-submit, multi-tenancy y manejo centralizado de respuestas `401 Unauthorized`.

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

---

## 1. `createApiHeadersInterceptor(options?)`

- **Firma:** `createApiHeadersInterceptor(options?: ApiHeadersInterceptorOptions): HttpInterceptorFn`
- **Importación:** `@co-company/angular/interceptors`

Intercepta todas las solicitudes cuya URL comience por `apiPrefix` (dejando intactas el resto), adjunta `withCredentials`, genera un UUID (`generateUuid` de `@co-company/utils`) para correlación en cada petición y para idempotencia en peticiones `POST`, lee la cookie CSRF en navegador para métodos que mutan estado (excluyendo `GET`, `HEAD` y `OPTIONS`), e inyecta cabeceras de inquilino (*tenant*) dinámicas sin sobrescribir cabeceras ya presentes.

### Opciones (`ApiHeadersInterceptorOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `apiPrefix` | `string` | `'/api'` | Prefijo de URL que debe coincidir con `req.url.startsWith(apiPrefix)` para aplicar el interceptor. |
| `withCredentials` | `boolean` | `true` | Clona la petición con `withCredentials` habilitado para enviar cookies de sesión. |
| `correlationHeader` | `string` | `'X-Correlation-Id'` | Nombre de la cabecera de trazabilidad añadida con UUID si no existe aún. |
| `idempotencyHeader` | `string` | `'Idempotency-Key'` | Nombre de la cabecera añadida automáticamente con UUID en peticiones `POST` si no existe. |
| `csrfCookieName` | `string` | `undefined` | Nombre de la cookie CSRF leída desde `DOCUMENT.cookie` en navegador para peticiones mutadoras. |
| `csrfHeaderName` | `string` | `'X-CSRF-Token'` | Nombre de la cabecera donde se copia el valor de `csrfCookieName`. |
| `resolveTenantHeader` | `(req: HttpRequest<unknown>) => { name: string; value: string } \| null` | `undefined` | Resolvedor opcional para inyectar cabeceras multi-tenant (por ejemplo `X-Tenant-Id`). |

---

## 2. `createUnauthorizedInterceptor(options?)`

- **Firma:** `createUnauthorizedInterceptor(options?: UnauthorizedInterceptorOptions): HttpInterceptorFn`
- **Importación:** `@co-company/angular/interceptors`

Captura respuestas `HttpErrorResponse` con estado `401` únicamente en plataforma navegador (`isPlatformBrowser`), verifica si la URL está excluida en `excludeUrlPatterns`, ejecuta el callback opcional `onUnauthorized`, redirige a `loginRoute` preservando `?returnUrl=<router.url>` (evitando bucles si ya se está en `loginRoute`) y siempre relanza el error original en el observable.

### Opciones (`UnauthorizedInterceptorOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `loginRoute` | `string` | `'/auth/login'` | Ruta de inicio de sesión a la que redirige ante un error `401`. |
| `excludeUrlPatterns` | `readonly (string \| RegExp)[]` | `[]` | Subcadenas o expresiones regulares de URLs que no deben disparar redirección automática (ej. `'/api/auth/login'`, `'/api/auth/refresh'`). |
| `onUnauthorized` | `(req: HttpRequest<unknown>, err: HttpErrorResponse) => void` | `undefined` | Hook ejecutado justo antes de navegar a `loginRoute` (útil para limpiar estado local o mostrar un toast). |

---

## 3. `extractHttpErrorMessage(err, options?)`

- **Firma:** `extractHttpErrorMessage(err: unknown, options?: ExtractHttpErrorOptions): string`
- **Importación:** `@co-company/angular/interceptors`

Normaliza errores de Angular `HttpErrorResponse`, instancias `Error` o valores desconocidos en un mensaje limpio listo para mostrar al usuario, ignorando cuerpos HTML crudos (como páginas de error de proxy que empiezan por `<`).

Orden de resolución:
1. `err.error.message` (si `err.error` es objeto con `message` no vacío).
2. `err.error` (si es cadena no vacía y no comienza con `<`).
3. `options.statusMessages?.[err.status]` o mensajes integrados para `0` (sin conexión), `413` (archivo demasiado grande) y `429` (demasiadas peticiones).
4. `err.message` (o `Error.message` para errores no-HTTP).
5. `options.fallback`.

### Opciones (`ExtractHttpErrorOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `fallback` | `string` | `'An unexpected error occurred.'` | Mensaje de respaldo cuando no puede extraerse ninguno más específico. |
| `statusMessages` | `Readonly<Record<number, string>>` | `{ 0, 413, 429 }` integrados | Mapa de mensajes personalizados por código de estado HTTP. |

---

## Ejemplo práctico completo

```ts
import { ApplicationConfig, Component, inject } from '@angular/core';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  createApiHeadersInterceptor,
  createUnauthorizedInterceptor,
  extractHttpErrorMessage,
} from '@co-company/angular/interceptors';
import { CoToastService } from '@co-company/angular/components/toast';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        // 1. Inyecta correlación, idempotencia en POST, cookie CSRF y tenant en /api/*
        createApiHeadersInterceptor({
          apiPrefix: '/api',
          withCredentials: true,
          correlationHeader: 'X-Correlation-Id',
          idempotencyHeader: 'Idempotency-Key',
          csrfCookieName: 'XSRF-TOKEN',
          csrfHeaderName: 'X-XSRF-TOKEN',
          resolveTenantHeader: () => ({ name: 'X-Tenant-Id', value: 'co-latam' }),
        }),

        // 2. Redirige al login en 401 excluyendo endpoints públicos de auth
        createUnauthorizedInterceptor({
          loginRoute: '/auth/login',
          excludeUrlPatterns: ['/api/auth/login', /^\/api\/public\//],
          onUnauthorized: (_req, err) => {
            console.warn('Sesión expirada:', err.status, Temporal.Now.instant().toString());
          },
        }),
      ]),
    ),
  ],
};

@Component({
  selector: 'app-orders-loader',
  standalone: true,
  template: `<button type="button" (click)="loadOrders()">Cargar pedidos</button>`,
})
export class OrdersLoaderComponent {
  private readonly http = inject(HttpClient);
  private readonly toast = inject(CoToastService);

  loadOrders(): void {
    this.http.get('/api/orders').subscribe({
      error: (err) => {
        const message = extractHttpErrorMessage(err, {
          fallback: 'No fue posible consultar los pedidos.',
          statusMessages: {
            403: 'No tienes permisos para consultar pedidos.',
            503: 'El servicio de pedidos está en mantenimiento.',
          },
        });
        this.toast.simple(message, 'error');
      },
    });
  }
}
```
