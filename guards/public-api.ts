import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';

export interface AuthGuardOptions {
  /** Async or sync resolver returning true when the user session is authenticated. */
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  /** Route to redirect unauthenticated users to (default: `'/auth/login'`). */
  readonly loginRoute?: string;
  /** Whether to append `?returnUrl=<attemptedUrl>` (default: `true`). */
  readonly includeReturnUrl?: boolean;
}

export function createAuthGuard(options: AuthGuardOptions): CanActivateFn {
  const loginRoute = options.loginRoute ?? '/auth/login';
  const includeReturnUrl = options.includeReturnUrl ?? true;

  return async (_route, state) => {
    const router = inject(Router);
    const authenticated = await options.isAuthenticated();
    if (authenticated) {
      return true;
    }
    return router.createUrlTree([loginRoute], {
      queryParams: includeReturnUrl ? { returnUrl: state.url } : undefined,
    });
  };
}

export interface GuestGuardOptions {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly authenticatedRedirectRoute?: string;
}

export function createGuestGuard(options: GuestGuardOptions): CanActivateFn {
  const redirectRoute = options.authenticatedRedirectRoute ?? '/dashboard';

  return async () => {
    const router = inject(Router);
    const authenticated = await options.isAuthenticated();
    return authenticated ? router.createUrlTree([redirectRoute]) : true;
  };
}

export interface RoleGuardOptions<TRole extends string = string> {
  readonly isAuthenticated: () => boolean | Promise<boolean>;
  readonly hasRole: (allowedRoles: readonly TRole[]) => boolean | Promise<boolean>;
  readonly loginRoute?: string;
  readonly forbiddenRoute?: string;
}

export function createRoleGuard<TRole extends string = string>(
  allowedRoles: readonly TRole[],
  options: RoleGuardOptions<TRole>,
): CanActivateFn {
  const loginRoute = options.loginRoute ?? '/auth/login';
  const forbiddenRoute = options.forbiddenRoute ?? '/';

  return async (_route, state) => {
    const router = inject(Router);
    const authenticated = await options.isAuthenticated();
    if (!authenticated) {
      return router.createUrlTree([loginRoute], { queryParams: { returnUrl: state.url } });
    }
    const authorized = await options.hasRole(allowedRoles);
    return authorized ? true : router.createUrlTree([forbiddenRoute]);
  };
}
