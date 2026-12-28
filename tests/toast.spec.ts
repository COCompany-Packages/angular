import { TestBed } from '@angular/core/testing';
import { MAT_SNACK_BAR_DATA, MatSnackBarRef } from '@angular/material/snack-bar';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CO_TOAST_CONFIG,
  CoDetailedToast,
  CoSimpleToast,
  CoToastService,
  provideCoToast,
} from '@co-company/angular/components/toast';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('@co-company/angular/components/toast', () => {
  it('renders all toast appearances (accent-left, soft, minimal, solid)', () => {
    for (const appearance of ['accent-left', 'soft', 'minimal', 'solid'] as const) {
      TestBed.configureTestingModule({
        imports: [CoSimpleToast],
        providers: [
          { provide: MAT_SNACK_BAR_DATA, useValue: { message: 'Saved', variant: 'success', appearance } },
          { provide: MatSnackBarRef, useValue: { dismiss: vi.fn() } },
        ],
      });
      const fixture = TestBed.createComponent(CoSimpleToast);
      fixture.detectChanges();
      const el = fixture.nativeElement.querySelector('.co-toast') as HTMLElement;
      expect(el.classList.contains(`co-toast-appearance--${appearance}`)).toBe(true);
      expect(el.classList.contains('co-toast-variant--success')).toBe(true);
      TestBed.resetTestingModule();
    }
  });

  it('supports provideCoToast global config and detailed toast appearance', () => {
    TestBed.configureTestingModule({
      imports: [CoDetailedToast],
      providers: [
        provideCoToast({
          appearance: 'minimal',
          durationMs: 3200,
          sourcePrefix: 'Origen:',
          closeAriaLabel: 'Cerrar',
        }),
        {
          provide: MAT_SNACK_BAR_DATA,
          useValue: {
            title: 'Sync complete',
            message: 'All records updated',
            source: 'API',
            variant: 'info',
            appearance: 'solid',
            expandable: true,
            sourcePrefix: 'Origen:',
          },
        },
        { provide: MatSnackBarRef, useValue: { dismiss: vi.fn() } },
      ],
    });

    expect(TestBed.inject(CO_TOAST_CONFIG).appearance).toBe('minimal');
    expect(TestBed.inject(CoToastService)).toBeTruthy();

    const fixture = TestBed.createComponent(CoDetailedToast);
    fixture.detectChanges();
    const el = fixture.nativeElement.querySelector('.co-detailed-toast') as HTMLElement;
    expect(el.classList.contains('co-toast-appearance--solid')).toBe(true);
    expect(el.textContent).toContain('Origen: API');
  });
});
