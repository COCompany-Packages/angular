> **Language:** **English** | [Español](./guards.es.md) · [Package README](../../README.md)

# Guards (`@co-company/angular/guards`)

Functional, auth-provider-agnostic Angular route guard factories (`CanActivateFn`) returning native `@angular/router` `UrlTree` redirects for protected routes, guest-only pages, and role-based access control.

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

## Overview & When to Use

Use these factories when defining `Routes` with `@angular/router` so every guard shares consistent redirect and `returnUrl` behavior without coupling to a specific identity provider (OIDC, JWT cookies, Firebase, custom backend sessions, etc.):

- **`createAuthGuard`** — Protects private routes; redirects unauthenticated visitors to `loginRoute` with an optional `?returnUrl=<attemptedUrl>` query parameter.
- **`createGuestGuard`** — Restricts public entry pages (login, sign-up, password reset) to unauthenticated users; redirects signed-in users to `authenticatedRedirectRoute`.
- **`createRoleGuard<TRole>`** — Enforces authentication first (redirecting to `loginRoute?returnUrl=<attemptedUrl>`), then validates role membership via `hasRole(allowedRoles)` (redirecting unauthorized users to `forbiddenRoute`).

All three factories return standard Angular `CanActivateFn` guards returning `Promise<boolean | UrlTree>` (because the inner guard function is `async`), compatible with standalone routing, lazy-loaded routes, SSR, and zoneless apps.

## API Reference

### Exported Symbols

| Symbol | Kind | Signature |
| --- | --- | --- |
| `AuthGuardOptions` | `interface` | Options for `createAuthGuard` |
| `createAuthGuard` | `function` | `(options: AuthGuardOptions) => CanActivateFn` |
| `GuestGuardOptions` | `interface` | Options for `createGuestGuard` |
| `createGuestGuard` | `function` | `(options: GuestGuardOptions) => CanActivateFn` |
| `RoleGuardOptions<TRole extends string = string>` | `interface` | Options for `createRoleGuard` |
| `createRoleGuard` | `function` | `<TRole extends string = string>(allowedRoles: readonly TRole[], options: RoleGuardOptions<TRole>) => CanActivateFn` |

### `AuthGuardOptions` & `createAuthGuard(options)`

```ts
export interface AuthGuardOptions {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly loginRoute?: string;
  readonly includeReturnUrl?: boolean;
}

export function createAuthGuard(options: AuthGuardOptions): CanActivateFn
```

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `isAuthenticated` | `() => boolean \| Promise<boolean>` | Yes | — | Sync or async resolver returning `true` when the user session is authenticated. Runs inside Angular's injection context up to its first `await`. |
| `loginRoute` | `string` | No | `'/auth/login'` | Route segment passed to `router.createUrlTree([loginRoute], ...)` for unauthenticated navigation. |
| `includeReturnUrl` | `boolean` | No | `true` | When `true`, attaches `queryParams: { returnUrl: state.url }`; when `false`, passes `queryParams: undefined`. |

**Return value & behavior:**
- Returns `CanActivateFn`. When activated:
  - Injects `Router`.
  - Awaits `options.isAuthenticated()`.
  - Returns `true` if truthy; otherwise returns a `UrlTree` navigating to `loginRoute` (with optional `returnUrl`).
- **Errors thrown:** None thrown directly. Any synchronous throw or rejected promise from `options.isAuthenticated()` propagates to the Angular Router.

### `GuestGuardOptions` & `createGuestGuard(options)`

```ts
export interface GuestGuardOptions {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly authenticatedRedirectRoute?: string;
}

export function createGuestGuard(options: GuestGuardOptions): CanActivateFn
```

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `isAuthenticated` | `() => boolean \| Promise<boolean>` | Yes | — | Sync or async resolver returning `true` when a user is already signed in. Runs inside Angular's injection context up to its first `await`. |
| `authenticatedRedirectRoute` | `string` | No | `'/dashboard'` | Redirect target passed to `router.createUrlTree([redirectRoute])` when the user is already authenticated. |

**Return value & behavior:**
- Returns `CanActivateFn`. When activated:
  - Injects `Router`.
  - Awaits `options.isAuthenticated()`.
  - Returns `router.createUrlTree([authenticatedRedirectRoute])` if authenticated; otherwise returns `true`.
- **Errors thrown:** None thrown directly. Exceptions or rejections from `options.isAuthenticated()` propagate to the Router.

### `RoleGuardOptions<TRole>` & `createRoleGuard<TRole>(allowedRoles, options)`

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

