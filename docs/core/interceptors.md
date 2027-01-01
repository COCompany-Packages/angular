> **Language:** **English** | [Español](./interceptors.es.md) · [Package README](../../README.md)

# Interceptors (`@co-company/angular/interceptors`)

SSR-safe functional Angular HTTP interceptors (`HttpInterceptorFn`) and an error message extractor for standardizing correlation IDs, `POST` idempotency keys, double-submit CSRF headers, multi-tenant header injection, `401 Unauthorized` redirects, and user-facing HTTP error messages.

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

## Overview & When to Use

Register these interceptors with `provideHttpClient(withInterceptors([...]))` in your Angular `ApplicationConfig` (or feature providers) and call `extractHttpErrorMessage()` wherever API errors are surfaced to users:

- **`createApiHeadersInterceptor`** — Matches requests starting with `apiPrefix` (default `'/api'`), enables credentials, attaches UUID correlation and `POST` idempotency headers, forwards a CSRF cookie header on state-changing browser requests, and optionally injects a dynamic multi-tenant header.
- **`createUnauthorizedInterceptor`** — Intercepts `401` `HttpErrorResponse` errors in the browser (skipping SSR and excluded URL patterns), invokes an optional cleanup hook, redirects to `loginRoute?returnUrl=<currentUrl>` without redirect loops, and always re-throws the original error.
- **`extractHttpErrorMessage`** — Normalizes `HttpErrorResponse`, `Error`, or arbitrary thrown values into a clean user-facing message while ignoring raw HTML error pages from proxies/gateways.

## API Reference

### Exported Symbols

| Symbol | Kind | Signature |
| --- | --- | --- |
| `ExtractHttpErrorOptions` | `interface` | Options for `extractHttpErrorMessage` |
| `extractHttpErrorMessage` | `function` | `(err: unknown, options?: ExtractHttpErrorOptions) => string` |
| `ApiHeadersInterceptorOptions` | `interface` | Options for `createApiHeadersInterceptor` |
| `createApiHeadersInterceptor` | `function` | `(options?: ApiHeadersInterceptorOptions) => HttpInterceptorFn` |
| `UnauthorizedInterceptorOptions` | `interface` | Options for `createUnauthorizedInterceptor` |
| `createUnauthorizedInterceptor` | `function` | `(options?: UnauthorizedInterceptorOptions) => HttpInterceptorFn` |

