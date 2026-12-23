import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import {
  CoAreaChart,
  CoBarChart,
  CoDataTable,
  CoGaugeChart,
  CoHeatmapChart,
  CoHistogramChart,
  CoKpiCard,
  CoLineChart,
  CoPieChart,
  CoScatterChart,
  CoSparkline,
  downsampleLTTB,
  type CoChartSeries,
} from '@co-company/angular/components/charts';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('@co-company/angular — Charts & Analytics Components', () => {
  it('downsamples high-volume time series via LTTB while preserving endpoints and peaks', () => {
    const start = Temporal.Instant.from('2026-06-01T00:00:00Z');
    const raw = Array.from({ length: 5000 }, (_, i) => ({
      x: start.add({ seconds: i * 10 }),
      y: i === 2500 ? 999 : Math.sin(i / 20) * 10 + 50,
    }));

    const sampled = downsampleLTTB(raw, 120);
    expect(sampled.length).toBe(120);
    expect(sampled[0]).toBe(raw[0]);
    expect(sampled[sampled.length - 1]).toBe(raw[raw.length - 1]);
    expect(Math.max(...sampled.map((p) => p.y))).toBe(999);
  });

  it('renders Line, Area (stacked), Bar (grouped & stacked), and Pie/Donut charts with ARIA & states', () => {
    const baseInstant = Temporal.Instant.from('2026-06-01T10:00:00Z');
    const series: CoChartSeries[] = [
      {
        name: 'Requests',
        data: [
          { x: baseInstant, y: 120 },
          { x: baseInstant.add({ minutes: 5 }), y: 240 },
          { x: baseInstant.add({ minutes: 10 }), y: 180 },
        ],
      },
      {
        name: 'Errors',
        data: [
          { x: baseInstant, y: 10 },
          { x: baseInstant.add({ minutes: 5 }), y: 25 },
          { x: baseInstant.add({ minutes: 10 }), y: 15 },
        ],
      },
    ];

    // Line chart (including loading & error states)
    TestBed.configureTestingModule({ imports: [CoLineChart] });
    const lineFix = TestBed.createComponent(CoLineChart);
    lineFix.componentRef.setInput('title', 'API Traffic');
    lineFix.componentRef.setInput('series', series);
    lineFix.detectChanges();
    expect(lineFix.nativeElement.querySelectorAll('.co-line-path').length).toBe(2);

    lineFix.componentRef.setInput('loading', true);
    lineFix.detectChanges();
    expect(lineFix.nativeElement.querySelector('[aria-busy="true"]')).toBeTruthy();

    lineFix.componentRef.setInput('loading', false);
    lineFix.componentRef.setInput('error', 'Failed to load metrics');
    lineFix.detectChanges();
    expect(lineFix.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Failed to load metrics',
    );
    TestBed.resetTestingModule();

    // Area chart (stacked)
    TestBed.configureTestingModule({ imports: [CoAreaChart] });
    const areaFix = TestBed.createComponent(CoAreaChart);
    areaFix.componentRef.setInput('series', series);
    areaFix.componentRef.setInput('stacked', true);
    areaFix.detectChanges();
    expect(areaFix.nativeElement.querySelectorAll('path').length).toBeGreaterThanOrEqual(4);
    TestBed.resetTestingModule();

    // Bar chart (stacked)
    TestBed.configureTestingModule({ imports: [CoBarChart] });
    const barFix = TestBed.createComponent(CoBarChart);
    barFix.componentRef.setInput('series', [
      { name: 'Desktop', data: [{ label: 'Q1', y: 40 }, { label: 'Q2', y: 65 }] },
      { name: 'Mobile', data: [{ label: 'Q1', y: 30 }, { label: 'Q2', y: 55 }] },
    ]);
    barFix.componentRef.setInput('stacked', true);
    barFix.detectChanges();
    expect(barFix.nativeElement.querySelectorAll('.co-bar-rect').length).toBe(4);
    TestBed.resetTestingModule();

    // Pie & Donut chart
    TestBed.configureTestingModule({ imports: [CoPieChart] });
    const pieFix = TestBed.createComponent(CoPieChart);
    pieFix.componentRef.setInput('series', [
      { name: 'Share', data: [{ label: 'HLS', y: 60 }, { label: 'WebRTC', y: 40 }] },
    ]);
    pieFix.componentRef.setInput('donut', true);
    pieFix.detectChanges();
    expect(pieFix.nativeElement.querySelectorAll('.co-pie-slice').length).toBe(2);
    expect(pieFix.nativeElement.querySelector('.co-donut-total')?.textContent?.trim()).toBe('100');
  });

  it('renders Heatmap, Histogram, Scatter, Gauge, Sparkline, KPI Card, and sortable Data Table', () => {
    // Heatmap
    TestBed.configureTestingModule({ imports: [CoHeatmapChart] });
    const heatFix = TestBed.createComponent(CoHeatmapChart);
    heatFix.componentRef.setInput('cells', [
      { x: 'Mon', y: '08h', value: 12 },
      { x: 'Tue', y: '08h', value: 45 },
      { x: 'Mon', y: '12h', value: 30 },
      { x: 'Tue', y: '12h', value: 80 },
    ]);
    heatFix.detectChanges();
    expect(heatFix.nativeElement.querySelectorAll('.co-heat-cell').length).toBe(4);
    TestBed.resetTestingModule();

    // Histogram
    TestBed.configureTestingModule({ imports: [CoHistogramChart] });
    const histFix = TestBed.createComponent(CoHistogramChart);
    histFix.componentRef.setInput('values', [10, 12, 14, 15, 22, 24, 30, 35, 42, 48]);
    histFix.componentRef.setInput('binCount', 5);
    histFix.detectChanges();
    expect(histFix.nativeElement.querySelectorAll('.co-hist-bar').length).toBe(5);
    TestBed.resetTestingModule();

    // Scatter
    TestBed.configureTestingModule({ imports: [CoScatterChart] });
    const scatFix = TestBed.createComponent(CoScatterChart);
    scatFix.componentRef.setInput('series', [
      { name: 'Latency', data: [{ x: 10, y: 50 }, { x: 20, y: 75 }, { x: 30, y: 110 }] },
    ]);
    scatFix.detectChanges();
    expect(scatFix.nativeElement.querySelectorAll('.co-scatter-dot').length).toBe(3);
    TestBed.resetTestingModule();

    // Gauge
    TestBed.configureTestingModule({ imports: [CoGaugeChart] });
    const gaugeFix = TestBed.createComponent(CoGaugeChart);
    gaugeFix.componentRef.setInput('title', 'CPU Load');
    gaugeFix.componentRef.setInput('value', 72);
    gaugeFix.detectChanges();
    const meter = gaugeFix.nativeElement.querySelector('[role="meter"]') as HTMLElement;
    expect(meter.getAttribute('aria-valuenow')).toBe('72');
    TestBed.resetTestingModule();

    // Sparkline + KPI Card
    TestBed.configureTestingModule({ imports: [CoSparkline, CoKpiCard] });
    const kpiFix = TestBed.createComponent(CoKpiCard);
    kpiFix.componentRef.setInput('label', 'Active streams');
    kpiFix.componentRef.setInput('value', '1,284');
    kpiFix.componentRef.setInput('delta', '+14%');
    kpiFix.componentRef.setInput('trend', 'up');
    kpiFix.componentRef.setInput('sparklineData', [10, 14, 13, 18, 24]);
    kpiFix.detectChanges();
    expect(kpiFix.nativeElement.textContent).toContain('1,284');
    expect(kpiFix.nativeElement.querySelector('co-sparkline svg')).toBeTruthy();
    TestBed.resetTestingModule();

    // Data Table (sorting + pagination)
    TestBed.configureTestingModule({ imports: [CoDataTable] });
    const tableFix = TestBed.createComponent(CoDataTable<{ name: string; score: number }>);
    tableFix.componentRef.setInput('columns', [
      { key: 'name', label: 'Service', sortable: true },
      { key: 'score', label: 'Score', sortable: true, align: 'right' },
    ]);
    tableFix.componentRef.setInput('rows', [
      { name: 'Video', score: 90 },
      { name: 'Audio', score: 99 },
      { name: 'Auth', score: 85 },
    ]);
    tableFix.componentRef.setInput('pageSize', 2);
    tableFix.detectChanges();

    expect(tableFix.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    const sortButtons = tableFix.nativeElement.querySelectorAll('.co-dt-sort-btn') as NodeListOf<HTMLButtonElement>;
    sortButtons[0].click(); // Sort by name ascending -> Audio, Auth, Video
    tableFix.detectChanges();
    const firstRowCells = tableFix.nativeElement.querySelectorAll('tbody tr:first-child td');
    expect(firstRowCells[0]?.textContent?.trim()).toBe('Audio');
  });
});
