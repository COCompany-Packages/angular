import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import {
  detectPlaybackModeAndCapabilities,
  MediaPlaybackCore,
  type AdapterHooks,
  type MediaPlaybackEvent,
  type MediaProtocolAdapter,
  type MediaSource,
} from '@co-company/angular/media';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
  vi.useRealTimers();
});

function createMockTimeRanges(start: number, end: number): TimeRanges {
  return {
    length: end > start ? 1 : 0,
    start: () => start,
    end: () => end,
  };
}

function patchMediaElement(
  el: HTMLMediaElement,
  props: {
    duration?: number;
    currentTime?: number;
    paused?: boolean;
    seekable?: TimeRanges;
    playbackRate?: number;
  },
): void {
  if (props.duration !== undefined) {
    Object.defineProperty(el, 'duration', { value: props.duration, configurable: true });
  }
  if (props.currentTime !== undefined) {
    let ct = props.currentTime;
    Object.defineProperty(el, 'currentTime', {
      get: () => ct,
      set: (v: number) => {
        ct = v;
      },
      configurable: true,
    });
  }
  if (props.paused !== undefined) {
    let isPaused = props.paused;
    Object.defineProperty(el, 'paused', {
      get: () => isPaused,
      configurable: true,
    });
    el.play = vi.fn().mockImplementation(async () => {
      isPaused = false;
      el.dispatchEvent(new Event('playing'));
    });
    el.pause = vi.fn().mockImplementation(() => {
      isPaused = true;
      el.dispatchEvent(new Event('pause'));
    });
  }
  if (props.seekable !== undefined) {
    Object.defineProperty(el, 'seekable', { value: props.seekable, configurable: true });
  }
  if (props.playbackRate !== undefined) {
    let rate = props.playbackRate;
    Object.defineProperty(el, 'playbackRate', {
      get: () => rate,
      set: (v: number) => {
        rate = v;
      },
      configurable: true,
    });
  }
}