| Parameter / Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `allowedRoles` *(param 1)* | `readonly TRole[]` | Yes | — | List of roles permitted to activate the route. Passed directly to `options.hasRole(allowedRoles)`. |
| `options.isAuthenticated` | `() => boolean \| Promise<boolean>` | Yes | — | Checks whether the user has an active authenticated session. Runs inside Angular's injection context up to its first `await`. |
| `options.hasRole` | `(allowedRoles: readonly TRole[]) => boolean \| Promise<boolean>` | Yes | — | Checks whether the authenticated user holds one of `allowedRoles`. |
| `options.loginRoute` | `string` | No | `'/auth/login'` | Redirect destination when unauthenticated. Always includes `queryParams: { returnUrl: state.url }`. |
| `options.forbiddenRoute` | `string` | No | `'/'` | Redirect destination when authenticated but `hasRole(allowedRoles)` returns `false`. |

**Return value & behavior:**
- Returns `CanActivateFn`. When activated:
  1. Injects `Router`.
  2. Awaits `options.isAuthenticated()`. If `false`, returns `router.createUrlTree([loginRoute], { queryParams: { returnUrl: state.url } })` (always includes `returnUrl`).
  3. Awaits `options.hasRole(allowedRoles)`. If `false`, returns `router.createUrlTree([forbiddenRoute])`; otherwise returns `true`.
- **Errors thrown:** None thrown directly. Exceptions or rejections from `isAuthenticated()` or `hasRole()` propagate to the Router.

> **Important Angular injection-context caveat:** In `createRoleGuard`, `options.hasRole(allowedRoles)` runs **after** `await options.isAuthenticated()`, which is outside Angular's synchronous injection context. Do **not** call `inject(...)` inside `hasRole` or it will throw `NG0203`. Instead, either wrap `createRoleGuard` inside a `CanActivateFn` that calls `inject(...)` synchronously before invoking it, or read state from a module/closure-scoped store or passed reference.

## Examples

### 1. Quick Start — Cross-File Route Protection (`auth.guards.ts` & `app.routes.ts`)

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

### 2. Typed Role Guard Without `NG0203` After `await`

Because `hasRole` runs after `await options.isAuthenticated()`, capture injected services **before** delegating to `createRoleGuard`:

```ts
import { inject } from '@angular/core';
import type { CanActivateFn, Routes } from '@angular/router';
import { createRoleGuard } from '@co-company/angular/guards';
import { SessionService } from './session.service';

export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer';

export function requireRoles(allowedRoles: readonly WorkspaceRole[]): CanActivateFn {
  return (route, state) => {
    // Capture SessionService synchronously inside the injection context
    const session = inject(SessionService);

    const guard = createRoleGuard<WorkspaceRole>(allowedRoles, {
      isAuthenticated: () => session.verifySession(),
      // Safe after await because `session` is already captured above
      hasRole: (roles) => roles.some((role) => session.roles().includes(role)),
      loginRoute: '/auth/login',
      forbiddenRoute: '/forbidden',
    });

    return guard(route, state);
  };
}

export const adminRoutes: Routes = [
  {
    path: 'settings/billing',
    canActivate: [requireRoles(['owner', 'admin'])],
    loadComponent: () => import('./billing.component').then((m) => m.BillingComponent),
  },
  {
    path: 'content/review',
    canActivate: [requireRoles(['owner', 'admin', 'editor'])],
    loadComponent: () => import('./review.component').then((m) => m.ReviewComponent),
  },
];
```

### 3. Async Session Expiration Check with `Temporal` & Fallback Error Handling

When `isAuthenticated()` performs a network call or token check, wrap it to fail closed (return `false`) rather than leaving navigation stuck on an unhandled rejection:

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
      // Compare UTC instants with TC39 Temporal (zero legacy Date)
      const expiresAt = Temporal.Instant.from(status.expiresAt);
      return Temporal.Instant.compare(expiresAt, Temporal.Now.instant()) > 0;
    } catch {
      // Fail closed on network/401 errors and redirect to login
      return false;
    }
  },
  loginRoute: '/auth/login',
  includeReturnUrl: true,
});
```

> **Note:** `inject(HttpClient)` is called **before** the first `await` inside `isAuthenticated()`, so Angular's injection context is active.

### 4. Disabling `returnUrl` & SSR Considerations

For logout-sensitive or ephemeral confirmation flows where returning to the attempted URL is undesirable, set `includeReturnUrl: false`:

```ts
import { inject } from '@angular/core';
import { createAuthGuard } from '@co-company/angular/guards';
import { SessionService } from './session.service';

export const freshLoginGuard = createAuthGuard({
  isAuthenticated: () => inject(SessionService).isAuthenticated(),
  loginRoute: '/auth/login',
  includeReturnUrl: false, // Redirects cleanly to /auth/login without ?returnUrl=...
});
```

**SSR & zoneless notes:**
- `router.createUrlTree(...)` is fully SSR-safe and works in both server rendering and browser hydration without manipulating `window.location`.
- During SSR, ensure `isAuthenticated()` does not read `localStorage` or `window` directly without guarding via `isPlatformBrowser(inject(PLATFORM_ID))`.
- Returning a `UrlTree` from `CanActivateFn` works natively with Angular's zoneless router lifecycle.
