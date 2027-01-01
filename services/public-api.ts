import { DOCUMENT, isPlatformBrowser, isPlatformServer } from '@angular/common';
import {
  ApplicationRef,
  computed,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  makeStateKey,
  PLATFORM_ID,
  signal,
  TransferState,
  type EnvironmentProviders,
  type Provider,
  type StateKey,
} from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import {
  createBrowserLogger,
  type BrowserLoggerConfig,
  type Logger,
  type LogLevelWithSilent,
  type LogTransport,
} from '@co-company/logger/browser';
import {
  CO_CLIPBOARD_NOTIFIER,
  CO_SEO_CONFIG,
  CO_THEME_CONFIG,
  type SeoMetadata,
  type ThemePreference,
  type ThemeTransitionOrigin,
} from '@co-company/angular';

const DEFAULT_STORAGE_KEY = 'co-color-scheme';
const DEFAULT_TRANSITION_CLASS = 'co-theme-transitioning';
const DEFAULT_FALLBACK_CLASS = 'co-theme-fallback-transition';

@Injectable({ providedIn: 'root' })
export class CoThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly appRef = inject(ApplicationRef);
  private readonly config = inject(CO_THEME_CONFIG, { optional: true });
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly storageKey = this.config?.storageKey ?? DEFAULT_STORAGE_KEY;
  private readonly transitionClass = this.config?.transitionClass ?? DEFAULT_TRANSITION_CLASS;
  private readonly fallbackClass = this.config?.fallbackClass ?? DEFAULT_FALLBACK_CLASS;

  private readonly preferenceState = signal<ThemePreference>(this.readStoredPreference());
  private readonly systemDark = signal<boolean>(this.readSystemDark());
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  readonly preference = this.preferenceState.asReadonly();
  readonly effectiveTheme = computed<'light' | 'dark'>(() => {
    const pref = this.preferenceState();
    if (pref === 'light' || pref === 'dark') return pref;
    return this.systemDark() ? 'dark' : 'light';
  });
  readonly isDark = computed(() => this.effectiveTheme() === 'dark');

  constructor() {
    if (this.isBrowser) {
      this.applyToDocument(this.preferenceState());
      const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
      mq?.addEventListener?.('change', (ev) => {
        this.systemDark.set(ev.matches);
      });
      window.addEventListener('storage', (ev) => {
        if (ev.key === this.storageKey) {
          const next = this.parsePreference(ev.newValue);
          this.preferenceState.set(next);
          this.applyToDocument(next);
        }
      });
    }
  }

  setPreference(
    pref: ThemePreference,
    origin?: ThemeTransitionOrigin,
    options?: { readonly persist?: boolean },
  ): void {
    const prevEffective = this.effectiveTheme();
    const nextEffective = pref === 'system' ? (this.systemDark() ? 'dark' : 'light') : pref;
    const shouldPersist = options?.persist !== false;

    const commit = (): void => {
      this.preferenceState.set(pref);
      if (!this.isBrowser) return;

      if (shouldPersist) {
        try {
          if (pref === 'system') {
            localStorage.removeItem(this.storageKey);
          } else {
            localStorage.setItem(this.storageKey, pref);
          }
        } catch {
          // Storage blocked; keep in-memory preference active
        }
      }
      this.applyToDocument(pref);
    };

    if (!this.isBrowser || prevEffective === nextEffective || this.prefersReducedMotion()) {
      commit();
      return;
    }

    this.runThemeTransition(commit, origin);
  }

  toggle(origin?: ThemeTransitionOrigin): void {
    const target: 'light' | 'dark' = this.effectiveTheme() === 'dark' ? 'light' : 'dark';
    const system: 'light' | 'dark' = this.systemDark() ? 'dark' : 'light';
    this.setPreference(target === system ? 'system' : target, origin);
  }

  private runThemeTransition(commit: () => void, origin?: ThemeTransitionOrigin): void {
    const root = this.document.documentElement;
    const docWithTransition = this.document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    if (typeof docWithTransition.startViewTransition === 'function') {
      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      root.classList.add(this.transitionClass);

      let transition: { ready: Promise<void>; finished: Promise<void> };
      try {
        transition = docWithTransition.startViewTransition(() => {
          commit();
          try {
            this.appRef.tick();
          } catch {
            // Safe no-op if already inside change detection
          }
        });
      } catch {
        root.classList.remove(this.transitionClass);
        commit();
        return;
      }

      void transition.ready
        .then(() => {
          if (typeof root.animate !== 'function') return;
          root.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
            },
            {
              duration: 480,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          );
        })
        .catch(() => undefined);

      void transition.finished.finally(() => {
        root.classList.remove(this.transitionClass);
      });
      return;
    }

    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
    }
    root.classList.add(this.fallbackClass);
    commit();
    this.fallbackTimer = setTimeout(() => {
      root.classList.remove(this.fallbackClass);
      this.fallbackTimer = null;
    }, 320);
  }

  private prefersReducedMotion(): boolean {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private readStoredPreference(): ThemePreference {
    const fallback = this.config?.defaultPreference ?? 'system';
    if (!this.isBrowser) return fallback;
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? this.parsePreference(stored) : fallback;
    } catch {
      return fallback;
    }
  }

  private parsePreference(raw: string | null): ThemePreference {
    if (raw === 'light' || raw === 'dark') return raw;
    return 'system';
  }

  private readSystemDark(): boolean {
    if (!this.isBrowser || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private applyToDocument(pref: ThemePreference): void {
    const meta = this.document.querySelector('meta[name="color-scheme"]');
    const content = pref === 'system' ? 'light dark' : pref;
    meta?.setAttribute('content', content);

    const root = this.document.documentElement;
    if (pref === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', pref);
    }
  }
}

@Injectable({ providedIn: 'root' })
export class CoClipboardService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly notifier = inject(CO_CLIPBOARD_NOTIFIER, { optional: true });

  async copy(
    text: string,
    options?: { readonly successMessage?: string; readonly errorMessage?: string },
  ): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const successMsg = options?.successMessage ?? 'Copied to clipboard';
    const errorMsg = options?.errorMessage ?? 'Failed to copy to clipboard';

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        this.notifier?.notify(successMsg, 'success');
        return true;
      }
    } catch {
      // Fallback to hidden textarea below
    }

    try {
      const textarea = this.document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      this.document.body.appendChild(textarea);
      textarea.select();
      const copied = this.document.execCommand('copy');
      textarea.remove();
      if (copied) {
        this.notifier?.notify(successMsg, 'success');
        return true;
      }
    } catch {
      // Fall through to error notification
    }

    this.notifier?.notify(errorMsg, 'error');
    return false;
  }
}

