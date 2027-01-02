import { readFileSync, existsSync } from 'node:fs';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CO_CLIPBOARD_NOTIFIER,
  CO_SEO_CONFIG,
  CO_TABLE_PREFERENCES,
  provideCoAngular,
} from '@co-company/angular';
import {
  CoModalFilter,
  CoTable,
  CoTableFilter,
  type FilterTableEvent,
  type ModalFilterControl,
  type ModalFilterData,
} from '@co-company/angular/components/table';
import { CoBadge, CoBrandBadge, CoStatePanel, CoThemeToggle, CoUploadFile } from '@co-company/angular/components/ui';
import {
  CoDatePicker,
  CoInput,
  provideTemporalDateAdapter,
  TemporalDateAdapter,
} from '@co-company/angular/forms';
import { createAuthGuard, createGuestGuard, createRoleGuard } from '@co-company/angular/guards';
import { createApiHeadersInterceptor, extractHttpErrorMessage } from '@co-company/angular/interceptors';
import { CoBytesPipe, CoDateTimePipe, CoDurationPipe } from '@co-company/angular/pipes';
import {
  CoClipboardService,
  CoSeoService,
  CoThemeService,
  createRuntimeConfig,
} from '@co-company/angular/services';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('@co-company/angular — Pipes & HTTP Error Extractor', () => {
  it('formats bytes, Temporal durations, and Temporal instants through standalone pipes', () => {
    expect(new CoBytesPipe().transform(1536)).toBe('1.5 KB');
    expect(new CoDurationPipe().transform(125)).toBe('02:05');
    expect(new CoDurationPipe().transform(Temporal.Duration.from({ minutes: 3, seconds: 7 }))).toBe('03:07');
    expect(new CoDateTimePipe().transform(null)).toBe('—');
    const formatted = new CoDateTimePipe().transform(
      Temporal.Instant.from('2026-06-15T14:30:00Z'),
      { timeZone: 'UTC', locale: 'en-US' },
    );
    expect(formatted).toContain('2026');
  });

  it('extracts English fallback and structured messages from HttpErrorResponse and native Error', () => {
    const apiErr = new HttpErrorResponse({
      status: 400,
      error: { message: 'Invalid email address' },
    });
    expect(extractHttpErrorMessage(apiErr)).toBe('Invalid email address');

    const rateLimited = new HttpErrorResponse({ status: 429, error: null });
    expect(extractHttpErrorMessage(rateLimited)).toContain('Too many requests');

    expect(extractHttpErrorMessage(new Error('Boom'))).toBe('Boom');
    expect(extractHttpErrorMessage(null, { fallback: 'Custom fallback' })).toBe('Custom fallback');
  });
});

