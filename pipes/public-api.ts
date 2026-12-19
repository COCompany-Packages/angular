import { Pipe, type PipeTransform } from '@angular/core';
import { formatBytes, formatDateTime, formatDuration, type InstantInput } from '@co-company/utils';

@Pipe({ name: 'coBytes', standalone: true })
export class CoBytesPipe implements PipeTransform {
  transform(value: number | null | undefined, decimals = 1): string {
    return formatBytes(value, decimals);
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
  transform(
    value: InstantInput | Temporal.PlainDate | Temporal.PlainDateTime | null | undefined,
    includeTime = true,
    locale = 'en-US',
    timeZone?: string,
  ): string {
    return formatDateTime(value, {
      includeTime,
      locale,
      ...(timeZone ? { timeZone } : {}),
    });
  }
}
