> **Idioma:** [English](./guards.md) | **Español** · [README del paquete](../../README.es.md)

# Guards (`@co-company/angular/guards`)

Fábricas funcionales de guardas de rutas Angular (`CanActivateFn`) agnósticas del proveedor de autenticación que devuelven redirecciones nativas `UrlTree` de `@angular/router` para rutas protegidas, páginas exclusivas para invitados y control de acceso basado en roles.

```ts
import {
  createAuthGuard,
  createGuestGuard,
  createRoleGuard,
  type AuthGuardOptions,
  type GuestGuardOptions,
  type RoleGuardOptions,
} from '@co-company/angular/guards';
```

## Resumen y cuándo usarlo

Usa estas fábricas al definir `Routes` con `@angular/router` para que todos los guardas compartan un comportamiento uniforme de redirección y `returnUrl` sin acoplarse a un proveedor de identidad concreto (OIDC, cookies JWT, Firebase, sesiones propias, etc.):

- **`createAuthGuard`** — Protege rutas privadas; redirige a los usuarios no autenticados a `loginRoute` con el parámetro opcional `?returnUrl=<rutaIntentada>`.
- **`createGuestGuard`** — Restringe páginas públicas de acceso (inicio de sesión, registro, recuperación de contraseña) a usuarios no autenticados; redirige a los usuarios con sesión activa a `authenticatedRedirectRoute`.
- **`createRoleGuard<TRole>`** — Valida primero la autenticación (redirigiendo a `loginRoute?returnUrl=<rutaIntentada>`) y luego comprueba los roles mediante `hasRole(allowedRoles)` (redirigiendo a los usuarios sin permisos a `forbiddenRoute`).

Las tres fábricas devuelven `CanActivateFn` estándar de Angular que retornan `Promise<boolean | UrlTree>` (porque la función interna es `async`), compatibles con rutas standalone, carga perezosa (*lazy loading*), SSR y modo zoneless.

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Firma |
| --- | --- | --- |
| `AuthGuardOptions` | `interface` | Opciones para `createAuthGuard` |
| `createAuthGuard` | `function` | `(options: AuthGuardOptions) => CanActivateFn` |
| `GuestGuardOptions` | `interface` | Opciones para `createGuestGuard` |
| `createGuestGuard` | `function` | `(options: GuestGuardOptions) => CanActivateFn` |
| `RoleGuardOptions<TRole extends string = string>` | `interface` | Opciones para `createRoleGuard` |
| `createRoleGuard` | `function` | `<TRole extends string = string>(allowedRoles: readonly TRole[], options: RoleGuardOptions<TRole>) => CanActivateFn` |

### `AuthGuardOptions` y `createAuthGuard(options)`

```ts
export interface AuthGuardOptions {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly loginRoute?: string;
  readonly includeReturnUrl?: boolean;
}

export function createAuthGuard(options: AuthGuardOptions): CanActivateFn
```

| Propiedad | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `isAuthenticated` | `() => boolean \| Promise<boolean>` | Sí | — | Función síncrona o asíncrona que retorna `true` si la sesión está autenticada. Se ejecuta dentro del contexto de inyección de Angular hasta su primer `await`. |
| `loginRoute` | `string` | No | `'/auth/login'` | Ruta enviada a `router.createUrlTree([loginRoute], ...)` para usuarios no autenticados. |
| `includeReturnUrl` | `boolean` | No | `true` | Cuando es `true`, adjunta `queryParams: { returnUrl: state.url }`; cuando es `false`, pasa `queryParams: undefined`. |

**Valor de retorno y comportamiento:**
- Retorna `CanActivateFn`. Al activarse:
  - Inyecta `Router`.
  - Espera (`await`) `options.isAuthenticated()`.
  - Retorna `true` si es verdadero; en caso contrario retorna un `UrlTree` hacia `loginRoute` (con `returnUrl` opcional).
- **Errores lanzados:** Ninguno de forma directa. Cualquier excepción síncrona o promesa rechazada en `options.isAuthenticated()` se propaga al Router de Angular.

### `GuestGuardOptions` y `createGuestGuard(options)`

```ts
export interface GuestGuardOptions {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly authenticatedRedirectRoute?: string;
}

export function createGuestGuard(options: GuestGuardOptions): CanActivateFn
```