describe('@co-company/angular/media — PlaybackMode, PlaybackState & PlaybackCapabilities', () => {
  it('detects VOD, pure LIVE, and LIVE-DVR using multi-signal source/adapter/media metadata', () => {
    const vod = detectPlaybackModeAndCapabilities({
      mediaKind: 'audio',
      requestedMode: 'auto',
      source: { src: 'https://cdn.example.com/podcast.mp3', mimeType: 'audio/mpeg' },
      adapterMeta: {},
      mediaDuration: 600,
      seekableStart: 0,
      seekableEnd: 600,
      hasSubtitles: false,
      fullscreenSupported: false,
      minDvrWindowSeconds: 15,
    });
    expect(vod.detectedMode).toBe('vod');
    expect(vod.capabilities.canPause).toBe(true);
    expect(vod.capabilities.canSeek).toBe(true);
    expect(vod.capabilities.hasTimeline).toBe(true);
    expect(vod.capabilities.hasDuration).toBe(true);
    expect(vod.capabilities.canGoLive).toBe(false);
    expect(vod.capabilities.hasDvrWindow).toBe(false);
    expect(vod.capabilities.canChangePlaybackRate).toBe(true);

    const pureLive = detectPlaybackModeAndCapabilities({
      mediaKind: 'video',
      requestedMode: 'auto',
      source: { src: 'https://live.example.com/whep', protocol: 'webrtc', isLive: true },
      adapterMeta: { isLive: true, canPause: false, dvrWindowSeconds: 0 },
      mediaDuration: Number.POSITIVE_INFINITY,
      seekableStart: 0,
      seekableEnd: 0,
      hasSubtitles: false,
      fullscreenSupported: true,
      minDvrWindowSeconds: 15,
    });
    expect(pureLive.detectedMode).toBe('live');
    expect(pureLive.capabilities.canPause).toBe(false);
    expect(pureLive.capabilities.canSeek).toBe(false);
    expect(pureLive.capabilities.hasTimeline).toBe(false);
    expect(pureLive.capabilities.hasDuration).toBe(false);
    expect(pureLive.capabilities.hasDvrWindow).toBe(false);
    expect(pureLive.capabilities.canGoLive).toBe(false);
    expect(pureLive.capabilities.canChangePlaybackRate).toBe(false);
    expect(pureLive.capabilities.hasFullscreen).toBe(true);

    const liveDvr = detectPlaybackModeAndCapabilities({
      mediaKind: 'video',
      requestedMode: 'auto',
      source: { src: 'https://live.example.com/channel/index.m3u8', protocol: 'hls', isLive: true },
      adapterMeta: {
        isLive: true,
        dvrWindowSeconds: 1800,
        qualities: [
          { id: 'auto', label: 'Auto' },
          { id: '0', label: '1080p', height: 1080 },
        ],
      },
      mediaDuration: Number.POSITIVE_INFINITY,
      seekableStart: 0,
      seekableEnd: 1800,
      hasSubtitles: true,
      fullscreenSupported: true,
      minDvrWindowSeconds: 15,
    });
    expect(liveDvr.detectedMode).toBe('live-dvr');
    expect(liveDvr.capabilities.canPause).toBe(true);
    expect(liveDvr.capabilities.canSeek).toBe(true);
    expect(liveDvr.capabilities.hasTimeline).toBe(true);
    expect(liveDvr.capabilities.hasDuration).toBe(false);
    expect(liveDvr.capabilities.hasDvrWindow).toBe(true);
    expect(liveDvr.capabilities.canGoLive).toBe(true);
    expect(liveDvr.capabilities.hasSubtitles).toBe(true);
    expect(liveDvr.capabilities.hasQualitySelection).toBe(true);
  });

  it('emits Temporal-stamped lifecycle events, handles buffering, errors, and automatic reconnection', async () => {
    vi.useFakeTimers();
    const events: MediaPlaybackEvent[] = [];
    let capturedHooks: AdapterHooks | null = null;
    let attachCount = 0;

    const fakeLiveAdapter: MediaProtocolAdapter = {
      name: 'fake-live',
      canHandle: () => true,
      attach: (_el, _source, hooks) => {
        attachCount += 1;
        capturedHooks = hooks;
        hooks.onMetadata({
          protocolLabel: 'Fake Live',
          isLive: true,
          canPause: false,
          dvrWindowSeconds: 0,
        });
      },
      detach: () => undefined,
    };

    const audioEl = document.createElement('audio');
    patchMediaElement(audioEl, {
      duration: Number.POSITIVE_INFINITY,
      currentTime: 0,
      paused: true,
      seekable: createMockTimeRanges(0, 0),
    });

    const core = new MediaPlaybackCore({
      mediaKind: 'audio',
      adapters: [fakeLiveAdapter],
      maxReconnectAttempts: 2,
      reconnectBaseDelayMs: 500,
      onEvent: (ev) => events.push(ev),
    });

    core.attachElement(audioEl);
    await core.load({ src: 'https://live.example.com/radio', isLive: true });
    expect(core.snapshot().detectedMode).toBe('live');
    expect(core.snapshot().updatedAt).toBeInstanceOf(Temporal.Instant);

    // Buffering event
    audioEl.dispatchEvent(new Event('waiting'));
    expect(core.snapshot().state).toBe('buffering');

    // Recoverable error triggers reconnecting state
    capturedHooks!.onError('Network dropped', true);
    expect(core.snapshot().state).toBe('reconnecting');
    expect(core.snapshot().reconnectAttempt).toBe(1);

    // Advance timer to trigger reconnect load
    await vi.advanceTimersByTimeAsync(500);
    expect(attachCount).toBe(2);

    // Playback resumes => emits reconnected
    audioEl.dispatchEvent(new Event('playing'));
    expect(core.snapshot().state).toBe('playing');
    expect(events.some((e) => e.type === 'reconnected')).toBe(true);
    expect(events.every((e) => e.timestamp instanceof Temporal.Instant)).toBe(true);

    core.destroy();
  });
});

