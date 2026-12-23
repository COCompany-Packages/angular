import { bootstrapApplication } from '@angular/platform-browser';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';
import { provideCoLogger } from '@co-company/angular/services';
import { createBrowserLogger } from '@co-company/logger/browser';
import { AppComponent } from './app/app';

const bootstrapLogger = createBrowserLogger({
  service: 'angular-showcase',
  level: 'info',
});

bootstrapApplication(AppComponent, {
  providers: [
    provideCoAngular({
      theme: {
        storageKey: 'co-showcase-theme',
        defaultPreference: 'system',
      },
    }),
    provideCoLogger({ service: 'angular-showcase', level: 'debug' }),
    provideTemporalDateAdapter(),
  ],
}).catch((err: unknown) => {
  bootstrapLogger.error('Failed to bootstrap @co-company/angular showcase', { err });
});