| Propiedad | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `isAuthenticated` | `() => boolean \| Promise<boolean>` | Sí | — | Función síncrona o asíncrona que retorna `true` si ya existe una sesión activa. Se ejecuta dentro del contexto de inyección de Angular hasta su primer `await`. |
| `authenticatedRedirectRoute` | `string` | No | `'/dashboard'` | Ruta destino enviada a `router.createUrlTree([redirectRoute])` cuando el usuario ya está autenticado. |

**Valor de retorno y comportamiento:**
- Retorna `CanActivateFn`. Al activarse:
  - Inyecta `Router`.
  - Espera (`await`) `options.isAuthenticated()`.
  - Retorna `router.createUrlTree([authenticatedRedirectRoute])` si está autenticado; de lo contrario retorna `true`.
- **Errores lanzados:** Ninguno de forma directa. Las excepciones o rechazos en `options.isAuthenticated()` se propagan al Router.

### `RoleGuardOptions<TRole>` y `createRoleGuard<TRole>(allowedRoles, options)`

```ts
export interface RoleGuardOptions<TRole extends string = string> {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly hasRole: (allowedRoles: readonly TRole[]) => boolean | Promise<boolean>;
  readonly loginRoute?: string;
  readonly forbiddenRoute?: string;
}

export function createRoleGuard<TRole extends string = string>(
  allowedRoles: readonly TRole[],
  options: RoleGuardOptions<TRole>,
): CanActivateFn
```

| Parámetro / Opción | Tipo | Requerida | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `allowedRoles` *(parámetro 1)* | `readonly TRole[]` | Sí | — | Lista de roles permitidos para activar la ruta. Se pasa directamente a `options.hasRole(allowedRoles)`. |
| `options.isAuthenticated` | `() => boolean \| Promise<boolean>` | Sí | — | Verifica si el usuario tiene una sesión autenticada. Se ejecuta dentro del contexto de inyección de Angular hasta su primer `await`. |
| `options.hasRole` | `(allowedRoles: readonly TRole[]) => boolean \| Promise<boolean>` | Sí | — | Verifica si el usuario autenticado posee alguno de los roles de `allowedRoles`. |
| `options.loginRoute` | `string` | No | `'/auth/login'` | Destino de redirección cuando no hay sesión. Siempre incluye `queryParams: { returnUrl: state.url }`. |
| `options.forbiddenRoute` | `string` | No | `'/'` | Destino de redirección cuando está autenticado pero `hasRole(allowedRoles)` retorna `false`. |

**Valor de retorno y comportamiento:**
- Retorna `CanActivateFn`. Al activarse:
  1. Inyecta `Router`.
  2. Espera `options.isAuthenticated()`. Si es `false`, retorna `router.createUrlTree([loginRoute], { queryParams: { returnUrl: state.url } })` (siempre incluye `returnUrl`).
  3. Espera `options.hasRole(allowedRoles)`. Si es `false`, retorna `router.createUrlTree([forbiddenRoute])`; de lo contrario retorna `true`.
- **Errores lanzados:** Ninguno de forma directa. Las excepciones o rechazos en `isAuthenticated()` o `hasRole()` se propagan al Router.

> **Advertencia importante sobre el contexto de inyección en Angular:** En `createRoleGuard`, `options.hasRole(allowedRoles)` se ejecuta **después** de `await options.isAuthenticated()`, fuera del contexto síncrono de inyección de Angular. **No** llames a `inject(...)` dentro de `hasRole`, ya que lanzará `NG0203`. Envuelve `createRoleGuard` en una `CanActivateFn` que capture los servicios con `inject(...)` antes de invocarlo, o lee el estado desde un store o referencia capturada previamente.

## Ejemplos

### 1. Inicio rápido — Protección entre archivos (`auth.guards.ts` y `app.routes.ts`)

```ts
// auth.guards.ts
import { inject } from '@angular/core';
import {
  createAuthGuard,
  createGuestGuard,
} from '@co-company/angular/guards';
import { SessionService } from './session.service';

export const requireAuthGuard = createAuthGuard({
  isAuthenticated: () => inject(SessionService).isAuthenticated(),
  loginRoute: '/auth/login',
  includeReturnUrl: true,
});

export const guestOnlyGuard = createGuestGuard({
  isAuthenticated: () => inject(SessionService).isAuthenticated(),
  authenticatedRedirectRoute: '/workspace',
});
```

