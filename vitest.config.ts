import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const resolveDist = (file: string): string =>
  fileURLToPath(new URL(`./dist/fesm2022/${file}`, import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: '@co-company/angular/components/audio', replacement: resolveDist('co-company-angular-components-audio.mjs') },
      { find: '@co-company/angular/components/video', replacement: resolveDist('co-company-angular-components-video.mjs') },
      { find: '@co-company/angular/components/ui', replacement: resolveDist('co-company-angular-components-ui.mjs') },
      { find: '@co-company/angular/components/toast', replacement: resolveDist('co-company-angular-components-toast.mjs') },
      { find: '@co-company/angular/components/modals', replacement: resolveDist('co-company-angular-components-modals.mjs') },
      { find: '@co-company/angular/components/table', replacement: resolveDist('co-company-angular-components-table.mjs') },
      { find: '@co-company/angular/components/charts', replacement: resolveDist('co-company-angular-components-charts.mjs') },
      { find: '@co-company/angular/components/pipeline', replacement: resolveDist('co-company-angular-components-pipeline.mjs') },
      { find: '@co-company/angular/components/background-tasks', replacement: resolveDist('co-company-angular-components-background-tasks.mjs') },
      { find: '@co-company/angular/components/image', replacement: resolveDist('co-company-angular-components-image.mjs') },
      { find: '@co-company/angular/components/media-card', replacement: resolveDist('co-company-angular-components-media-card.mjs') },
      { find: '@co-company/angular/components/commands', replacement: resolveDist('co-company-angular-components-commands.mjs') },
      { find: '@co-company/angular/components/context-menu', replacement: resolveDist('co-company-angular-components-context-menu.mjs') },
      { find: '@co-company/angular/directives', replacement: resolveDist('co-company-angular-directives.mjs') },
      { find: '@co-company/angular/pipes', replacement: resolveDist('co-company-angular-pipes.mjs') },
      { find: '@co-company/angular/guards', replacement: resolveDist('co-company-angular-guards.mjs') },
      { find: '@co-company/angular/interceptors', replacement: resolveDist('co-company-angular-interceptors.mjs') },
      { find: '@co-company/angular/services', replacement: resolveDist('co-company-angular-services.mjs') },
      { find: '@co-company/angular/forms', replacement: resolveDist('co-company-angular-forms.mjs') },
      { find: '@co-company/angular/media', replacement: resolveDist('co-company-angular-media.mjs') },
      { find: '@co-company/angular', replacement: resolveDist('co-company-angular.mjs') },
    ],
  },
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.spec.ts'],
  },
});
