import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoTable } from '@co-company/angular/components/table';
import { CoBadge, CoBrandBadge, CoCard, CoThemeToggle } from '@co-company/angular/components/ui';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import { CoDatePicker, CoInput } from '@co-company/angular/forms';
import type { MediaSource, PlaybackModeConfig } from '@co-company/angular/media';

interface DemoSourcePreset {
  readonly id: string;
  readonly label: string;
  readonly mode: PlaybackModeConfig;
  readonly source: MediaSource;
}

const AUDIO_PRESETS: readonly DemoSourcePreset[] = [
  {
    id: 'vod-mp3',
    label: 'VOD Audio (MP3)',
    mode: 'auto',
    source: {
      src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      mimeType: 'audio/mpeg',
      title: 'Recorded Audio Track (VOD)',
    },
  },
  {
    id: 'live-audio',
    label: 'LIVE Audio (No DVR)',
    mode: 'live',
    source: {
      src: 'https://live.example.com/audio/stream',
      protocol: 'webrtc',
      isLive: true,
      title: 'Live Broadcast Audio',
    },
  },
  {
    id: 'dvr-audio',
    label: 'LIVE DVR Audio (HLS)',
    mode: 'live-dvr',
    source: {
      src: 'https://live.example.com/audio/dvr/index.m3u8',
      protocol: 'hls',
      isLive: true,
      dvrWindowSeconds: 1800,
      title: 'Live Radio with 30m DVR Window',
    },
  },
];

const VIDEO_PRESETS: readonly DemoSourcePreset[] = [
  {
    id: 'vod-mp4',
    label: 'VOD Video (MP4)',
    mode: 'auto',
    source: {
      src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      mimeType: 'video/mp4',
      title: 'Sample Recorded Video (VOD)',
    },
  },
  {
    id: 'live-video',
    label: 'LIVE Video (No DVR)',
    mode: 'live',
    source: {
      src: 'https://live.example.com/video/whep',
      protocol: 'webrtc',
      isLive: true,
      title: 'Low-Latency Live Camera',
    },
  },
  {
    id: 'dvr-video',
    label: 'LIVE DVR Video (HLS)',
    mode: 'live-dvr',
    source: {
      src: 'https://live.example.com/video/dvr/master.m3u8',
      protocol: 'hls',
      isLive: true,
      dvrWindowSeconds: 3600,
      title: 'Conference Stream with 1h DVR',
    },
  },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    JsonPipe,
    MatButtonModule,
    CoAudioPlayerComponent,
    CoVideoPlayerComponent,
    CoBadge,
    CoCard,
    CoBrandBadge,
    CoThemeToggle,
    CoDatePicker,
    CoInput,
    CoTable,
  ],
  template: `
    <main class="showcase-shell">
      <header class="showcase-header">
        <div class="showcase-brand">
          <co-brand-badge brandName="Acme Media" variant="horizontal" />
          <co-badge text="HMR Showcase" variant="info" />
        </div>
        <div class="showcase-theme-controls">
          <label class="token-picker">
            Accent Token:
            <input type="color" [value]="accentColor()" (input)="updateAccent($event)" />
          </label>
          <label class="token-picker">
            Radius (px):
            <input type="range" min="0" max="20" [value]="radiusPx()" (input)="updateRadius($event)" />
          </label>
          <co-theme-toggle />
        </div>
      </header>

      <section class="showcase-grid">
        <co-card>
          <h2>Smart Audio Player (VOD / LIVE / LIVE-DVR)</h2>
          <div class="preset-bar">
            @for (preset of audioPresets; track preset.id) {
              <button mat-stroked-button type="button" (click)="selectedAudio.set(preset)">
                {{ preset.label }}
              </button>
            }
          </div>
          <co-audio-player
            #audioPlayer
            [source]="selectedAudio().source"
            [mode]="selectedAudio().mode"
            [title]="selectedAudio().source.title || ''"
          />
          <pre class="inspector">{{ audioPlayer.core.snapshot() | json }}</pre>
        </co-card>

        <co-card>
          <h2>Smart Video Player (VOD / LIVE / LIVE-DVR)</h2>
          <div class="preset-bar">
            @for (preset of videoPresets; track preset.id) {
              <button mat-stroked-button type="button" (click)="selectedVideo.set(preset)">
                {{ preset.label }}
              </button>
            }
          </div>
          <co-video-player
            #videoPlayer
            [source]="selectedVideo().source"
            [mode]="selectedVideo().mode"
            [title]="selectedVideo().source.title || ''"
          />
          <pre class="inspector">{{ videoPlayer.core.snapshot() | json }}</pre>
        </co-card>

        <co-card>
          <h2>Temporal Forms (Zero Date)</h2>
          <co-input name="Channel Name" [control]="nameControl" />
          <co-date-picker name="Broadcast Date" type="date:single" [control]="dateControl" />
          <co-date-picker name="Broadcast Time" type="time" [control]="timeControl" />
        </co-card>

        <co-card>
          <h2>Data Table</h2>
          <co-table [config]="tableConfig" />
        </co-card>
      </section>
    </main>
  `,
  styles: [
    `
      .showcase-shell {
        max-width: 1280px;
        margin: 0 auto;
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }
      .showcase-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
      }
      .showcase-brand,
      .showcase-theme-controls,
      .preset-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.75rem;
      }
      .preset-bar {
        margin-bottom: 1rem;
      }
      .token-picker {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.85rem;
      }
      .showcase-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
        gap: 1.25rem;
      }
      .inspector {
        margin-top: 0.75rem;
        padding: 0.75rem;
        max-height: 220px;
        overflow: auto;
        font-size: 0.72rem;
        background: var(--co-surface-canvas, #f4f6f8);
        border-radius: var(--co-radius-sm, 4px);
      }
    `,
  ],
})
export class AppComponent {
  readonly audioPresets = AUDIO_PRESETS;
  readonly videoPresets = VIDEO_PRESETS;

  readonly selectedAudio = signal<DemoSourcePreset>(AUDIO_PRESETS[0]!);
  readonly selectedVideo = signal<DemoSourcePreset>(VIDEO_PRESETS[0]!);
  readonly accentColor = signal<string>('#1652cc');
  readonly radiusPx = signal<number>(10);

  readonly nameControl = new FormControl('Main Broadcast', [Validators.required]);
  readonly dateControl = new FormControl<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateTimeISO(),
  );
  readonly timeControl = new FormControl<Temporal.PlainDateTime | null>(
    Temporal.Now.plainDateTimeISO(),
  );

  readonly tableConfig = {
    data: [
      { id: 1, name: 'Main Stage', mode: 'live-dvr' },
      { id: 2, name: 'Radio One', mode: 'live' },
      { id: 3, name: 'Keynote Replay', mode: 'vod' },
    ],
    columns: {
      id: { header: 'ID', cell: (r: { id: number }) => r.id },
      name: { header: 'Channel', cell: (r: { name: string }) => r.name },
      mode: { header: 'Playback Mode', cell: (r: { mode: string }) => r.mode },
    },
    sizeOptions: [5, 10, 25],
  };

  updateAccent(event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    this.accentColor.set(color);
    document.documentElement.style.setProperty('--co-accent', color);
    document.documentElement.style.setProperty('--co-player-accent', color);
  }

  updateRadius(event: Event): void {
    const px = Number((event.target as HTMLInputElement).value);
    this.radiusPx.set(px);
    document.documentElement.style.setProperty('--co-radius-md', `${px}px`);
    document.documentElement.style.setProperty('--co-player-radius', `${px}px`);
  }
}