```ts
// app.routes.ts
import type { Routes } from '@angular/router';
import { guestOnlyGuard, requireAuthGuard } from './auth.guards';

export const appRoutes: Routes = [
  {
    path: 'auth/login',
    canActivate: [guestOnlyGuard],
    loadComponent: () => import('./login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'workspace',
    canActivate: [requireAuthGuard],
    loadComponent: () => import('./workspace.component').then((m) => m.WorkspaceComponent),
  },
];
```

### 2. Guarda de roles tipado evitando `NG0203` tras `await`

Como `hasRole` se ejecuta después de `await options.isAuthenticated()`, captura los servicios inyectados **antes** de delegar en `createRoleGuard`:

```ts
import { inject } from '@angular/core';
import type { CanActivateFn, Routes } from '@angular/router';
import { createRoleGuard } from '@co-company/angular/guards';
import { SessionService } from './session.service';

export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer';

export function requireRoles(allowedRoles: readonly WorkspaceRole[]): CanActivateFn {
  return (route, state) => {
    // Captura SessionService síncronamente dentro del contexto de inyección
    const session = inject(SessionService);

    const guard = createRoleGuard<WorkspaceRole>(allowedRoles, {
      isAuthenticated: () => session.verifySession(),
      // Seguro después de await porque `session` ya fue capturado arriba
      hasRole: (roles) => roles.some((role) => session.roles().includes(role)),
      loginRoute: '/auth/login',
      forbiddenRoute: '/sin-acceso',
    });

    return guard(route, state);
  };
}

export const adminRoutes: Routes = [
  {
    path: 'configuracion/facturacion',
    canActivate: [requireRoles(['owner', 'admin'])],
    loadComponent: () => import('./billing.component').then((m) => m.BillingComponent),
  },
  {
    path: 'contenido/revision',
    canActivate: [requireRoles(['owner', 'admin', 'editor'])],
    loadComponent: () => import('./review.component').then((m) => m.ReviewComponent),
  },
];
```

### 3. Verificación asíncrona de expiración con `Temporal` y manejo de errores

Cuando `isAuthenticated()` realiza una petición de red o valida un token, captura los errores para fallar de forma segura (retornando `false`) en lugar de interrumpir la navegación con un rechazo no controlado:

```ts
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { createAuthGuard } from '@co-company/angular/guards';

interface SessionStatusDto {
  readonly active: boolean;
  readonly expiresAt: string;
}

export const verifiedSessionGuard = createAuthGuard({
  isAuthenticated: async () => {
    const http = inject(HttpClient);
    try {
      const status = await firstValueFrom(http.get<SessionStatusDto>('/api/auth/session'));
      if (!status.active) {
        return false;
      }
      // Comparación de instantes UTC usando TC39 Temporal (sin Date heredado)
      const expiresAt = Temporal.Instant.from(status.expiresAt);
      return Temporal.Instant.compare(expiresAt, Temporal.Now.instant()) > 0;
    } catch {
      // Cierra el acceso ante errores de red o 401 y redirige al login
      return false;
    }
  },
  loginRoute: '/auth/login',
  includeReturnUrl: true,
});
```

> **Nota:** `inject(HttpClient)` se ejecuta **antes** del primer `await` dentro de `isAuthenticated()`, por lo que el contexto de inyección de Angular sigue activo.

### 4. Deshabilitar `returnUrl` y consideraciones de SSR

En flujos sensibles al cierre de sesión o confirmaciones efímeras donde no conviene volver a la URL intentada, establece `includeReturnUrl: false`:

```ts
import { inject } from '@angular/core';
import { createAuthGuard } from '@co-company/angular/guards';
import { SessionService } from './session.service';

export const freshLoginGuard = createAuthGuard({
  isAuthenticated: () => inject(SessionService).isAuthenticated(),
  loginRoute: '/auth/login',
  includeReturnUrl: false, // Redirige limpio a /auth/login sin ?returnUrl=...
});
```

**Notas de SSR y zoneless:**
- `router.createUrlTree(...)` es totalmente seguro en SSR y funciona tanto en renderizado en servidor como en hidratación en navegador sin manipular `window.location`.
- En SSR, asegúrate de que `isAuthenticated()` no lea `localStorage` ni `window` directamente sin comprobar `isPlatformBrowser(inject(PLATFORM_ID))`.
- Retornar un `UrlTree` desde `CanActivateFn` funciona de forma nativa con el ciclo de vida del router en aplicaciones zoneless.