describe('@co-company/angular/components/audio — Smart CoAudioPlayerComponent', () => {
  it('renders full VOD controls for audio files and hides timeline/pause for pure LIVE', async () => {
    let adapterHooks: AdapterHooks | null = null;
    const controlledAdapter: MediaProtocolAdapter = {
      name: 'controlled',
      canHandle: () => true,
      attach: (_el, source, hooks) => {
        adapterHooks = hooks;
        if (source.isLive) {
          hooks.onMetadata({
            protocolLabel: 'WebRTC Audio',
            isLive: true,
            canPause: false,
            dvrWindowSeconds: 0,
          });
        } else {
          hooks.onMetadata({ protocolLabel: 'MP3 Audio', isLive: false });
        }
      },
      detach: () => undefined,
    };

    const fix = TestBed.createComponent(CoAudioPlayerComponent);
    const audioEl = fix.nativeElement.querySelector('audio') as HTMLAudioElement;
    patchMediaElement(audioEl, {
      duration: 240,
      currentTime: 30,
      paused: false,
      seekable: createMockTimeRanges(0, 240),
      playbackRate: 1,
    });

    fix.componentRef.setInput('title', 'Company Podcast');
    fix.componentRef.setInput('adapters', [controlledAdapter]);
    fix.componentRef.setInput('source', {
      src: 'https://cdn.example.com/ep1.mp3',
      mimeType: 'audio/mpeg',
    } satisfies MediaSource);
    fix.detectChanges();
    await Promise.resolve();
    audioEl.dispatchEvent(new Event('loadedmetadata'));
    audioEl.dispatchEvent(new Event('playing'));
    fix.detectChanges();

    // VOD controls must be rendered
    expect(fix.nativeElement.querySelector('.co-audio-timeline')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Pause"]')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Playback speed"]')).not.toBeNull();
    expect(fix.nativeElement.textContent).toContain('04:00');

    // Switch dynamically to pure LIVE source without pause or DVR
    patchMediaElement(audioEl, {
      duration: Number.POSITIVE_INFINITY,
      currentTime: 0,
      paused: false,
      seekable: createMockTimeRanges(0, 0),
    });
    fix.componentRef.setInput('source', {
      src: 'https://live.example.com/audio',
      protocol: 'webrtc',
      isLive: true,
    } satisfies MediaSource);
    fix.detectChanges();
    await Promise.resolve();
    audioEl.dispatchEvent(new Event('playing'));
    fix.detectChanges();

    expect(fix.componentInstance.core.snapshot().detectedMode).toBe('live');
    expect(fix.nativeElement.querySelector('.co-audio-timeline')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Pause"]')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Playback speed"]')).toBeNull();
    expect(fix.nativeElement.textContent).toContain('LIVE');

    // Dynamically enable DVR capability mid-stream
    patchMediaElement(audioEl, {
      duration: Number.POSITIVE_INFINITY,
      currentTime: 100,
      paused: false,
      seekable: createMockTimeRanges(0, 300),
    });
    adapterHooks!.onMetadata({
      isLive: true,
      canPause: true,
      dvrWindowSeconds: 300,
      liveSyncPositionSeconds: 300,
    });
    fix.detectChanges();

    expect(fix.componentInstance.core.snapshot().detectedMode).toBe('live-dvr');
    expect(fix.nativeElement.querySelector('.co-audio-timeline')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Pause"]')).not.toBeNull();
    expect(fix.nativeElement.querySelector('.co-go-live-btn')).not.toBeNull();
  });
});

describe('@co-company/angular/components/video — Smart CoVideoPlayerComponent', () => {
  it('adapts controls dynamically across VOD, LIVE, and LIVE-DVR with subtitles and quality menus', async () => {
    let adapterHooks: AdapterHooks | null = null;
    const seekToLiveSpy = vi.fn();
    const setQualitySpy = vi.fn();

    const hlsLikeAdapter: MediaProtocolAdapter = {
      name: 'hls-mock',
      canHandle: () => true,
      attach: (_el, _source, hooks) => {
        adapterHooks = hooks;
        hooks.onMetadata({
          protocolLabel: 'HLS DVR',
          isLive: true,
          dvrWindowSeconds: 600,
          liveSyncPositionSeconds: 600,
          qualities: [
            { id: 'auto', label: 'Auto' },
            { id: '720', label: '720p', height: 720 },
          ],
        });
      },
      seekToLive: seekToLiveSpy,
      setQuality: setQualitySpy,
      detach: () => undefined,
    };

    const fix = TestBed.createComponent(CoVideoPlayerComponent);
    const videoEl = fix.nativeElement.querySelector('video') as HTMLVideoElement;
    patchMediaElement(videoEl, {
      duration: Number.POSITIVE_INFINITY,
      currentTime: 520,
      paused: false,
      seekable: createMockTimeRanges(0, 600),
    });

    fix.componentRef.setInput('title', 'Town Hall Broadcast');
    fix.componentRef.setInput('adapters', [hlsLikeAdapter]);
    fix.componentRef.setInput('source', {
      src: 'https://live.example.com/townhall.m3u8',
      protocol: 'hls',
      isLive: true,
      subtitles: [{ id: 'en', label: 'English', language: 'en', src: '/subs/en.vtt' }],
    } satisfies MediaSource);
    fix.detectChanges();
    await Promise.resolve();
    videoEl.dispatchEvent(new Event('playing'));
    fix.detectChanges();

    const snap = fix.componentInstance.core.snapshot();
    expect(snap.detectedMode).toBe('live-dvr');
    expect(snap.isAtLiveEdge).toBe(false);
    expect(snap.liveEdgeOffset?.seconds).toBeGreaterThan(0);
    expect(fix.nativeElement.querySelector('.co-video-timeline')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Video quality"]')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Enable subtitles"]')).not.toBeNull();

    // Clicking Go Live invokes adapter.seekToLive
    const goLiveBtn = fix.nativeElement.querySelector('.co-go-live-btn') as HTMLButtonElement;
    expect(goLiveBtn).not.toBeNull();
    goLiveBtn.click();
    expect(seekToLiveSpy).toHaveBeenCalledOnce();

    // Selecting quality delegates to adapter
    fix.componentInstance.core.setQuality('720');
    expect(setQualitySpy).toHaveBeenCalledWith('720');

    // Error state renders alert banner
    adapterHooks!.onError('Stream interrupted', false);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Stream interrupted');
  });

  it('supports ordered multi-source fallback, DRM no-fallback guard, slots, protection attrs, and custom i18n labels', async () => {
    const attempted: string[] = [];
    const fallbackAdapter: MediaProtocolAdapter = {
      name: 'fallback-test',
      canHandle: () => true,
      attach: async (_el, source, hooks) => {
        attempted.push(source.src);
        if (source.src.includes('fail')) {
          throw new Error('Primary protocol unreachable');
        }
        hooks.onMetadata({ protocolLabel: 'HLS Fallback', isLive: true, supportsPause: false });
      },
      detach: () => undefined,
    };

    const videoEl = document.createElement('video');
    patchMediaElement(videoEl, {
      duration: Number.POSITIVE_INFINITY,
      currentTime: 0,
      paused: false,
      seekable: createMockTimeRanges(0, 0),
    });

    const protocols: string[] = [];
    const core = new MediaPlaybackCore({
      mediaKind: 'video',
      adapters: [fallbackAdapter],
      maxReconnectAttempts: 0,
      onEvent: (ev) => {
        if (ev.type === 'protocolchange') {
          protocols.push((ev.payload as { protocolLabel: string }).protocolLabel);
        }
      },
    });
    core.attachElement(videoEl);

    await core.loadSources([
      { src: 'https://live.example.com/fail-whep', protocol: 'webrtc', isLive: true },
      { src: 'https://live.example.com/ok.m3u8', protocol: 'hls', isLive: true },
    ]);
    expect(attempted).toEqual([
      'https://live.example.com/fail-whep',
      'https://live.example.com/ok.m3u8',
    ]);
    expect(protocols).toContain('HLS Fallback');

    // When allowFallbackOnError === false (e.g. DRM), never degrade to unencrypted fallback
    attempted.length = 0;
    await core.loadSources([
      {
        src: 'https://live.example.com/fail-drm.mpd',
        protocol: 'dash',
        isLive: true,
        allowFallbackOnError: false,
      },
      { src: 'https://live.example.com/unencrypted.m3u8', protocol: 'hls', isLive: true },
    ]);
    expect(attempted).toEqual(['https://live.example.com/fail-drm.mpd']);
    expect(core.snapshot().state).toBe('error');
    core.destroy();

    // Test content projection slots, protection attributes, disabled live pause, and Spanish labels
    @Component({
      standalone: true,
      imports: [CoVideoPlayerComponent],
      template: `
        <co-video-player
          title="Canal TV"
          [source]="src"
          [disablePictureInPicture]="true"
          [blurred]="true"
          controlsList="nodownload noplaybackrate"
          [showDisabledPause]="true"
          [labels]="{ live: 'EN VIVO', pauseDisabled: 'Pausa deshabilitada en vivo' }"
        >
          <div coPlayerOverlay data-testid="custom-overlay">WM-123</div>
          <button coPlayerActions type="button" data-testid="custom-action">Tema</button>
        </co-video-player>
      `,
    })
    class HostComp {
      readonly src: MediaSource = {
        src: 'https://live.example.com/whep',
        protocol: 'webrtc',
        isLive: true,
      };
    }

    const hostFx = TestBed.createComponent(HostComp);
    hostFx.detectChanges();
    const el = hostFx.nativeElement as HTMLElement;
    const vid = el.querySelector('video') as HTMLVideoElement;
    expect(vid.classList.contains('is-blurred')).toBe(true);
    expect(vid.getAttribute('controlsList')).toBe('nodownload noplaybackrate');
    expect(el.querySelector('[data-testid="custom-overlay"]')?.textContent).toContain('WM-123');
    expect(el.querySelector('[data-testid="custom-action"]')?.textContent).toContain('Tema');

    vid.dispatchEvent(new Event('play'));
    hostFx.detectChanges();
    const pauseBtn = el.querySelector(
      'button[aria-label="Pausa deshabilitada en vivo"]',
    ) as HTMLButtonElement | null;
    expect(pauseBtn).not.toBeNull();
    expect(pauseBtn?.disabled).toBe(true);
    hostFx.destroy();
  });
});