@Injectable({ providedIn: 'root' })
export class CoSeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(CO_SEO_CONFIG, { optional: true });

  update(data: SeoMetadata): void {
    const appName = this.config?.appName ?? 'C. O. Company';
    const baseUrl = (this.config?.publicUrl ?? '').replace(/\/+$/, '');
    const scriptId = this.config?.jsonLdScriptId ?? 'co-json-ld';

    const fullTitle = data.title.includes(appName) ? data.title : `${data.title} — ${appName}`;
    const canonicalUrl = data.path && baseUrl ? `${baseUrl}${data.path}` : undefined;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: data.description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: data.description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: data.description });
    this.meta.updateTag({
      name: 'robots',
      content: data.noIndex ? 'noindex, nofollow' : 'index, follow',
    });

    if (canonicalUrl) {
      this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
      this.updateCanonicalLink(canonicalUrl);
    }

    this.updateJsonLd(scriptId, data.jsonLd);
  }

  private updateCanonicalLink(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private updateJsonLd(scriptId: string, payload?: Record<string, unknown>): void {
    const existing = this.document.getElementById(scriptId);
    if (!payload) {
      existing?.remove();
      return;
    }
    const script = existing ?? this.document.createElement('script');
    script.id = scriptId;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(payload);
    if (!existing) {
      this.document.head.appendChild(script);
    }
  }
}