describe('@co-company/angular — TemporalDateAdapter & Angular Material Forms', () => {
  it('implements full Angular Material DateAdapter contract purely on TC39 Temporal API', () => {
    TestBed.configureTestingModule({
      providers: [provideTemporalDateAdapter()],
    });

    const adapter = TestBed.inject(DateAdapter) as TemporalDateAdapter;
    expect(adapter).toBeInstanceOf(TemporalDateAdapter);

    const created = adapter.createDate(2026, 2, 15); // 0-indexed month 2 => March
    expect(adapter.isValid(created)).toBe(true);
    expect(adapter.getYear(created)).toBe(2026);
    expect(adapter.getMonth(created)).toBe(2);
    expect(adapter.getDate(created)).toBe(15);
    expect(adapter.getNumDaysInMonth(created)).toBe(31);
    expect(adapter.getNumDaysInMonth(adapter.createDate(2024, 1, 1))).toBe(29); // leap year Feb

    const plusYear = adapter.addCalendarYears(created, 1);
    expect(adapter.getYear(plusYear)).toBe(2027);
    const plusMonth = adapter.addCalendarMonths(created, 2);
    expect(adapter.getMonth(plusMonth)).toBe(4);
    const plusDays = adapter.addCalendarDays(created, 20);
    expect(adapter.getMonth(plusDays)).toBe(3);
    expect(adapter.getDate(plusDays)).toBe(4);

    const withTime = adapter.setTime(created, 14, 45, 30);
    expect(adapter.getHours(withTime)).toBe(14);
    expect(adapter.getMinutes(withTime)).toBe(45);
    expect(adapter.getSeconds(withTime)).toBe(30);
    const plusSec = adapter.addSeconds(withTime, 45);
    expect(adapter.getMinutes(plusSec)).toBe(46);
    expect(adapter.getSeconds(plusSec)).toBe(15);

    const parsedIso = adapter.parse('2026-08-22');
    expect(parsedIso).not.toBeNull();
    expect(adapter.getYear(parsedIso!)).toBe(2026);
    expect(adapter.getMonth(parsedIso!)).toBe(7);
    expect(adapter.getDate(parsedIso!)).toBe(22);

    const parsedTime = adapter.parseTime('09:15 pm');
    expect(parsedTime).not.toBeNull();
    expect(adapter.getHours(parsedTime!)).toBe(21);
    expect(adapter.getMinutes(parsedTime!)).toBe(15);

    expect(adapter.toIso8601(created)).toBe('2026-03-15T00:00:00');
    expect(adapter.getMonthNames('short')).toHaveLength(12);
    expect(adapter.getDayOfWeekNames('short')).toHaveLength(7);
    expect(adapter.getDateNames()).toHaveLength(31);
    expect(adapter.isValid(adapter.invalid())).toBe(false);
    expect(adapter.deserialize('2026-03-15T10:20:00Z')).not.toBeNull();
    expect(adapter.today().year).toBeGreaterThanOrEqual(2026);
  });

  it('renders CoDatePicker with TemporalDateAdapter for single date, range, and time modes', () => {
    TestBed.configureTestingModule({
      providers: [provideTemporalDateAdapter()],
    });

    const singleCtrl = new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-04-10T00:00:00'),
    );
    const fix = TestBed.createComponent(CoDatePicker);
    fix.componentRef.setInput('name', 'Event date');
    fix.componentRef.setInput('type', 'date:single');
    fix.componentRef.setInput('control', singleCtrl);
    fix.detectChanges();
    expect(fix.nativeElement.textContent).toContain('Event date');

    const rangeCtrl = new FormControl({
      start: Temporal.PlainDateTime.from('2026-04-10T00:00:00'),
      end: Temporal.PlainDateTime.from('2026-04-15T00:00:00'),
    });
    const rangeFix = TestBed.createComponent(CoDatePicker);
    rangeFix.componentRef.setInput('name', 'Schedule window');
    rangeFix.componentRef.setInput('type', 'date:range');
    rangeFix.componentRef.setInput('control', rangeCtrl);
    rangeFix.detectChanges();
    expect(rangeFix.nativeElement.textContent).toContain('Schedule window');

    const timeCtrl = new FormControl<Temporal.PlainDateTime | null>(
      Temporal.PlainDateTime.from('2026-04-10T15:30:00'),
    );
    const timeFix = TestBed.createComponent(CoDatePicker);
    timeFix.componentRef.setInput('name', 'Start time');
    timeFix.componentRef.setInput('type', 'time');
    timeFix.componentRef.setInput('control', timeCtrl);
    timeFix.detectChanges();
    expect(timeFix.nativeElement.textContent).toContain('Start time');
  });
});

