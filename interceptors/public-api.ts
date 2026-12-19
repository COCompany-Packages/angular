import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  HttpErrorResponse,
  type HttpInterceptorFn,
  type HttpRequest,
} from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { generateUuid } from '@co-company/utils';
import { catchError, throwError } from 'rxjs';

export interface ExtractHttpErrorOptions {
  readonly fallback?: string;
  readonly statusMessages?: Readonly<Record<number, string>>;
}

const DEFAULT_STATUS_MESSAGES: Readonly<Record<number, string>> = {
  0: 'Unable to reach the server. Please check your network connection.',
  413: 'The uploaded file or request payload exceeds the maximum allowed size.',
  429: 'Too many requests. Please try again in a moment.',
};

/**
 * Extracts a clean user-facing error message from Angular `HttpErrorResponse` or unknown errors.
 */
export function extractHttpErrorMessage(
  err: unknown,
  options: ExtractHttpErrorOptions = {},
): string {
  const fallback = options.fallback ?? 'An unexpected error occurred.';
  if (err instanceof HttpErrorResponse) {
    const body = err.error as { message?: unknown; error?: unknown } | string | null | undefined;
    if (
      typeof body === 'object' &&
      body !== null &&
      typeof body.message === 'string' &&
      body.message.trim()
    ) {
      return body.message.trim();
    }
    if (typeof body === 'string' && body.trim() && !body.trim().startsWith('<')) {
      return body.trim();
    }
    const custom = options.statusMessages?.[err.status] ?? DEFAULT_STATUS_MESSAGES[err.status];
    if (custom) {
      return custom;
    }
    if (err.message) {
      return err.message;
    }
  } else if (err instanceof Error && err.message.trim()) {
    return err.message.trim();
  }
  return fallback;
}

function readCookie(cookieStr: string, name: string): string | null {
  const pairs = cookieStr.split(';');
  const prefix = `${name}=`;
  for (const pair of pairs) {
    const trimmed = pair.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

export interface ApiHeadersInterceptorOptions {
  /** URL prefix matched before attaching headers (default: `'/api'`). */
  readonly apiPrefix?: string;
  /** Attach `withCredentials: true` (default: `true`). */
  readonly withCredentials?: boolean;
  /** Correlation ID header name (default: `'X-Correlation-Id'`). */
  readonly correlationHeader?: string;
  /** Idempotency header name attached to POST requests (default: `'Idempotency-Key'`). */
  readonly idempotencyHeader?: string;
  /** CSRF cookie name for double-submit protection on state-changing browser requests. */
  readonly csrfCookieName?: string;
  /** CSRF header name (default: `'X-CSRF-Token'`). */
  readonly csrfHeaderName?: string;
  /** Optional dynamic resolver for multi-tenant header injection. */
  readonly resolveTenantHeader?: (
    req: HttpRequest<unknown>,
  ) => { readonly name: string; readonly value: string } | null;
}

export function createApiHeadersInterceptor(
  options: ApiHeadersInterceptorOptions = {},
): HttpInterceptorFn {
  const apiPrefix = options.apiPrefix ?? '/api';
  const withCredentials = options.withCredentials ?? true;
  const correlationHeader = options.correlationHeader ?? 'X-Correlation-Id';
  const idempotencyHeader = options.idempotencyHeader ?? 'Idempotency-Key';
  const csrfHeaderName = options.csrfHeaderName ?? 'X-CSRF-Token';

  return (req, next) => {
    if (!req.url.startsWith(apiPrefix)) {
      return next(req);
    }

    const platformId = inject(PLATFORM_ID);
    const doc = inject(DOCUMENT);

    const setHeaders: Record<string, string> = {};
    if (!req.headers.has(correlationHeader)) {
      setHeaders[correlationHeader] = generateUuid();
    }
    if (req.method === 'POST' && !req.headers.has(idempotencyHeader)) {
      setHeaders[idempotencyHeader] = generateUuid();
    }

    if (
      options.csrfCookieName &&
      isPlatformBrowser(platformId) &&
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase()) &&
      !req.headers.has(csrfHeaderName)
    ) {
      const token = readCookie(doc.cookie || '', options.csrfCookieName);
      if (token) {
        setHeaders[csrfHeaderName] = token;
      }
    }

    if (options.resolveTenantHeader) {
      const tenant = options.resolveTenantHeader(req);
      if (tenant && !req.headers.has(tenant.name)) {
        setHeaders[tenant.name] = tenant.value;
      }
    }

    return next(
      req.clone({
        withCredentials,
        setHeaders,
      }),
    );
  };
}

export interface UnauthorizedInterceptorOptions {
  /** Login route to redirect to on 401 (default: `'/auth/login'`). */
  readonly loginRoute?: string;
  /** URL patterns excluded from automatic 401 redirects. */
  readonly excludeUrlPatterns?: readonly (string | RegExp)[];
  /** Optional custom callback invoked before redirecting. */
  readonly onUnauthorized?: (req: HttpRequest<unknown>, err: HttpErrorResponse) => void;
}

export function createUnauthorizedInterceptor(
  options: UnauthorizedInterceptorOptions = {},
): HttpInterceptorFn {
  const loginRoute = options.loginRoute ?? '/auth/login';
  const excludePatterns = options.excludeUrlPatterns ?? [];

  return (req, next) => {
    const platformId = inject(PLATFORM_ID);
    const router = inject(Router);

    return next(req).pipe(
      catchError((error: unknown) => {
        if (
          error instanceof HttpErrorResponse &&
          error.status === 401 &&
          isPlatformBrowser(platformId)
        ) {
          const isExcluded = excludePatterns.some((pattern) =>
            typeof pattern === 'string' ? req.url.includes(pattern) : pattern.test(req.url),
          );
          if (!isExcluded) {
            options.onUnauthorized?.(req, error);
            const currentUrl = router.url;
            if (!currentUrl.startsWith(loginRoute)) {
              void router.navigate([loginRoute], {
                queryParams: { returnUrl: currentUrl },
              });
            }
          }
        }
        return throwError(() => error);
      }),
    );
  };
}
