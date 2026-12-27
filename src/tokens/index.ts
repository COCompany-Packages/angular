import { InjectionToken, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type { ErrorMessages, ThemePreference, ToastVariant } from '../types';

export * from './color.utils';

export interface CoThemeConfig {
  readonly storageKey?: string;
  readonly transitionClass?: string;
  readonly fallbackClass?: string;
  readonly defaultPreference?: ThemePreference;
}

export interface CoSeoConfig {
  readonly appName: string;
  readonly publicUrl?: string;
  readonly jsonLdScriptId?: string;
}

export interface CoTablePreferencesAdapter {
  getPageSize(): number | undefined;
  setPageSize(size: number): void;
}

export interface CoClipboardNotifier {
  notify(message: string, variant: ToastVariant): void;
}

export const CO_THEME_CONFIG = new InjectionToken<CoThemeConfig>('CO_THEME_CONFIG');

export const CO_SEO_CONFIG = new InjectionToken<CoSeoConfig>('CO_SEO_CONFIG');

export const CO_FORM_ERROR_MESSAGES = new InjectionToken<ErrorMessages>('CO_FORM_ERROR_MESSAGES');

export const CO_TABLE_PREFERENCES = new InjectionToken<CoTablePreferencesAdapter>(
  'CO_TABLE_PREFERENCES',
);

export const CO_CLIPBOARD_NOTIFIER = new InjectionToken<CoClipboardNotifier>(
  'CO_CLIPBOARD_NOTIFIER',
);

export interface CoAngularProviderOptions {
  readonly theme?: CoThemeConfig;
  readonly seo?: CoSeoConfig;
  readonly formErrorMessages?: ErrorMessages;
  readonly tablePreferences?: CoTablePreferencesAdapter;
  readonly clipboardNotifier?: CoClipboardNotifier;
}

/**
 * Convenience provider helper to configure `@co-company/angular` DI tokens at app bootstrap.
 */
export function provideCoAngular(options: CoAngularProviderOptions = {}): EnvironmentProviders {
  const providers = [];
  if (options.theme) {
    providers.push({ provide: CO_THEME_CONFIG, useValue: options.theme });
  }
  if (options.seo) {
    providers.push({ provide: CO_SEO_CONFIG, useValue: options.seo });
  }
  if (options.formErrorMessages) {
    providers.push({ provide: CO_FORM_ERROR_MESSAGES, useValue: options.formErrorMessages });
  }
  if (options.tablePreferences) {
    providers.push({ provide: CO_TABLE_PREFERENCES, useValue: options.tablePreferences });
  }
  if (options.clipboardNotifier) {
    providers.push({ provide: CO_CLIPBOARD_NOTIFIER, useValue: options.clipboardNotifier });
  }
  return makeEnvironmentProviders(providers);
}
