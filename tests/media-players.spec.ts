import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CoAudioPlayerComponent,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';
import {
  CoVideoPlayerComponent,
  CoVideoPlaylistComponent,
  type CoVideoPlaylistItem,
} from '@co-company/angular/components/video';
import {
  buildYouTubeEmbedUrl,
  createMpegTsAdapter,
  describeMediaError,
  detectMediaFormat,
  detectPlaybackModeAndCapabilities,
  MediaPlaybackCore,
  parseYouTubeUrl,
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
    expect(fix.nativeElement.querySelector('.co-audio-waveform')).not.toBeNull();
    expect(fix.nativeElement.querySelector('.co-audio-scrubber--live-wave')).not.toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Pause"]')).not.toBeNull();
    expect(fix.nativeElement.querySelector('.co-go-live-btn')).not.toBeNull();
  });

  it('docks at the bottom with Spotify-style transport controls in bar layout', async () => {
    const fix = TestBed.createComponent(CoAudioPlayerComponent);
    const audioEl = fix.nativeElement.querySelector('audio') as HTMLAudioElement;
    patchMediaElement(audioEl, {
      duration: 240,
      currentTime: 30,
      paused: true,
      seekable: createMockTimeRanges(0, 240),
    });

    fix.componentRef.setInput('title', 'He Reigns');
    fix.componentRef.setInput('subtitle', 'Kirk Franklin');
    fix.componentRef.setInput('layout', 'bar');
    fix.componentRef.setInput('source', { src: 'https://cdn.example.com/track.mp3', mode: 'vod' });
    fix.detectChanges();
    await Promise.resolve();
    audioEl.dispatchEvent(new Event('loadedmetadata'));
    fix.detectChanges();

    const section = fix.nativeElement.querySelector('.co-audio-player') as HTMLElement;
    expect(section.classList.contains('co-audio-player--bar')).toBe(true);
    expect(section.classList.contains('co-audio-player--docked')).toBe(true);

    // Shuffle and Previous/Next MUST NOT appear in single-track mode
    expect(fix.nativeElement.querySelector('button[aria-label="Shuffle"]')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Previous track"]')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Next track"]')).toBeNull();
    const repeatBtn = fix.nativeElement.querySelector(
      'button[aria-label="Repeat"]',
    ) as HTMLButtonElement | null;
    expect(repeatBtn).not.toBeNull();

    // Cycling repeat off -> all -> one enables native audio.loop
    repeatBtn!.click();
    fix.detectChanges();
    expect(audioEl.loop).toBe(false);
    repeatBtn!.click();
    fix.detectChanges();
    expect(audioEl.loop).toBe(true);

    // Explicit docked=false allows inline bar usage
    fix.componentRef.setInput('docked', false);
    fix.detectChanges();
    expect(section.classList.contains('co-audio-player--docked')).toBe(false);

    // Built-in pin button toggles docked state back to fixed bottom
    const pinBtn = fix.nativeElement.querySelector(
      'button[aria-label="Pin bar to bottom"]',
    ) as HTMLButtonElement | null;
    expect(pinBtn).not.toBeNull();
    pinBtn!.click();
    fix.detectChanges();
    expect(section.classList.contains('co-audio-player--docked')).toBe(true);

    // Built-in layout toggle switches dynamically between bar and card
    const collapseBtn = fix.nativeElement.querySelector(
      'button[aria-label="Switch to card view"]',
    ) as HTMLButtonElement | null;
    expect(collapseBtn).not.toBeNull();
    collapseBtn!.click();
    fix.detectChanges();
    expect(section.classList.contains('co-audio-player--bar')).toBe(false);

    const expandBtn = fix.nativeElement.querySelector(
      'button[aria-label="Switch to bar view"]',
    ) as HTMLButtonElement | null;
    expect(expandBtn).not.toBeNull();
    expandBtn!.click();
    fix.detectChanges();
    expect(section.classList.contains('co-audio-player--bar')).toBe(true);

    // Disabling allowLayoutToggle hides the expand/collapse button
    fix.componentRef.setInput('allowLayoutToggle', false);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('button[aria-label="Switch to card view"]')).toBeNull();
    fix.destroy();
  });

  it('supports audio playlist extension: shows shuffle only in playlist mode, dims played tracks, and allows reordering played tracks', async () => {
    const noopAdapter: MediaProtocolAdapter = {
      name: 'noop',
      canHandle: () => true,
      attach: async (_el, _src, hooks) => {
        hooks.onMetadata({ protocolLabel: 'MP3', isLive: false });
      },
      detach: () => undefined,
    };

    const tracks: CoAudioPlaylistItem[] = [
      { id: 't1', title: 'Track One', source: { src: 'https://cdn.example.com/1.mp3', mode: 'vod' } },
      { id: 't2', title: 'Track Two', source: { src: 'https://cdn.example.com/2.mp3', mode: 'vod' } },
      { id: 't3', title: 'Track Three', source: { src: 'https://cdn.example.com/3.mp3', mode: 'vod' } },
    ];

    const fix = TestBed.createComponent(CoAudioPlayerComponent);
    const audioEl = fix.nativeElement.querySelector('audio') as HTMLAudioElement;
    patchMediaElement(audioEl, {
      duration: 180,
      currentTime: 10,
      paused: false,
      seekable: createMockTimeRanges(0, 180),
    });

    fix.componentRef.setInput('adapters', [noopAdapter]);
    fix.componentRef.setInput('playlist', tracks);
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    // Shuffle and Previous/Next MUST appear in playlist mode; Previous disabled on first item
    expect(fix.nativeElement.querySelector('button[aria-label="Shuffle"]')).not.toBeNull();
    const prevBtn = fix.nativeElement.querySelector(
      'button[aria-label="Previous track"]',
    ) as HTMLButtonElement | null;
    const nextBtn = fix.nativeElement.querySelector(
      'button[aria-label="Next track"]',
    ) as HTMLButtonElement | null;
    expect(prevBtn?.disabled).toBe(true);
    expect(nextBtn?.disabled).toBe(false);
    expect(fix.componentInstance.activeTrackId()).toBe('t1');

    // Track 1 ends -> marked played (dimmed opacity class) & advances to Track 2 (middle: both enabled)
    audioEl.dispatchEvent(new Event('ended'));
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    expect(fix.componentInstance.activeTrackId()).toBe('t2');
    expect(prevBtn?.disabled).toBe(false);
    expect(nextBtn?.disabled).toBe(false);

    // Selecting last track disables Next and enables Previous
    fix.componentInstance.selectTrack('t3', false);
    fix.detectChanges();
    expect(prevBtn?.disabled).toBe(false);
    expect(nextBtn?.disabled).toBe(true);

    // Move back to Track 2 for reorder verification
    fix.componentInstance.selectTrack('t2', false);
    fix.detectChanges();
    const itemsAfterEnd = Array.from(
      fix.nativeElement.querySelectorAll('.co-queue-item'),
    ) as HTMLElement[];
    expect(itemsAfterEnd[0]?.classList.contains('co-queue-item--played')).toBe(true);
    expect(itemsAfterEnd[0]?.getAttribute('draggable')).toBe('true');

    // Played track (index 0) can STILL be reordered to index 2
    fix.componentInstance.moveTrack(0, 2);
    fix.detectChanges();
    expect(fix.componentInstance.playlist().map((t) => t.id)).toEqual(['t2', 't3', 't1']);

    // Adding a new song appends cleanly
    fix.componentInstance.addTrack({
      id: 't4',
      title: 'Track Four',
      source: { src: 'https://cdn.example.com/4.mp3', mode: 'vod' },
    });
    fix.detectChanges();
    expect(fix.componentInstance.playlist().map((t) => t.id)).toEqual(['t2', 't3', 't1', 't4']);

    // Configuring allowPlaylistSkip=false locks unplayed future tracks and disables Next until finished
    fix.componentInstance.clearPlayedHistory();
    fix.componentRef.setInput('allowPlaylistSkip', false);
    fix.componentRef.setInput('allowPlaylistAdd', false);
    fix.componentRef.setInput('allowPlaylistReorder', false);
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('.co-queue-add')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Shuffle"]')).toBeNull();
    expect(nextBtn?.disabled).toBe(true); // t2 has not finished yet
    // Attempting to skip directly to unplayed t3 is blocked
    fix.componentInstance.selectTrack('t3', false);
    expect(fix.componentInstance.activeTrackId()).toBe('t2');
    // Reordering is blocked when allowPlaylistReorder=false
    fix.componentInstance.moveTrack(0, 1);
    expect(fix.componentInstance.playlist().map((t) => t.id)).toEqual(['t2', 't3', 't1', 't4']);

    // Finishing t2 unlocks & advances to t3 automatically
    audioEl.dispatchEvent(new Event('ended'));
    fix.detectChanges();
    expect(fix.componentInstance.activeTrackId()).toBe('t3');
    fix.destroy();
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

  it('detects MKV, MP4, WebM, MOV, MPEG-TS, FLV, AVI, WMV formats and supports fallbackSrc recovery', async () => {
    expect(detectMediaFormat({ src: '/movies/avatar.mkv' }).family).toBe('mkv');
    expect(detectMediaFormat({ src: '/movies/clip.mov' }).family).toBe('mov');
    expect(detectMediaFormat({ src: '/live/stream.ts' }).family).toBe('mpeg-ts');
    expect(detectMediaFormat({ src: '/live/stream.flv' }).family).toBe('flv');
    expect(detectMediaFormat({ src: '/archive/old.avi' }).family).toBe('avi');
    expect(detectMediaFormat({ src: '/archive/old.wmv' }).family).toBe('wmv');
    expect(detectMediaFormat({ src: '/audio/song.flac' }).family).toBe('flac');

    const errMsg = describeMediaError(
      { code: 4, message: '' } as MediaError,
      { src: '/movies/avatar.mkv' },
    );
    expect(errMsg).toContain('MKV');

    const mpegTs = createMpegTsAdapter();
    expect(mpegTs.canHandle({ src: 'https://cdn.example.com/live.ts' }, document.createElement('video'))).toBe(true);
    expect(mpegTs.canHandle({ src: 'https://cdn.example.com/live.flv' }, document.createElement('video'))).toBe(true);
    expect(mpegTs.canHandle({ src: 'https://cdn.example.com/video.mp4' }, document.createElement('video'))).toBe(false);

    // Verify automatic fallbackSrc recovery on native media element decode error
    const attachedUrls: string[] = [];
    const mockAdapter: MediaProtocolAdapter = {
      name: 'mock-native',
      canHandle: () => true,
      attach: async (_el, source) => {
        attachedUrls.push(source.src);
      },
      detach: () => undefined,
    };

    const videoEl = document.createElement('video');
    const core = new MediaPlaybackCore({ mediaKind: 'video', adapters: [mockAdapter] });
    core.attachElement(videoEl);
    await core.load({
      src: '/dev/media/video',
      fallbackSrc: '/dev/media/video?remux=1',
      mode: 'vod',
    });
    expect(attachedUrls).toEqual(['/dev/media/video']);

    videoEl.dispatchEvent(new Event('error'));
    await Promise.resolve();
    await Promise.resolve();
    expect(attachedUrls).toEqual(['/dev/media/video', '/dev/media/video?remux=1']);
    core.destroy();
  });

  it('parses all YouTube URL formats and renders an official YouTube iframe inside CoVideoPlayerComponent', () => {
    const watch = parseYouTubeUrl(
      'https://www.youtube.com/watch?v=C2aq-ADZILk&list=RDC2aq-ADZILk&t=1m30s',
    );
    expect(watch).toEqual({
      videoId: 'C2aq-ADZILk',
      listId: 'RDC2aq-ADZILk',
      startSeconds: 90,
      isLiveUrl: false,
    });
    expect(parseYouTubeUrl('https://youtu.be/C2aq-ADZILk')?.videoId).toBe('C2aq-ADZILk');
    expect(parseYouTubeUrl('https://www.youtube.com/shorts/C2aq-ADZILk')?.videoId).toBe(
      'C2aq-ADZILk',
    );
    expect(parseYouTubeUrl('https://www.youtube.com/live/C2aq-ADZILk')?.isLiveUrl).toBe(true);
    expect(detectMediaFormat({ src: 'https://youtu.be/C2aq-ADZILk' }).family).toBe('youtube');
    expect(buildYouTubeEmbedUrl(watch!)).toContain(
      'https://www.youtube-nocookie.com/embed/C2aq-ADZILk',
    );

    const fix = TestBed.createComponent(CoVideoPlayerComponent);
    fix.componentRef.setInput('title', 'YouTube Demo');
    fix.componentRef.setInput('source', {
      src: 'https://www.youtube.com/watch?v=C2aq-ADZILk&list=RDC2aq-ADZILk',
    });
    fix.detectChanges();

    const iframe = fix.nativeElement.querySelector(
      'iframe.co-video-youtube-frame',
    ) as HTMLIFrameElement | null;
    expect(iframe).not.toBeNull();
    expect(iframe?.src).toContain('youtube-nocookie.com/embed/C2aq-ADZILk');
    expect((fix.nativeElement.querySelector('video') as HTMLVideoElement).hidden).toBe(true);
    expect(fix.nativeElement.querySelector('.co-video-controls-bar')).toBeNull();
    fix.destroy();
  });

  it('omits stop/rewind/forward buttons, seeks via keyboard arrow keys, and hides persistent center play button on pause', async () => {
    const fix = TestBed.createComponent(CoVideoPlayerComponent);
    const videoEl = fix.nativeElement.querySelector('video') as HTMLVideoElement;
    patchMediaElement(videoEl, {
      duration: 120,
      currentTime: 30,
      paused: false,
      seekable: createMockTimeRanges(0, 120),
    });

    fix.componentRef.setInput('source', { src: 'https://cdn.example.com/movie.mp4', mode: 'vod' });
    fix.detectChanges();
    await Promise.resolve();

    expect(fix.nativeElement.querySelector('button[aria-label="Stop"]')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Rewind 10 seconds"]')).toBeNull();
    expect(fix.nativeElement.querySelector('button[aria-label="Forward 10 seconds"]')).toBeNull();

    const seekSpy = vi.spyOn(fix.componentInstance.core, 'seekBy');
    const stage = fix.nativeElement.querySelector('.co-video-player') as HTMLElement;
    stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    stage.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(seekSpy).toHaveBeenNthCalledWith(1, 5);
    expect(seekSpy).toHaveBeenNthCalledWith(2, -5);

    videoEl.dispatchEvent(new Event('pause'));
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-video-center-play')).toBeNull();
    fix.destroy();
  });

  it('disables the subtitles button when no subtitles exist or when all tracks fail to load', async () => {
    const fix = TestBed.createComponent(CoVideoPlayerComponent);
    const videoEl = fix.nativeElement.querySelector('video') as HTMLVideoElement;
    patchMediaElement(videoEl, {
      duration: 180,
      currentTime: 0,
      paused: true,
      seekable: createMockTimeRanges(0, 180),
    });

    // 1. Source without subtitles -> button rendered and disabled
    fix.componentRef.setInput('source', { src: 'https://cdn.example.com/no-subs.mp4', mode: 'vod' });
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    const disabledBtn = fix.nativeElement.querySelector(
      'button[aria-label="Subtitles unavailable"]',
    ) as HTMLButtonElement | null;
    expect(disabledBtn).not.toBeNull();
    expect(disabledBtn?.disabled).toBe(true);

    // 2. Source with subtitle track -> button enabled
    fix.componentRef.setInput('source', {
      src: 'https://cdn.example.com/with-subs.mp4',
      mode: 'vod',
      subtitles: [{ id: 'es', label: 'Español', language: 'es', src: '/subs/es.vtt' }],
    });
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    const enabledBtn = fix.nativeElement.querySelector(
      'button[aria-label="Enable subtitles"]',
    ) as HTMLButtonElement | null;
    expect(enabledBtn).not.toBeNull();
    expect(enabledBtn?.disabled).toBe(false);

    // 3. If the <track> fails to load (e.g. 404), button automatically disables
    const trackEl = fix.nativeElement.querySelector('track') as HTMLTrackElement | null;
    expect(trackEl).not.toBeNull();
    trackEl!.dispatchEvent(new Event('error'));
    fix.detectChanges();

    const disabledAfterError = fix.nativeElement.querySelector(
      'button[aria-label="Subtitles unavailable"]',
    ) as HTMLButtonElement | null;
    expect(disabledAfterError).not.toBeNull();
    expect(disabledAfterError?.disabled).toBe(true);
    fix.destroy();
  });
});

describe('@co-company/angular/components/video — Smart CoVideoPlaylistComponent', () => {
  it('plays mixed VOD, LIVE, and YouTube items, skips offline LIVE streams, and only repeats LIVE items when online', async () => {
    let liveHooks: AdapterHooks | null = null;
    const mixedAdapter: MediaProtocolAdapter = {
      name: 'mixed-test',
      canHandle: () => true,
      attach: async (_el, src, hooks) => {
        if (src.isLive) {
          liveHooks = hooks;
          hooks.onMetadata({ protocolLabel: 'Live Stream', isLive: true, dvrWindowSeconds: 0 });
        } else {
          hooks.onMetadata({ protocolLabel: 'VOD', isLive: false });
        }
      },
      detach: () => undefined,
    };

    let liveIsOnline = false;
    const connectivitySpy = vi.fn(async () => liveIsOnline);

    const items: CoVideoPlaylistItem[] = [
      {
        id: 'live-1',
        title: 'Main Live Feed',
        source: { src: 'https://live.example.com/channel.m3u8', mode: 'live', isLive: true },
      },
      {
        id: 'vod-1',
        title: 'Product Keynote',
        source: { src: 'https://cdn.example.com/keynote.mp4', mode: 'vod' },
      },
      {
        id: 'yt-1',
        title: 'YouTube Feature',
        source: { src: 'https://www.youtube.com/watch?v=C2aq-ADZILk' },
      },
    ];

    const fix = TestBed.createComponent(CoVideoPlaylistComponent);
    fix.componentRef.setInput('adapters', [mixedAdapter]);
    fix.componentRef.setInput('liveOptions', { maxReconnectAttempts: 0 });
    fix.componentRef.setInput('liveConnectivityCheck', connectivitySpy);
    fix.componentRef.setInput('repeatMode', 'all');
    fix.componentRef.setInput('items', items);
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    expect(fix.componentInstance.activeItemId()).toBe('live-1');
    const vplPrev = fix.nativeElement.querySelector(
      '.co-vpl-sidebar button[aria-label="Previous video"]',
    ) as HTMLButtonElement | null;
    const vplNext = fix.nativeElement.querySelector(
      '.co-vpl-sidebar button[aria-label="Next video"]',
    ) as HTMLButtonElement | null;
    const playerPrev = fix.nativeElement.querySelector(
      'co-video-player button[aria-label="Previous video"]',
    ) as HTMLButtonElement | null;
    const playerNext = fix.nativeElement.querySelector(
      'co-video-player button[aria-label="Next video"]',
    ) as HTMLButtonElement | null;
    expect(vplPrev?.disabled).toBe(true);
    expect(vplNext?.disabled).toBe(false);
    expect(playerPrev?.disabled).toBe(true);
    expect(playerNext?.disabled).toBe(false);

    // 1. LIVE loses connection -> automatically advances to VOD item ('vod-1')
    liveHooks!.onError('Stream disconnected', true);
    await Promise.resolve();
    await Promise.resolve();
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('vod-1');
    expect(vplPrev?.disabled).toBe(false);
    expect(vplNext?.disabled).toBe(false);
    expect(
      (
        fix.nativeElement.querySelector(
          'co-video-player button[aria-label="Previous video"]',
        ) as HTMLButtonElement | null
      )?.disabled,
    ).toBe(false);
    expect(
      (
        fix.nativeElement.querySelector(
          'co-video-player button[aria-label="Next video"]',
        ) as HTMLButtonElement | null
      )?.disabled,
    ).toBe(false);

    // 2. Advance from VOD to YouTube item ('yt-1' — last item -> Next button disabled)
    await fix.componentInstance.next(false);
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('yt-1');
    expect(vplPrev?.disabled).toBe(false);
    expect(vplNext?.disabled).toBe(true);
    expect(fix.nativeElement.querySelector('iframe.co-video-youtube-frame')).not.toBeNull();

    // 3. Repeat wraps around: live-1 is OFFLINE -> must be skipped and play vod-1 directly!
    liveIsOnline = false;
    await fix.componentInstance.next(false);
    fix.detectChanges();
    expect(connectivitySpy).toHaveBeenCalled();
    expect(fix.componentInstance.activeItemId()).toBe('vod-1');

    // 4. Advance to yt-1 again, then bring live-1 BACK ONLINE -> repeat now includes live-1!
    await fix.componentInstance.next(false);
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('yt-1');

    liveIsOnline = true;
    await fix.componentInstance.next(false);
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('live-1');

    // 5. Reordering works even after items were played
    fix.componentInstance.moveItem(2, 0);
    fix.detectChanges();
    expect(fix.componentInstance.items().map((i) => i.id)).toEqual(['yt-1', 'live-1', 'vod-1']);

    // 6. allowAdd defaults to false; readOnly & allowSkip=false lock edits and skipping ahead
    expect(fix.nativeElement.querySelector('.co-vpl-add')).toBeNull();
    fix.componentRef.setInput('allowAdd', true);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-vpl-add')).not.toBeNull();

    fix.componentRef.setInput('readOnly', true);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-vpl-add')).toBeNull();
    fix.componentInstance.moveItem(0, 1);
    expect(fix.componentInstance.items().map((i) => i.id)).toEqual(['yt-1', 'live-1', 'vod-1']);

    // 7. Queue toggle & overlay mode inside video player
    fix.componentInstance.selectItem('live-1', false);
    fix.detectChanges();
    expect(fix.nativeElement.querySelector('.co-vpl-sidebar')).not.toBeNull();
    const queueBtn = fix.nativeElement.querySelector(
      'co-video-player button[aria-label="Playlist"]',
    ) as HTMLButtonElement | null;
    expect(queueBtn).not.toBeNull();
    queueBtn?.click();
    fix.detectChanges();
    expect(fix.componentInstance.queueOpen()).toBe(false);
    expect(fix.nativeElement.querySelector('.co-vpl-sidebar')).toBeNull();

    fix.componentRef.setInput('queueLayout', 'overlay');
    queueBtn?.click();
    fix.detectChanges();
    expect(fix.componentInstance.queueOpen()).toBe(true);
    expect(fix.nativeElement.querySelector('.co-vpl-sidebar')).toBeNull();
    expect(fix.nativeElement.querySelector('co-video-player .co-vpl-overlay')).not.toBeNull();
    fix.destroy();
  });

  it('locks unplayed videos and disables Next/Shuffle when allowSkip=false until active video finishes', async () => {
    const items: CoVideoPlaylistItem[] = [
      { id: 'v1', title: 'Lesson 1', source: { src: 'https://cdn.example.com/1.mp4', mode: 'vod' } },
      { id: 'v2', title: 'Lesson 2', source: { src: 'https://cdn.example.com/2.mp4', mode: 'vod' } },
      { id: 'v3', title: 'Lesson 3', source: { src: 'https://cdn.example.com/3.mp4', mode: 'vod' } },
    ];

    const fix = TestBed.createComponent(CoVideoPlaylistComponent);
    fix.componentRef.setInput('allowSkip', false);
    fix.componentRef.setInput('items', items);
    fix.detectChanges();
    await Promise.resolve();
    fix.detectChanges();

    expect(fix.nativeElement.querySelector('button[aria-label="Shuffle"]')).toBeNull();
    const nextBtn = fix.nativeElement.querySelector(
      'button[aria-label="Next video"]',
    ) as HTMLButtonElement | null;
    expect(nextBtn?.disabled).toBe(true);

    // Skipping directly to Lesson 2 is blocked before Lesson 1 finishes
    fix.componentInstance.selectItem('v2', false);
    expect(fix.componentInstance.activeItemId()).toBe('v1');

    // Lesson 1 ends -> unlocks and advances to Lesson 2
    const videoEl = fix.nativeElement.querySelector('video') as HTMLVideoElement;
    videoEl.dispatchEvent(new Event('ended'));
    await Promise.resolve();
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('v2');
    // Going back to watched Lesson 1 is allowed, and from Lesson 1 Next is enabled to return to Lesson 2
    fix.componentInstance.selectItem('v1', false);
    fix.detectChanges();
    expect(fix.componentInstance.activeItemId()).toBe('v1');
    expect(nextBtn?.disabled).toBe(false);
    fix.destroy();
  });

  it('supports livePosition (top-right, top-left, bottom-controls), showTitle toggle, and custom liveColor on video and audio players', async () => {
    const vFix = TestBed.createComponent(CoVideoPlayerComponent);
    const vEl = vFix.nativeElement.querySelector('video') as HTMLVideoElement;
    patchMediaElement(vEl, { duration: Number.POSITIVE_INFINITY, paused: false });
    vFix.componentRef.setInput('title', 'Live Broadcast');
    vFix.componentRef.setInput('mode', 'live');
    vFix.componentRef.setInput('source', {
      src: 'https://cdn.example.com/live.mp4',
      mode: 'live',
      isLive: true,
    });
    vFix.componentRef.setInput('liveColor', '#22c55e');
    vFix.detectChanges();
    await Promise.resolve();
    vEl.dispatchEvent(new Event('loadedmetadata'));
    vEl.dispatchEvent(new Event('canplay'));
    vFix.detectChanges();

    const vStage = vFix.nativeElement.querySelector('.co-video-player') as HTMLElement;
    expect(vStage.style.getPropertyValue('--co-player-live-color')).toBe('#22c55e');
    expect(vFix.nativeElement.querySelector('.co-video-title')?.textContent).toContain('Live Broadcast');
    expect(
      vFix.nativeElement.querySelector('[data-live-pos="top-right"] [data-testid="player-live-badge"]'),
    ).not.toBeNull();

    // Move LIVE badge to top-left
    vFix.componentRef.setInput('livePosition', 'top-left');
    vFix.detectChanges();
    expect(
      vFix.nativeElement.querySelector('[data-live-pos="top-left"] [data-testid="player-live-badge"]'),
    ).not.toBeNull();

    // Hide title & move LIVE badge to bottom controls -> top overlay disappears completely
    vFix.componentRef.setInput('showTitle', false);
    vFix.componentRef.setInput('livePosition', 'bottom-controls');
    vFix.detectChanges();
    expect(vFix.nativeElement.querySelector('.co-video-title')).toBeNull();
    expect(vFix.nativeElement.querySelector('.co-video-overlay-top')).toBeNull();
    expect(
      vFix.nativeElement.querySelector(
        '.co-video-controls-bar [data-live-pos="bottom-controls"] [data-testid="player-live-badge"]',
      ),
    ).not.toBeNull();
    vFix.destroy();

    // Audio player custom liveColor
    const aFix = TestBed.createComponent(CoAudioPlayerComponent);
    aFix.componentRef.setInput('mode', 'live');
    aFix.componentRef.setInput('liveColor', '#f59e0b');
    aFix.componentRef.setInput('source', {
      src: 'https://cdn.example.com/radio.mp3',
      mode: 'live',
      isLive: true,
    });
    aFix.detectChanges();
    const aRoot = aFix.nativeElement.querySelector('.co-audio-player') as HTMLElement;
    expect(aRoot.style.getPropertyValue('--co-player-live-color')).toBe('#f59e0b');
    aFix.destroy();
  });

  it('preserves NativeHtml5Adapter fallback when only an HLS-only adapter is registered', async () => {
    const hlsOnlyAdapter: MediaProtocolAdapter = {
      name: 'hls-js-custom',
      canHandle: (source) => source.src.endsWith('.m3u8'),
      attach: async () => undefined,
      detach: () => undefined,
    };

    const audioEl = document.createElement('audio');
    const audioCore = new MediaPlaybackCore({ mediaKind: 'audio', adapters: [hlsOnlyAdapter] });
    audioCore.attachElement(audioEl);
    await audioCore.load({ src: '/api/v1/media/track-1/public', mimeType: 'audio/mpeg' });
    expect(audioCore.snapshot().state).not.toBe('error');
    expect(audioEl.getAttribute('src')).toBe('/api/v1/media/track-1/public');
    audioCore.destroy();

    const videoEl = document.createElement('video');
    const videoCore = new MediaPlaybackCore({ mediaKind: 'video' });
    videoCore.setAdapters([hlsOnlyAdapter]);
    videoCore.attachElement(videoEl);
    await videoCore.load({ src: '/api/v1/media/video-1/public', mimeType: 'video/mp4' });
    expect(videoCore.snapshot().state).not.toBe('error');
    expect(videoEl.getAttribute('src')).toBe('/api/v1/media/video-1/public');
    videoCore.destroy();
  });
});
