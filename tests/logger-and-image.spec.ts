import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryTransport } from '@co-company/logger/browser';
import { provideCoAngular } from '@co-company/angular';
import { CO_LOGGER, CoLoggerService, provideCoLogger } from '@co-company/angular/services';
import { CoImage, IMAGE_ASPECT_RATIOS, provideCoImage } from '@co-company/angular/components/image';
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
  it('loads primary image after decode(), uses NgOptimizedImage for HTTP URLs, preserves aspect ratio, and defaults to unprotected', async () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/hero.jpg');
    fixture.componentRef.setInput('alt', 'Hero banner');
    fixture.componentRef.setInput('aspectRatio', '4 / 3');
    fixture.detectChanges();

    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(frame.style.aspectRatio).toBe('4 / 3');
    expect(fixture.componentInstance.useOptimizedImage()).toBe(true);
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('draggable')).toBeNull();
    expect(frame.classList.contains('co-img-frame--no-select')).toBe(false);

    Object.defineProperty(img, 'decode', {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    });

    await fixture.componentInstance.handleLoad({ target: img } as unknown as Event);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('primary');
    expect(frame.getAttribute('data-stage')).toBe('primary');
  });

  it('automatically bypasses NgOptimizedImage for data: and blob: URLs without throwing', () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
    fixture.componentRef.setInput('alt', 'Inline SVG');
    fixture.detectChanges();

    expect(fixture.componentInstance.useOptimizedImage()).toBe(false);
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();

    fixture.componentRef.setInput('src', 'blob:http://localhost/demo-id');
    fixture.detectChanges();
    expect(fixture.componentInstance.useOptimizedImage()).toBe(false);
  });

  it('supports opt-in granular deterrence flags and the dynamic protected preset', () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/photo.jpg');
    fixture.componentRef.setInput('alt', 'Protected asset');
    fixture.componentRef.setInput('blockContextMenu', true);
    fixture.detectChanges();

    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    const ctxEvent = new MouseEvent('contextmenu', { cancelable: true });
    frame.dispatchEvent(ctxEvent);
    expect(ctxEvent.defaultPrevented).toBe(true);

    // Drag still allowed because only blockContextMenu was enabled
    const dragEvent = new Event('dragstart', { cancelable: true });
    frame.dispatchEvent(dragEvent);
    expect(dragEvent.defaultPrevented).toBe(false);
    expect(fixture.nativeElement.querySelector('.co-img-shield')).toBeNull();

    // Dynamically enable preset `protected` -> blocks all 4
    fixture.componentRef.setInput('protected', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.effectiveBlockContextMenu()).toBe(true);
    expect(fixture.componentInstance.effectiveBlockDrag()).toBe(true);
    expect(fixture.componentInstance.effectiveBlockSelection()).toBe(true);
    expect(fixture.componentInstance.effectiveBlockLongPress()).toBe(true);
    expect(frame.classList.contains('co-img-frame--no-select')).toBe(true);
    expect(frame.classList.contains('co-img-frame--no-long-press')).toBe(true);
    expect(fixture.nativeElement.querySelector('.co-img-shield')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('img')?.getAttribute('draggable')).toBe('false');

    const blockedDrag = new Event('dragstart', { cancelable: true });
    frame.dispatchEvent(blockedDrag);
    expect(blockedDrag.defaultPrevented).toBe(true);
  });

  it('renders downloadable button when loaded and enforces protected precedence with warning', async () => {
    const memoryTransport = new MemoryTransport();
    TestBed.configureTestingModule({
      imports: [CoImage],
      providers: [
        provideCoLogger({
          service: 'image-test',
          level: 'warn',
          transports: [memoryTransport],
        }),
      ],
    });

    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
    fixture.componentRef.setInput('alt', 'Downloadable asset');
    fixture.componentRef.setInput('downloadable', true);
    fixture.componentRef.setInput('downloadFilename', 'banner.svg');
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    Object.defineProperty(img, 'decode', {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    });
    await fixture.componentInstance.handleLoad({ target: img } as unknown as Event);
    fixture.detectChanges();

    const downloadSpy = vi.fn();
    fixture.componentInstance.downloadRequested.subscribe(downloadSpy);

    const btn = fixture.nativeElement.querySelector('.co-img-download-btn button') as HTMLButtonElement;
    expect(btn).not.toBeNull();
    btn.click();
    expect(downloadSpy).toHaveBeenCalledWith({
      src: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
      filename: 'banner.svg',
    });

    // Combining protected + downloadable -> protected wins, download hidden & warning logged
    fixture.componentRef.setInput('protected', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.canDownload()).toBe(false);
    expect(fixture.nativeElement.querySelector('.co-img-download-btn')).toBeNull();
    expect(memoryTransport.entries.some((e) => e.record.message.includes('protected'))).toBe(true);
  });

  it('falls back to secondary image on error or decode failure, then centered text if both fail', async () => {
    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/broken.jpg');
    fixture.componentRef.setInput('alt', 'Broken image');
    fixture.componentRef.setInput('fallbackSrc', 'https://cdn.example.com/backup.jpg');
    fixture.componentRef.setInput('fallbackText', 'No preview available');
    fixture.detectChanges();

    const failedEvents: { failedSrc: string; reason: string }[] = [];
    fixture.componentInstance.loadFailed.subscribe((ev) => failedEvents.push(ev));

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
    fixture.componentRef.setInput('alt', 'Slow asset');
    fixture.componentRef.setInput('fallbackText', 'Timed out');
    fixture.componentRef.setInput('timeoutMs', 250);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('loading');
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(fixture.componentInstance.stage()).toBe('text');
    expect(fixture.nativeElement.textContent).toContain('Timed Out');
  });

  it('renders cleanly on server platform (SSR) without touching browser APIs', () => {
    TestBed.configureTestingModule({
      imports: [CoImage],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/ssr.jpg');
    fixture.componentRef.setInput('alt', 'SSR image');
    fixture.componentRef.setInput('priority', true);
    fixture.componentRef.setInput('protected', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.co-img-frame')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('img')).not.toBeNull();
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
      fixture.componentRef.setInput('alt', 'Missing asset');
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

  it('inherits global fallbackSrc and fallbackText from provideCoAngular({ image }) when inputs are omitted', () => {
    TestBed.configureTestingModule({
      imports: [CoImage],
      providers: [
        provideCoAngular({
          image: {
            fallbackSrc: 'https://cdn.example.com/global-backup.png',
            fallbackText: 'global fallback message',
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('src', 'https://cdn.example.com/missing.png');
    fixture.componentRef.setInput('alt', 'Product cover');
    fixture.detectChanges();

    expect(fixture.componentInstance.resolvedFallbackSrc()).toBe(
      'https://cdn.example.com/global-backup.png',
    );
    fixture.componentInstance.handleError('error-event');
    fixture.detectChanges();
    expect(fixture.componentInstance.activeSrc()).toBe('https://cdn.example.com/global-backup.png');

    fixture.componentInstance.handleError('error-event');
    fixture.detectChanges();
    expect(fixture.componentInstance.stage()).toBe('text');
    expect(fixture.nativeElement.textContent).toContain('Global Fallback Message');
  });

  it('ignores provideCoImage defaults when component fallbackSrc or fallbackText are explicitly provided (including empty/null)', () => {
    TestBed.configureTestingModule({
      imports: [CoImage],
      providers: [
        provideCoImage({
          fallbackSrc: 'https://cdn.example.com/global-backup.png',
          fallbackText: 'global fallback message',
        }),
      ],
    });

    const overrideFixture = TestBed.createComponent(CoImage);
    overrideFixture.componentRef.setInput('src', 'https://cdn.example.com/missing.png');
    overrideFixture.componentRef.setInput('alt', 'Card photo');
    overrideFixture.componentRef.setInput('fallbackSrc', 'https://cdn.example.com/local-backup.png');
    overrideFixture.componentRef.setInput('fallbackText', 'local text wins');
    overrideFixture.detectChanges();

    overrideFixture.componentInstance.handleError('error-event');
    overrideFixture.detectChanges();
    expect(overrideFixture.componentInstance.activeSrc()).toBe(
      'https://cdn.example.com/local-backup.png',
    );
    overrideFixture.componentInstance.handleError('error-event');
    overrideFixture.detectChanges();
    expect(overrideFixture.nativeElement.textContent).toContain('Local Text Wins');
    expect(overrideFixture.nativeElement.textContent).not.toContain('Global Fallback Message');

    // Explicit null/empty suppresses provider defaults and falls back directly to alt
    const suppressFixture = TestBed.createComponent(CoImage);
    suppressFixture.componentRef.setInput('src', 'https://cdn.example.com/missing.png');
    suppressFixture.componentRef.setInput('alt', 'Suppressed fallback');
    suppressFixture.componentRef.setInput('fallbackSrc', null);
    suppressFixture.componentRef.setInput('fallbackText', '');
    suppressFixture.detectChanges();

    expect(suppressFixture.componentInstance.resolvedFallbackSrc()).toBe('');
    suppressFixture.componentInstance.handleError('error-event');
    suppressFixture.detectChanges();
    expect(suppressFixture.componentInstance.stage()).toBe('text');
    expect(suppressFixture.nativeElement.textContent).toContain('Suppressed Fallback');
    expect(suppressFixture.nativeElement.textContent).not.toContain('Global Fallback Message');
  });

  it('exposes static IMAGE_ASPECT_RATIOS presets, defaults to auto, and applies them to the frame', () => {
    expect(IMAGE_ASPECT_RATIOS).toEqual([
      '1 / 1',
      '4 / 3',
      '3 / 2',
      '16 / 9',
      '21 / 9',
      '3 / 4',
      '2 / 3',
      '9 / 16',
      'auto',
    ]);

    TestBed.configureTestingModule({ imports: [CoImage] });
    const fixture = TestBed.createComponent(CoImage);
    fixture.componentRef.setInput('alt', 'Ratio preset');
    fixture.detectChanges();
    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    expect(fixture.componentInstance.resolvedAspectRatio()).toBe('auto');
    expect(frame.style.aspectRatio).toBe('auto');
    expect(frame.classList.contains('co-img-frame--auto')).toBe(true);
    expect(fixture.componentInstance.useOptimizedImage()).toBe(false);

    for (const ratio of IMAGE_ASPECT_RATIOS) {
      fixture.componentRef.setInput('aspectRatio', ratio);
      fixture.detectChanges();
      expect(frame.style.aspectRatio).toBe(ratio);
      expect(frame.classList.contains('co-img-frame--auto')).toBe(ratio === 'auto');
    }
  });
});
