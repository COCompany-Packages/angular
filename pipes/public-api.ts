import { inject, Pipe, type PipeTransform } from '@angular/core';
import { CO_LOCALE_CONFIG, type CoLocaleConfig } from '@co-company/angular';
import { formatBytes, formatDateTime, formatDuration, type InstantInput } from '@co-company/utils';

function injectOptionalLocaleConfig(): CoLocaleConfig | null {
  try {
    return inject(CO_LOCALE_CONFIG, { optional: true });
  } catch {
    return null;
  }
}

@Pipe({ name: 'coBytes', standalone: true })
export class CoBytesPipe implements PipeTransform {
  private readonly localeConfig = injectOptionalLocaleConfig();

  transform(value: number | null | undefined, decimals?: number): string {
    const resolvedDecimals = decimals ?? this.localeConfig?.bytesDecimals ?? 1;
    return formatBytes(value, resolvedDecimals);
  }
}

@Pipe({ name: 'coDuration', standalone: true })
export class CoDurationPipe implements PipeTransform {
  transform(input: number | Temporal.Duration | null | undefined): string {
    return formatDuration(input);
  }
}

@Pipe({ name: 'coDateTime', standalone: true })
export class CoDateTimePipe implements PipeTransform {
  private readonly localeConfig = injectOptionalLocaleConfig();

  transform(
    value: InstantInput | Temporal.PlainDate | Temporal.PlainDateTime | null | undefined,
    includeTime = true,
    locale?: string,
    timeZone?: string,
  ): string {
    const resolvedLocale = locale ?? this.localeConfig?.locale ?? 'en-US';
    const resolvedTimeZone = timeZone ?? this.localeConfig?.timeZone;
    return formatDateTime(value, {
      includeTime,
      locale: resolvedLocale,
      ...(resolvedTimeZone ? { timeZone: resolvedTimeZone } : {}),
    });
  }
}