export interface RuntimeConfigHandle<T extends object> {
  readonly token: InjectionToken<T>;
  readonly stateKey: StateKey<T>;
  readonly defaults: T;
  provideServer(config: T): Provider;
  injectConfig(): T;
}

export function createRuntimeConfig<T extends object>(
  name: string,
  defaults: T,
): RuntimeConfigHandle<T> {
  const token = new InjectionToken<T>(`CO_RUNTIME_CONFIG_${name}`);
  const stateKey = makeStateKey<T>(`co.runtimeConfig.${name}`);

  return {
    token,
    stateKey,
    defaults,
    provideServer(config: T): Provider {
      return { provide: token, useValue: config };
    },
    injectConfig(): T {
      const platformId = inject(PLATFORM_ID);
      const transferState = inject(TransferState, { optional: true });
      const injected = inject(token, { optional: true });

      if (isPlatformServer(platformId)) {
        const resolved: T = { ...defaults, ...(injected ?? {}) };
        transferState?.set(stateKey, resolved);
        return resolved;
      }

      if (transferState?.hasKey(stateKey)) {
        const transferred = transferState.get(stateKey, defaults);
        return { ...defaults, ...transferred };
      }

      return { ...defaults, ...(injected ?? {}) };
    },
  };
}

export interface CoLoggerProviderConfig extends BrowserLoggerConfig {
  /** Optional pre-configured `Logger` instance (e.g. from `@co-company/logger/angular` or with custom external transports). */
  readonly instance?: Logger;
}

/**
 * Injection token for configuring `@co-company/logger/browser` in Angular >= 22 (<24).
 */
export const CO_LOGGER_CONFIG = new InjectionToken<CoLoggerProviderConfig>('CO_LOGGER_CONFIG');

/**
 * Injection token resolving the shared browser-safe `Logger` instance.
 */
export const CO_LOGGER = new InjectionToken<Logger>('CO_LOGGER', {
  providedIn: 'root',
  factory: () => {
    const config = inject(CO_LOGGER_CONFIG, { optional: true });
    if (config?.instance) {
      return config.instance;
    }
    return createBrowserLogger({
      service: 'angular-app',
      ...(config ?? {}),
    });
  },
});

/**
 * Provides a custom-configured (or silenced) `@co-company/logger/browser` instance in Angular DI.
 * Supports passing external logger transports (`OtelTransport`, `PinoTransport`, `WinstonTransport`,
 * `ConsolaTransport`, `BunyanTransport`, `Log4jsTransport`) via `transports` or a pre-built `instance`.
 */
export function provideCoLogger(config: CoLoggerProviderConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: CO_LOGGER_CONFIG, useValue: config },
    {
      provide: CO_LOGGER,
      useFactory: () =>
        config.instance ??
        createBrowserLogger({
          service: 'angular-app',
          ...config,
        }),
    },
  ]);
}

/**
 * Injectable wrapper around `@co-company/logger/browser` allowing external level,
 * transport destination, and silencing control in Angular components and services.
 */
@Injectable({ providedIn: 'root' })
export class CoLoggerService {
  readonly logger: Logger = inject(CO_LOGGER);

  trace(message: string, meta?: Record<string, unknown>): void {
    this.logger.trace(message, meta);
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    this.logger.debug(message, meta);
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.logger.info(message, meta);
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.logger.warn(message, meta);
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.logger.error(message, meta);
  }

  fatal(message: string, meta?: Record<string, unknown>): void {
    this.logger.fatal(message, meta);
  }

  setLevel(level: LogLevelWithSilent): void {
    this.logger.setLevel(level);
  }

  setTransports(transports: readonly LogTransport[]): void {
    this.logger.setTransports(transports);
  }

  silence(): void {
    this.logger.silence();
  }

  child(module: string, extra?: Record<string, unknown>): Logger {
    return this.logger.child({ module, ...(extra ?? {}) });
  }
}
