import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryTransport } from '@co-company/logger/browser';
import { CO_LOGGER, CoLoggerService, provideCoLogger } from '@co-company/angular/services';
import { CoImage } from '@co-company/angular/components/image';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.useRealTimers();
});

describe('@co-company/angular — Browser Logger Integration', () => {
  it('provides configurable and silenceable CO_LOGGER / CoLoggerService without direct console calls', () => {
    const memoryTransport = new MemoryTransport();

    TestBed.configureTestingModule({
      providers: [
        provideCoLogger({
          service: 'angular-spec',
          level: 'info',
          transports: [memoryTransport],
        }),
      ],
    });

    const tokenLogger = TestBed.inject(CO_LOGGER);
    const service = TestBed.inject(CoLoggerService);

    service.debug('ignored-debug');
    service.info('visible-info', { module: 'dashboard' });
    expect(memoryTransport.entries).toHaveLength(1);
    expect(memoryTransport.entries[0]?.record.message).toBe('visible-info');

    tokenLogger.setLevel('debug');
    service.debug('now-visible-debug');
    expect(memoryTransport.entries).toHaveLength(2);

    service.silence();
    service.error('silenced-error');
    expect(memoryTransport.entries).toHaveLength(2);
  });
});

describe('@co-company/angular — CoImage (co-image)', () => {
  it('loads primary image after decode(), preserves aspect ratio, and uses lazy loading', async () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/hero.jpg');
    fixture.componentRef.setInput('alt', 'Hero banner');
    fixture.componentRef.setInput('aspectRatio', '4 / 3');
    fixture.detectChanges();

    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(frame.style.aspectRatio).toBe('4 / 3');
    expect(img.getAttribute('loading')).toBe('lazy');

    Object.defineProperty(img, 'decode', {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    });

    await fixture.componentInstance.handleLoad({ target: img } as unknown as Event);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('primary');
    expect(frame.getAttribute('data-stage')).toBe('primary');
  });

  it('falls back to secondary image on error or decode failure, then centered text if both fail', async () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/broken.jpg');
    fixture.componentRef.setInput('fallbackSrc', 'https://cdn.example.com/backup.jpg');
    fixture.componentRef.setInput('fallbackText', 'No preview available');
    fixture.detectChanges();

    const failedEvents: { failedSrc: string; reason: string }[] = [];
    fixture.componentInstance.loadFailed.subscribe((ev) => failedEvents.push(ev));

    // Simulate decode failure on primary
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    Object.defineProperty(img, 'decode', {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error('Corrupt image')),
    });
    await fixture.componentInstance.handleLoad({ target: img } as unknown as Event);
    fixture.detectChanges();

    expect(failedEvents[0]).toEqual({
      failedSrc: 'https://cdn.example.com/broken.jpg',
      reason: 'decode-failed',
    });
    expect(fixture.componentInstance.activeSrc()).toBe('https://cdn.example.com/backup.jpg');

    // Now secondary also errors -> text stage
    fixture.componentInstance.handleError('error-event');
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('text');
    const textEl = fixture.nativeElement.querySelector('.co-img-fallback-text') as HTMLElement;
    expect(textEl.textContent?.trim()).toBe('No Preview Available');
    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    expect(frame.getAttribute('role')).toBe('img');
  });

  it('triggers fallback when timeoutMs expires before load completes', () => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://slow.example.com/pic.png');
    fixture.componentRef.setInput('fallbackText', 'Timed out');
    fixture.componentRef.setInput('timeoutMs', 250);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('loading');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('text');
    expect(fixture.nativeElement.textContent).toContain('Timed Out');
  });

  it('recovers automatically after SSR hydration when an image already failed before listeners attached', async () => {
    const ImgCtor = window.HTMLImageElement;
    const origDecode = ImgCtor.prototype.decode;
    const origCompleteDesc = Object.getOwnPropertyDescriptor(ImgCtor.prototype, 'complete');
    Object.defineProperty(ImgCtor.prototype, 'decode', {
      configurable: true,
      value: vi.fn().mockRejectedValue(new Error('Already failed')),
    });
    Object.defineProperty(ImgCtor.prototype, 'complete', {
      configurable: true,
      get: () => true,
    });
    try {
      TestBed.configureTestingModule({ imports: [CoImage] });
      const fixture = TestBed.createComponent(CoImage);
      fixture.componentRef.setInput('src', '/assets/missing.png');
      fixture.componentRef.setInput('fallbackText', 'Recovered fallback');
      fixture.detectChanges();
      await fixture.whenStable();

      expect(fixture.componentInstance.stage()).toBe('text');
      expect(fixture.nativeElement.textContent).toContain('Recovered Fallback');
    } finally {
      Object.defineProperty(ImgCtor.prototype, 'decode', {
        configurable: true,
        value: origDecode,
      });
      if (origCompleteDesc) {
        Object.defineProperty(ImgCtor.prototype, 'complete', origCompleteDesc);
      }
    }
  });
});