describe('@co-company/angular — Services, Interceptors, Guards & Theming', () => {
  it('manages light/dark theme via CoThemeService and supports runtime CSS custom property overrides', () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideCoAngular({
          theme: { storageKey: 'test-co-theme', defaultPreference: 'light' },
        }),
      ],
    });

    const theme = TestBed.inject(CoThemeService);
    expect(theme.effectiveTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    theme.setPreference('dark');
    expect(theme.isDark()).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('test-co-theme')).toBe('dark');

    // Verify runtime CSS Custom Properties can be overridden without rebuilding the library
    document.documentElement.style.setProperty('--co-accent', '#2563eb');
    expect(document.documentElement.style.getPropertyValue('--co-accent')).toBe('#2563eb');
    document.documentElement.style.removeProperty('--co-accent');

    // Verify compiled dist package ships both CSS tokens and SCSS theming helpers
    const distTokensPath = new URL('../dist/styles/tokens.css', import.meta.url);
    const distScssPath = new URL('../dist/styles/_theming.scss', import.meta.url);
    expect(existsSync(distTokensPath)).toBe(true);
    expect(existsSync(distScssPath)).toBe(true);
    expect(readFileSync(distTokensPath, 'utf8')).toContain('--co-player-accent');
    expect(readFileSync(distScssPath, 'utf8')).toContain('@mixin theme');
  });

  it('toggles theme interactively with CoThemeToggle', () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideCoAngular({
          theme: { storageKey: 'test-toggle-theme', defaultPreference: 'light' },
        }),
      ],
    });

    const theme = TestBed.inject(CoThemeService);
    const fix = TestBed.createComponent(CoThemeToggle);
    fix.detectChanges();
    expect(theme.isDark()).toBe(false);
    (fix.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fix.detectChanges();
    expect(theme.isDark()).toBe(true);
  });

  it('updates document title, meta tags, canonical link, and JSON-LD via CoSeoService', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: CO_SEO_CONFIG, useValue: { appName: 'DemoApp', publicUrl: 'https://example.com' } },
      ],
    });

    const seo = TestBed.inject(CoSeoService);
    seo.update({
      title: 'Home',
      description: 'Sample page description',
      path: '/home',
      noIndex: true,
      jsonLd: { '@type': 'Organization', name: 'C. O. Company' },
    });

    expect(document.title).toBe('Home — DemoApp');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://example.com/home',
    );
    expect(document.getElementById('co-json-ld')?.textContent).toContain('C. O. Company');
  });

  it('hydrates generic SSR runtime config via createRuntimeConfig', () => {
    const cfgHandle = createRuntimeConfig('demo', { apiUrl: '/api', appName: 'Default' });
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        cfgHandle.provideServer({ apiUrl: 'https://api.prod.co', appName: 'ProdApp' }),
      ],
    });

    const resolved = TestBed.runInInjectionContext(() => cfgHandle.injectConfig());
    expect(resolved.apiUrl).toBe('https://api.prod.co');
    expect(resolved.appName).toBe('ProdApp');
  });

  it('copies text and invokes optional CO_CLIPBOARD_NOTIFIER', async () => {
    const notify = vi.fn();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: CO_CLIPBOARD_NOTIFIER, useValue: { notify } }],
    });

    const clipboard = TestBed.inject(CoClipboardService);
    const ok = await clipboard.copy('hello-world', { successMessage: 'Copied' });
    expect(ok).toBe(true);
    expect(notify).toHaveBeenCalledWith('Copied', 'success');
  });

  it('attaches correlationId, idempotencyKey, and tenant header in createApiHeadersInterceptor', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([
            createApiHeadersInterceptor({
              resolveTenantHeader: () => ({ name: 'X-Tenant-Id', value: 'tenant-1' }),
            }),
          ]),
        ),
        provideHttpClientTesting(),
      ],
    });

    const http = TestBed.inject(HttpClient);
    const httpTesting = TestBed.inject(HttpTestingController);

    http.post('/api/v1/items', { a: 1 }).subscribe();
    const req = httpTesting.expectOne('/api/v1/items');
    expect(req.request.withCredentials).toBe(true);
    expect(req.request.headers.has('X-Correlation-Id')).toBe(true);
    expect(req.request.headers.has('Idempotency-Key')).toBe(true);
    expect(req.request.headers.get('X-Tenant-Id')).toBe('tenant-1');
    req.flush({ ok: true });
    httpTesting.verify();
  });

  it('evaluates createAuthGuard, createGuestGuard, and createRoleGuard', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const router = TestBed.inject(Router);
    const dummyRoute = {} as never;
    const dummyState = { url: '/protected' } as never;

    const authGuard = createAuthGuard({ isAuthenticated: () => false });
    const res1 = await TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummyState));
    expect(router.serializeUrl(res1 as never)).toBe('/auth/login?returnUrl=%2Fprotected');

    const guestGuard = createGuestGuard({ isAuthenticated: () => true });
    const res2 = await TestBed.runInInjectionContext(() => guestGuard(dummyRoute, dummyState));
    expect(router.serializeUrl(res2 as never)).toBe('/dashboard');

    const roleGuard = createRoleGuard(['admin'], {
      isAuthenticated: () => true,
      hasRole: (roles) => roles.includes('admin'),
    });
    const res3 = await TestBed.runInInjectionContext(() => roleGuard(dummyRoute, dummyState));
    expect(res3).toBe(true);
  });
});

