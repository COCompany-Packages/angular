import { bootstrapApplication } from '@angular/platform-browser';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';
import { AppComponent } from './app/app';

bootstrapApplication(AppComponent, {
  providers: [
    provideCoAngular({
      theme: {
        storageKey: 'co-showcase-theme',
        defaultPreference: 'system',
      },
    }),
    provideTemporalDateAdapter(),
  ],
}).catch((err: unknown) => {
  console.error('Failed to bootstrap @co-company/angular showcase', err);
});
