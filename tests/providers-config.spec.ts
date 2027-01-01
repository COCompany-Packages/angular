import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  CO_LABELS_EN,
  CO_LABELS_ES,
  CO_TOAST_CONFIG,
  provideCoAngular,
} from '@co-company/angular';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoBackgroundTasksPanel } from '@co-company/angular/components/background-tasks';
import { CoChartFrame, CoDataTable, CoLineChart, CoPieChart } from '@co-company/angular/components/charts';
import { CoImage } from '@co-company/angular/components/image';
import { CoTable } from '@co-company/angular/components/table';
import {
  CO_TOAST_CONFIG as TOAST_REEXPORTED_TOKEN,
  provideCoToast,
} from '@co-company/angular/components/toast';
import {
  CoAlert,
  CoBrandBadge,
  CoChipFilter,
  CoColorPicker,
  CoIcon,
  CoLoadingScreen,
  CoSearchInput,
  CoStatePanel,
  CoStepper,
  CoUploadFile,
} from '@co-company/angular/components/ui';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import { CoBytesPipe, CoDateTimePipe } from '@co-company/angular/pipes';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('@co-company/angular — Global Configuration Providers (Phase 1 & Phase 2)', () => {
  it('shares the exact CO_TOAST_CONFIG token between provideCoAngular({ toast }) and provideCoToast()', () => {
    expect(CO_TOAST_CONFIG).toBe(TOAST_REEXPORTED_TOKEN);

    TestBed.configureTestingModule({
      providers: [provideCoAngular({ toast: { appearance: 'solid', durationMs: 3200 } })],
    });
    expect(TestBed.inject(CO_TOAST_CONFIG)).toEqual({ appearance: 'solid', durationMs: 3200 });

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideCoToast({ appearance: 'minimal' })],
    });
    expect(TestBed.inject(CO_TOAST_CONFIG)).toEqual({ appearance: 'minimal' });
  });

  it('applies CO_LOCALE_CONFIG to CoBytesPipe and CoDateTimePipe with explicit argument override', () => {
    TestBed.configureTestingModule({
      providers: [
        CoBytesPipe,
        CoDateTimePipe,
        provideCoAngular({
          locale: { locale: 'es-CO', timeZone: 'UTC', bytesDecimals: 2 },
        }),
      ],
    });

    const bytesPipe = TestBed.inject(CoBytesPipe);
    const datePipe = TestBed.inject(CoDateTimePipe);

    expect(bytesPipe.transform(1536)).toBe('1.50 KB');
    expect(bytesPipe.transform(1536, 0)).toBe('2 KB');

    const instant = Temporal.Instant.from('2026-06-15T12:00:00Z');
    const esFormatted = datePipe.transform(instant, false);
    const enOverride = datePipe.transform(instant, false, 'en-US', 'UTC');
    expect(esFormatted).toBeTruthy();
    expect(enOverride).toContain('2026');
  });

  it('applies CO_BRAND_CONFIG and CO_ICON_CONFIG with local input precedence', () => {
    TestBed.configureTestingModule({
      imports: [CoBrandBadge, CoIcon],
      providers: [
        provideCoAngular({
          brand: { brandName: 'Acme Corp', prefix: 'Powered by', description: 'Cloud suite' },
          icon: { fontSet: 'material-icons-round', defaultSize: '1.5rem' },
        }),
      ],
    });

    const brandFixture = TestBed.createComponent(CoBrandBadge);
    brandFixture.componentRef.setInput('showDescription', true);
    brandFixture.detectChanges();
    expect(brandFixture.nativeElement.textContent).toContain('Acme Corp');
    expect(brandFixture.nativeElement.textContent).toContain('Powered by');
    expect(brandFixture.nativeElement.textContent).toContain('Cloud suite');

    brandFixture.componentRef.setInput('brandName', 'Local Brand');
    brandFixture.detectChanges();
    expect(brandFixture.nativeElement.textContent).toContain('Local Brand');
    expect(brandFixture.nativeElement.textContent).not.toContain('Acme Corp');

    const iconFixture = TestBed.createComponent(CoIcon);
    iconFixture.componentRef.setInput('icon', 'home');
    iconFixture.detectChanges();
    const matIcon = iconFixture.nativeElement.querySelector('mat-icon') as HTMLElement;
    expect(matIcon.style.getPropertyValue('--co-icon-size')).toBe('1.5rem');

    iconFixture.componentRef.setInput('size', '2rem');
    iconFixture.detectChanges();
    expect(matIcon.style.getPropertyValue('--co-icon-size')).toBe('2rem');
  });

  it('applies CO_LABELS_ES globally across UI components and respects local overrides', () => {
    expect(CO_LABELS_EN.common?.confirm).toBe('Confirm');
    expect(CO_LABELS_ES.common?.confirm).toBe('Confirmar');

    TestBed.configureTestingModule({
      imports: [
        CoAlert,
        CoSearchInput,
        CoStatePanel,
        CoLoadingScreen,
        CoChipFilter,
        CoStepper,
        CoBackgroundTasksPanel,
      ],
      providers: [provideCoAngular({ labels: CO_LABELS_ES })],
    });

    const alertFix = TestBed.createComponent(CoAlert);
    alertFix.componentRef.setInput('title', 'Aviso');
    alertFix.componentRef.setInput('details', 'Detalle técnico');
    alertFix.detectChanges();
    expect(alertFix.nativeElement.textContent).toContain('Ver detalles');

    alertFix.componentRef.setInput('showDetailsLabel', 'Más info');
    alertFix.detectChanges();
    expect(alertFix.nativeElement.textContent).toContain('Más info');

    const searchFix = TestBed.createComponent(CoSearchInput);
    searchFix.detectChanges();
    const inputEl = searchFix.nativeElement.querySelector('input') as HTMLInputElement;
    expect(inputEl.placeholder).toBe('Buscar...');

    const stateFix = TestBed.createComponent(CoStatePanel);
    stateFix.componentRef.setInput('mode', 'empty');
    stateFix.detectChanges();
    expect(stateFix.nativeElement.textContent).toContain('No se encontraron registros.');

    const loadFix = TestBed.createComponent(CoLoadingScreen);
    loadFix.detectChanges();
    expect(loadFix.nativeElement.textContent).toContain('Cargando...');

    const stepFix = TestBed.createComponent(CoStepper);
    stepFix.componentRef.setInput('steps', [
      { id: '1', label: 'Paso 1', optional: true },
      { id: '2', label: 'Paso 2' },
    ]);
    stepFix.detectChanges();
    expect(stepFix.nativeElement.textContent).toContain('Atrás');
    expect(stepFix.nativeElement.textContent).toContain('Siguiente');
    expect(stepFix.nativeElement.textContent).toContain('Opcional');

    const tasksFix = TestBed.createComponent(CoBackgroundTasksPanel);
    tasksFix.detectChanges();
    expect(tasksFix.nativeElement.textContent).toContain('Tareas en segundo plano');
    expect(tasksFix.nativeElement.textContent).toContain('Sin tareas activas');
  });

  it('applies Phase 2 providers: image, upload, table, charts, colorPicker, and media', () => {
    TestBed.configureTestingModule({
      imports: [
        CoImage,
        CoUploadFile,
        CoTable,
        CoChartFrame,
        CoLineChart,
        CoPieChart,
        CoDataTable,
        CoColorPicker,
        CoVideoPlayerComponent,
        CoAudioPlayerComponent,
      ],
      providers: [
        provideCoAngular({
          labels: CO_LABELS_ES,
          image: { aspectRatio: '4 / 3', objectFit: 'contain', protected: true },
          upload: { maxSizeMb: 250, allowPreview: true, maxFiles: 5 },
          table: {
            defaultPageSize: 25,
            pageSizeOptions: [25, 50],
            messageNoData: 'Tabla vacía global',
          },
          charts: {
            colors: ['#112233', '#445566'],
            loadingMessage: 'Cargando métricas…',
            emptyMessage: 'Sin métricas',
            tooltip: false,
          },
          colorPicker: {
            variant: 'field',
            presets: ['#111111', '#222222'],
            showHex: false,
          },
          media: {
            livePosition: 'bottom-controls',
            liveColor: '#ff0055',
            playbackRates: [1, 1.5, 2],
            labels: { live: 'EN VIVO' },
          },
        }),
      ],
    });

    const imgFix = TestBed.createComponent(CoImage);
    imgFix.componentRef.setInput('alt', 'Configured image');
    imgFix.detectChanges();
    expect(imgFix.componentInstance.resolvedAspectRatio()).toBe('4 / 3');
    expect(imgFix.componentInstance.resolvedObjectFit()).toBe('contain');
    expect(imgFix.componentInstance.resolvedProtected()).toBe(true);

    imgFix.componentRef.setInput('aspectRatio', '1 / 1');
    imgFix.detectChanges();
    expect(imgFix.componentInstance.resolvedAspectRatio()).toBe('1 / 1');

    const uploadFix = TestBed.createComponent(CoUploadFile);
    uploadFix.componentRef.setInput('accept', ['.pdf']);
    uploadFix.detectChanges();
    expect(uploadFix.componentInstance.resolvedMaxSizeMb()).toBe(250);
    expect(uploadFix.componentInstance.resolvedAllowPreview()).toBe(true);
    expect(uploadFix.componentInstance.resolvedMaxFiles()).toBe(5);
    expect(uploadFix.nativeElement.textContent).toContain('Max 250 MB');

    const tableFix = TestBed.createComponent(CoTable);
    tableFix.componentRef.setInput('config', { data: [] });
    tableFix.detectChanges();
    expect(tableFix.nativeElement.textContent).toContain('Tabla vacía global');

    const chartFix = TestBed.createComponent(CoChartFrame);
    chartFix.componentRef.setInput('empty', true);
    chartFix.detectChanges();
    expect(chartFix.nativeElement.textContent).toContain('Sin métricas');

    const pickerFix = TestBed.createComponent(CoColorPicker);
    pickerFix.detectChanges();
    expect(pickerFix.componentInstance.resolvedVariant()).toBe('field');
    expect(pickerFix.componentInstance.resolvedPresets()).toEqual(['#111111', '#222222']);
    expect(pickerFix.componentInstance.resolvedShowHex()).toBe(false);

    const videoFix = TestBed.createComponent(CoVideoPlayerComponent);
    videoFix.detectChanges();
    expect(videoFix.componentInstance.resolvedLivePosition()).toBe('bottom-controls');
    expect(videoFix.componentInstance.resolvedLiveColor()).toBe('#ff0055');
    expect(videoFix.componentInstance.resolvedPlaybackRates()).toEqual([1, 1.5, 2]);
    expect(videoFix.componentInstance.resolvedLabels().live).toBe('EN VIVO');

    // Local labels merge over provider labels
    videoFix.componentRef.setInput('labels', { live: 'DIRECTO' });
    videoFix.detectChanges();
    expect(videoFix.componentInstance.resolvedLabels().live).toBe('DIRECTO');

    const audioFix = TestBed.createComponent(CoAudioPlayerComponent);
    audioFix.detectChanges();
    expect(audioFix.componentInstance.resolvedLiveColor()).toBe('#ff0055');
    expect(audioFix.componentInstance.resolvedPlaybackRates()).toEqual([1, 1.5, 2]);
    expect(audioFix.componentInstance.resolvedLabels().live).toBe('EN VIVO');
  });
});