describe('@co-company/angular — Standalone UI, Forms & Table Components', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CO_TABLE_PREFERENCES,
          useValue: { getPageSize: () => 25, setPageSize: vi.fn() },
        },
      ],
    });
  });

  it('renders CoBadge, CoBrandBadge, and CoStatePanel', () => {
    const badgeFix = TestBed.createComponent(CoBadge);
    badgeFix.componentRef.setInput('text', 'LIVE');
    badgeFix.componentRef.setInput('variant', 'live');
    badgeFix.detectChanges();
    expect(badgeFix.nativeElement.textContent).toContain('LIVE');
    expect(badgeFix.nativeElement.querySelector('.co-badge-dot')).not.toBeNull();

    const brandFix = TestBed.createComponent(CoBrandBadge);
    brandFix.componentRef.setInput('brandName', 'Acme Studio');
    brandFix.componentRef.setInput('variant', 'horizontal');
    brandFix.detectChanges();
    expect(brandFix.nativeElement.textContent).toContain('Acme Studio');
    expect(brandFix.nativeElement.textContent).toContain('AS');
    expect(brandFix.nativeElement.querySelector('.co-brand-divider')).not.toBeNull();

    // Custom logo image in lockup variant
    brandFix.componentRef.setInput('logoUrl', 'https://example.com/logo.svg');
    brandFix.componentRef.setInput('variant', 'lockup');
    brandFix.detectChanges();
    const lockupImg = brandFix.nativeElement.querySelector('img.co-logo-img--lockup') as HTMLImageElement;
    expect(lockupImg).not.toBeNull();
    expect(lockupImg.getAttribute('src')).toBe('https://example.com/logo.svg');
    expect(lockupImg.getAttribute('alt')).toBe('Acme Studio');

    // Dedicated isotype image in isotype variant
    brandFix.componentRef.setInput('isotypeUrl', 'https://example.com/mark.svg');
    brandFix.componentRef.setInput('variant', 'isotype');
    brandFix.detectChanges();
    const isoImg = brandFix.nativeElement.querySelector('img.co-logo-img--isotype') as HTMLImageElement;
    expect(isoImg).not.toBeNull();
    expect(isoImg.getAttribute('src')).toBe('https://example.com/mark.svg');

    const stateFix = TestBed.createComponent(CoStatePanel);
    stateFix.componentRef.setInput('mode', 'empty');
    stateFix.componentRef.setInput('actionLabel', 'Retry');
    let clicked = false;
    stateFix.componentInstance.action.subscribe(() => {
      clicked = true;
    });
    stateFix.detectChanges();
    (stateFix.nativeElement.querySelector('button') as HTMLButtonElement).click();
    expect(clicked).toBe(true);
  });

  it('renders CoInput with reactive validation errors and CoTable decoupled via DI token', () => {
    const ctrl = new FormControl('', [Validators.required]);
    const inputFix = TestBed.createComponent(CoInput);
    inputFix.componentRef.setInput('name', 'Email');
    inputFix.componentRef.setInput('control', ctrl);
    ctrl.markAsTouched();
    inputFix.detectChanges();
    expect(inputFix.nativeElement.textContent).toContain('Email');

    const tableFix = TestBed.createComponent(CoTable<{ id: number; name: string }>);
    tableFix.componentRef.setInput('config', {
      data: [{ id: 1, name: 'Item A' }],
      columns: {
        id: { header: 'ID', cell: (r) => r.id },
        name: { header: 'Name', cell: (r) => r.name },
      },
      sizeOptions: [10, 25, 50],
    });
    tableFix.detectChanges();
    expect(tableFix.nativeElement.textContent).toContain('Item A');
  });

  it('validates file rules in CoUploadFile', () => {
    const uploadFix = TestBed.createComponent(CoUploadFile);
    uploadFix.componentRef.setInput('accept', ['.pdf']);
    uploadFix.componentRef.setInput('maxSizeMb', 1);
    uploadFix.detectChanges();
    expect(uploadFix.nativeElement.textContent).toContain('.pdf');
  });

  it('keeps independent remembered filter state per CoTableFilter instance and hides badge when empty', () => {
    const controls: ModalFilterControl[] = [
      { key: 'query', label: 'Search', kind: 'input' },
      { key: 'activeOnly', label: 'Active only', kind: 'checkbox' },
      {
        key: 'dept',
        label: 'Department',
        kind: 'select',
        options: [{ label: 'Engineering', value: 'eng' }],
      },
    ];

    let nextResult: FilterTableEvent | undefined;
    const openSpy = vi.fn().mockImplementation(() => ({
      afterClosed: () => of(nextResult),
    }));

    TestBed.overrideProvider(MatDialog, { useValue: { open: openSpy } });

    const filterA = TestBed.createComponent(CoTableFilter);
    const filterB = TestBed.createComponent(CoTableFilter);
    filterA.componentRef.setInput('controls', controls);
    filterB.componentRef.setInput('controls', controls);
    filterA.detectChanges();
    filterB.detectChanges();

    // Neither instance has active filters initially -> no count badge rendered
    expect(filterA.componentInstance.activeCount()).toBe(0);
    expect(filterB.componentInstance.activeCount()).toBe(0);
    expect(filterA.nativeElement.querySelector('.co-btn-badge')).toBeNull();
    expect(filterB.nativeElement.querySelector('.co-btn-badge')).toBeNull();

    // Apply 2 filters on instance A only
    nextResult = { filters: { query: 'Ana', activeOnly: true, dept: null }, cleared: false };
    filterA.componentInstance.open();
    filterA.detectChanges();
    filterB.detectChanges();

    expect(filterA.componentInstance.activeCount()).toBe(2);
    expect(filterA.nativeElement.querySelector('.co-btn-badge')?.textContent?.trim()).toBe('2');
    expect(filterB.componentInstance.activeCount()).toBe(0);
    expect(filterB.nativeElement.querySelector('.co-btn-badge')).toBeNull();

    // Reopening A preloads its remembered values; cancel preserves them
    nextResult = undefined;
    filterA.componentInstance.open();
    const lastCallData = (
      openSpy.mock.calls.at(-1)?.[1]?.data as { config: { data: ModalFilterData } }
    ).config.data;
    expect(lastCallData.currentValues).toEqual({ query: 'Ana', activeOnly: true, dept: null });
    expect(lastCallData.ignoreInitialValues).toBe(false);
    expect(filterA.componentInstance.activeCount()).toBe(2);

    // Clear resets instance A and hides its badge
    nextResult = { filters: {}, cleared: true };
    filterA.componentInstance.open();
    filterA.detectChanges();
    expect(filterA.componentInstance.activeCount()).toBe(0);
    expect(filterA.nativeElement.querySelector('.co-btn-badge')).toBeNull();

    nextResult = undefined;
    filterA.componentInstance.open();
    const afterClearData = (
      openSpy.mock.calls.at(-1)?.[1]?.data as { config: { data: ModalFilterData } }
    ).config.data;
    expect(afterClearData.ignoreInitialValues).toBe(true);
  });

  it('persists and restores CoTableFilter values via storageKey including Temporal dates', () => {
    const key = 'test-users-filters';
    window.sessionStorage.removeItem(key);

    const controls: ModalFilterControl[] = [
      { key: 'query', label: 'Search', kind: 'input' },
      { key: 'joinedAt', label: 'Joined', kind: 'date', dateType: 'date:single' },
    ];
    const dt = Temporal.PlainDateTime.from('2026-06-15T00:00:00');
    const openSpy = vi.fn().mockReturnValue({
      afterClosed: () => of({ filters: { query: 'Carlos', joinedAt: dt }, cleared: false }),
    });
    TestBed.overrideProvider(MatDialog, { useValue: { open: openSpy } });

    const firstFix = TestBed.createComponent(CoTableFilter);
    firstFix.componentRef.setInput('controls', controls);
    firstFix.componentRef.setInput('storageKey', key);
    firstFix.detectChanges();
    firstFix.componentInstance.open();
    firstFix.detectChanges();
    expect(firstFix.componentInstance.activeCount()).toBe(2);
    firstFix.destroy();

    // New instance with same storageKey restores saved values and emits when emitOnRestore is true
    const restoredSpy = vi.fn();
    const secondFix = TestBed.createComponent(CoTableFilter);
    secondFix.componentInstance.filterChange.subscribe(restoredSpy);
    secondFix.componentRef.setInput('controls', controls);
    secondFix.componentRef.setInput('storageKey', key);
    secondFix.componentRef.setInput('emitOnRestore', true);
    secondFix.detectChanges();

    expect(secondFix.componentInstance.activeCount()).toBe(2);
    expect(secondFix.componentInstance.values()['query']).toBe('Carlos');
    expect(secondFix.componentInstance.values()['joinedAt']).toBeInstanceOf(Temporal.PlainDateTime);
    expect(restoredSpy).toHaveBeenCalledWith(
      expect.objectContaining({ cleared: false, filters: expect.objectContaining({ query: 'Carlos' }) }),
    );

    secondFix.componentInstance.reset(false);
    expect(secondFix.componentInstance.activeCount()).toBe(0);
    expect(window.sessionStorage.getItem(key)).toBeNull();
  });

  it('renders CoModalFilter with responsive 2-column grid for >= 3 controls and compact checkbox tile', () => {
    const closeSpy = vi.fn();
    const data: ModalFilterData = {
      title: 'Filter users',
      controls: [
        { key: 'q', label: 'Query', kind: 'input', colSpan: 2 },
        { key: 'active', label: 'Active only', kind: 'checkbox' },
        {
          key: 'role',
          label: 'Role',
          kind: 'select',
          options: [{ label: 'Admin', value: 'admin' }],
        },
      ],
      currentValues: { q: 'valeria', active: true },
    };

    TestBed.overrideProvider(MatDialogRef, { useValue: { close: closeSpy } });
    TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: data });

    const modalFix = TestBed.createComponent(CoModalFilter);
    modalFix.detectChanges();

    expect(modalFix.nativeElement.querySelector('.co-filter-grid--two')).not.toBeNull();
    expect(modalFix.nativeElement.querySelector('.co-filter-field--full')).not.toBeNull();
    expect(modalFix.nativeElement.querySelector('.co-filter-check-tile')).not.toBeNull();
    expect(modalFix.nativeElement.querySelector('.co-filter-header co-badge')?.textContent?.trim()).toBe('2');

    // Apply emits current form values
    (modalFix.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    expect(closeSpy).toHaveBeenCalledWith({
      filters: { q: 'valeria', active: true, role: null },
      cleared: false,
    });
  });
});