### `ExtractHttpErrorOptions` & `extractHttpErrorMessage(err, options?)`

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

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fallback` | `string` | No | `'An unexpected error occurred.'` | Returned when no more specific message can be extracted. |
| `statusMessages` | `Readonly<Record<number, string>>` | No | Built-in messages for `0`, `413`, `429` | Custom per-HTTP-status overrides checked before the built-in status defaults. |

**Built-in default status messages:**

| Status | Default Message |
| --- | --- |
| `0` | `'Unable to reach the server. Please check your network connection.'` |
| `413` | `'The uploaded file or request payload exceeds the maximum allowed size.'` |
| `429` | `'Too many requests. Please try again in a moment.'` |

**Resolution order:**
1. If `err` is an `HttpErrorResponse`:
   1. `err.error.message.trim()` when `err.error` is a non-null object with a non-empty string `message`.
   2. `err.error.trim()` when `err.error` is a non-empty string that does **not** start with `'<'` (filters out raw HTML proxy error pages).
   3. `options.statusMessages?.[err.status]` or the built-in message for status `0`, `413`, or `429`.
   4. `err.message` when truthy.
2. Otherwise, if `err instanceof Error` and `err.message.trim()` is non-empty, returns `err.message.trim()`.
3. Otherwise returns `options.fallback` (`'An unexpected error occurred.'`).

**Errors thrown:** None.

### `ApiHeadersInterceptorOptions` & `createApiHeadersInterceptor(options?)`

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

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `apiPrefix` | `string` | No | `'/api'` | Requests whose `req.url.startsWith(apiPrefix)` is `false` pass straight through untouched. |
| `withCredentials` | `boolean` | No | `true` | Value applied to `req.clone({ withCredentials, setHeaders })`. |
| `correlationHeader` | `string` | No | `'X-Correlation-Id'` | Header set to a fresh RFC 4122 UUIDv4 via `generateUuid()` from `@co-company/utils` if not already present. |
| `idempotencyHeader` | `string` | No | `'Idempotency-Key'` | Header set to a fresh UUIDv4 via `generateUuid()` on requests where `req.method === 'POST'` and the header is not already present. |
| `csrfCookieName` | `string` | No | `undefined` | Name of the cookie read from `DOCUMENT.cookie` (browser only) for double-submit CSRF protection on methods other than `GET`, `HEAD`, and `OPTIONS`. |
| `csrfHeaderName` | `string` | No | `'X-CSRF-Token'` | Header populated with the decoded value of `csrfCookieName` when present and not already set. |
| `resolveTenantHeader` | `(req: HttpRequest<unknown>) => { readonly name: string; readonly value: string } \| null` | No | `undefined` | Optional resolver returning a dynamic tenant header object (or `null` to skip). Never overwrites an existing header with the same name. |

**Behavior & SSR notes:**
- Uses `inject(PLATFORM_ID)` and `inject(DOCUMENT)`.
- Existing headers on `req` are never overwritten (`!req.headers.has(...)`).
- UUID generation uses `generateUuid()` from `@co-company/utils`, which works safely in browsers, SSR, and Node.js.
- Cookie lookup runs only when `options.csrfCookieName` is set **and** `isPlatformBrowser(platformId)` is `true`, and uppercases `req.method` to exclude `'GET'`, `'HEAD'`, and `'OPTIONS'`.
- **Errors thrown:** None explicitly thrown by the interceptor. However, note that cookie decoding uses native `decodeURIComponent(...)`, so a malformed percent-encoded CSRF cookie value could throw a `URIError`. Any exception thrown by `resolveTenantHeader(req)` also propagates.

### `UnauthorizedInterceptorOptions` & `createUnauthorizedInterceptor(options?)`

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

| Option | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `loginRoute` | `string` | No | `'/auth/login'` | Destination route on `401` responses. |
| `excludeUrlPatterns` | `readonly (string \| RegExp)[]` | No | `[]` | URL patterns excluded from `onUnauthorized` and redirect handling. Strings match via `req.url.includes(pattern)`; regular expressions match via `pattern.test(req.url)`. |
| `onUnauthorized` | `(req: HttpRequest<unknown>, err: HttpErrorResponse) => void` | No | `undefined` | Optional callback executed before navigating to `loginRoute` (useful for clearing local state or logging). |

**Behavior & SSR notes:**
- Uses `inject(PLATFORM_ID)` and `inject(Router)`.
- Only reacts when `error instanceof HttpErrorResponse && error.status === 401 && isPlatformBrowser(platformId)`.
- During SSR (`!isPlatformBrowser`), `401` errors are simply re-thrown without invoking `onUnauthorized` or triggering browser navigation.
- Redirect loop guard: calls `router.navigate([loginRoute], { queryParams: { returnUrl: currentUrl } })` only when `!router.url.startsWith(loginRoute)`.
- Always re-throws the original error via `throwError(() => error)` so calling subscribers still receive it.
- **Errors thrown:** Re-throws the intercepted error stream value unchanged.

## Examples

### 1. Quick Start — Composing Both Interceptors in `app.config.ts`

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
        // 1. Attach correlation IDs, POST idempotency keys, and CSRF headers to /api/*
        createApiHeadersInterceptor({
          apiPrefix: '/api',
          withCredentials: true,
          csrfCookieName: 'XSRF-TOKEN',
          csrfHeaderName: 'X-XSRF-TOKEN',
        }),
        // 2. Redirect to login on 401 (browser only), skipping auth endpoints
        createUnauthorizedInterceptor({
          loginRoute: '/auth/login',
          excludeUrlPatterns: ['/api/auth/login', '/api/auth/refresh', /^\/api\/public\//],
        }),
      ]),
    ),
  ],
};
```

### 2. Multi-Tenant Header Injection & Custom `onUnauthorized` Cleanup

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
          // Runs inside the interceptor's injection context
          resolveTenantHeader: (req) => {
            if (req.url.startsWith('/api/v2/global/')) {
              return null; // Skip tenant header for global endpoints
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
              `[auth] ${err.status} on ${req.url} at ${Temporal.Now.instant().toString()}`,
            );
          },
        }),
      ]),
    ),
  ],
};
```

### 3. Extracting User-Facing Errors with Custom Status Messages

`extractHttpErrorMessage()` handles JSON `{ message }` payloads, plain-text errors, raw HTML gateway responses, network failures (`status: 0`), non-HTTP `Error` instances, and unknown thrown values:

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { extractHttpErrorMessage } from '@co-company/angular/interceptors';

@Component({
  selector: 'app-invoice-uploader',
  standalone: true,
  template: `
    <button type="button" (click)="submitInvoice()">Upload Invoice</button>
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
            fallback: 'Could not upload the invoice. Please try again.',
            statusMessages: {
              403: 'You do not have permission to upload invoices.',
              503: 'The billing service is temporarily unavailable.',
            },
          }),
        );
      },
    });
  }
}
```

### 4. Preserving Caller-Provided Idempotency or Correlation Headers

Because `createApiHeadersInterceptor` checks `!req.headers.has(...)` before attaching generated headers, you can supply a deterministic retry key when retrying a `POST` request:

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
    // Preserved as-is by createApiHeadersInterceptor (not overwritten with a random UUID)
    'Idempotency-Key': attemptKey,
  });

  return http.post<{ readonly id: string }>(
    '/api/payments',
    { amountCents, requestedAt: Temporal.Now.instant().toString() },
    { headers },
  );
}
```
