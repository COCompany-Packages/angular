# `@co-company/angular/guards`

Fábricas funcionales de guardas de rutas Angular (`CanActivateFn`) agnósticas del proveedor de autenticación. Permiten proteger rutas privadas, restringir rutas exclusivas para invitados y verificar roles de forma síncrona o asíncrona devolviendo `UrlTree` nativos de `@angular/router`.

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

---

## 1. `createAuthGuard(options)`

- **Firma:** `createAuthGuard(options: AuthGuardOptions): CanActivateFn`
- **Importación:** `@co-company/angular/guards`

Permite activar la ruta solo si `options.isAuthenticated()` resuelve a `true`. Si el usuario no está autenticado, redirige a `loginRoute` adjuntando opcionalmente `?returnUrl=<rutaIntentada>`.

### Opciones (`AuthGuardOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `isAuthenticated` *(requerido)* | `() => boolean \| Promise<boolean>` | — | Función ejecutada dentro del contexto de inyección de Angular (`inject()` disponible) que determina si la sesión es válida. |
| `loginRoute` | `string` | `'/auth/login'` | Ruta de destino para usuarios no autenticados. |
| `includeReturnUrl` | `boolean` | `true` | Añade el parámetro de consulta `returnUrl` con `state.url` para regresar tras iniciar sesión. |

---

## 2. `createGuestGuard(options)`

- **Firma:** `createGuestGuard(options: GuestGuardOptions): CanActivateFn`
- **Importación:** `@co-company/angular/guards`

Permite entrar a páginas públicas de acceso (como inicio de sesión o registro) únicamente cuando el usuario **no** está autenticado. Si ya tiene sesión activa, redirige automáticamente a `authenticatedRedirectRoute`.

### Opciones (`GuestGuardOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `isAuthenticated` *(requerido)* | `() => boolean \| Promise<boolean>` | — | Verifica si existe una sesión autenticada (admite `inject()`). |
| `authenticatedRedirectRoute` | `string` | `'/dashboard'` | Ruta a la que se redirige al usuario ya autenticado. |

---

## 3. `createRoleGuard<TRole>(allowedRoles, options)`

- **Firma:** `createRoleGuard<TRole extends string = string>(allowedRoles: readonly TRole[], options: RoleGuardOptions<TRole>): CanActivateFn`
- **Importación:** `@co-company/angular/guards`

Verifica primero la autenticación (redirigiendo a `loginRoute` con `?returnUrl` si falla) y a continuación evalúa `options.hasRole(allowedRoles)` (redirigiendo a `forbiddenRoute` si el usuario no posee ninguno de los roles permitidos).

### Parámetros y opciones (`RoleGuardOptions<TRole>`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `allowedRoles` *(parámetro 1)* | `readonly TRole[]` | *(requerido)* | Lista de roles autorizados para activar la ruta. |
| `options.isAuthenticated` *(requerido)* | `() => boolean \| Promise<boolean>` | — | Comprueba si la sesión del usuario está autenticada. |
| `options.hasRole` *(requerido)* | `(allowedRoles: readonly TRole[]) => boolean \| Promise<boolean>` | — | Verifica si el usuario actual cumple alguno de los roles permitidos. |
| `options.loginRoute` | `string` | `'/auth/login'` | Ruta de redirección cuando no hay sesión. |
| `options.forbiddenRoute` | `string` | `'/'` | Ruta de redirección cuando el usuario está autenticado pero sin permisos suficientes. |

---

## Ejemplo práctico completo

```ts
import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import {
  createAuthGuard,
  createGuestGuard,
  createRoleGuard,
} from '@co-company/angular/guards';

// Servicio de sesión de ejemplo en la aplicación consumidora
export class SessionService {
  isLoggedIn = async (): Promise<boolean> => true;
  roles: readonly AppRole[] = ['admin'];
}

export type AppRole = 'admin' | 'editor' | 'viewer';

// Guardas reutilizables con inject() dentro de las funciones resolver
export const authGuard = createAuthGuard({
  isAuthenticated: () => inject(SessionService).isLoggedIn(),
  loginRoute: '/ingresar',
  includeReturnUrl: true,
});

export const guestGuard = createGuestGuard({
  isAuthenticated: () => inject(SessionService).isLoggedIn(),
  authenticatedRedirectRoute: '/panel',
});

export const adminOnlyGuard = createRoleGuard<AppRole>(['admin'], {
  isAuthenticated: () => inject(SessionService).isLoggedIn(),
  hasRole: (allowed) => {
    const userRoles = inject(SessionService).roles;
    return allowed.some((role) => userRoles.includes(role));
  },
  loginRoute: '/ingresar',
  forbiddenRoute: '/sin-acceso',
});

export const appRoutes: Routes = [
  {
    path: 'ingresar',
    canActivate: [guestGuard],
    loadComponent: () => import('./login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'panel',
    canActivate: [authGuard],
    loadComponent: () => import('./dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'admin',
    canActivate: [adminOnlyGuard],
    loadComponent: () => import('./admin.component').then((m) => m.AdminComponent),
  },
];
```
