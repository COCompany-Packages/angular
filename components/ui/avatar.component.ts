import { CoColorDirective } from '@co-company/angular/directives';
import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';

export type CoAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type CoAvatarPresence = 'online' | 'away' | 'busy' | 'offline' | null;

export interface CoAvatarGroupItem {
  readonly name: string;
  readonly src?: string;
  readonly presence?: CoAvatarPresence;
}

const AVATAR_SIZE_PX: Readonly<Record<CoAvatarSize, number>> = {
  xs: 24,
  sm: 30,
  md: 38,
  lg: 48,
  xl: 64,
};

function computeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

/**
 * Accessible Avatar component (`co-avatar`) with image-to-initials fallback,
 * configurable sizes, presence status indicator, and CSS token parameterization.
 */
@Component({
  selector: 'co-avatar',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="co-avatar"
      [style.width.px]="sizePx()"
      [style.height.px]="sizePx()"
      [style.font-size.px]="fontSizePx()"
      [attr.role]="'img'"
      [attr.aria-label]="ariaLabel() || name()"
    >
      @if (showImage()) {
        <img
          class="co-avatar-img"
          [src]="src()"
          [alt]="name()"
          loading="lazy"
          (error)="imgFailed.set(true)"
        />
      } @else {
        <span class="co-avatar-initials" aria-hidden="true">{{ initials() }}</span>
      }
      @if (presence()) {
        <span
          class="co-avatar-presence"
          [class]="'co-avatar-presence co-avatar-presence--' + presence()"
          [attr.aria-label]="presence()"
        ></span>
      }
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        vertical-align: middle;
        flex-shrink: 0;
      }
      .co-avatar {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--co-avatar-radius, var(--co-radius-pill, 9999px));
        background: var(--co-avatar-bg, var(--co-surface-layer-2, #ecece9));
        color: var(--co-avatar-text, var(--co-text-primary, #1d1d1b));
        border: 2px solid var(--co-avatar-border, var(--co-surface-layer-1, #ffffff));
        font-family: var(--co-avatar-font, var(--co-font-sans, system-ui, sans-serif));
        font-weight: 500;
        user-select: none;
        box-sizing: border-box;
      }
      .co-avatar-img {
        width: 100%;
        height: 100%;
        border-radius: inherit;
        object-fit: cover;
        display: block;
      }
      .co-avatar-initials {
        line-height: 1;
        letter-spacing: 0.02em;
      }
      .co-avatar-presence {
        position: absolute;
        right: -1px;
        bottom: -1px;
        width: 28%;
        height: 28%;
        min-width: 8px;
        min-height: 8px;
        border-radius: 999px;
        border: 2px solid var(--co-avatar-border, var(--co-surface-layer-1, #ffffff));
        box-sizing: border-box;
      }
      .co-avatar-presence--online {
        background: var(--co-status-success, #15803d);
      }
      .co-avatar-presence--away {
        background: var(--co-status-warning, #b45309);
      }
      .co-avatar-presence--busy {
        background: var(--co-status-error, #c91d26);
      }
      .co-avatar-presence--offline {
        background: var(--co-border-strong, #8a8a84);
      }
    `,
  ],
})
export class CoAvatar {
  readonly name = input<string>('');
  readonly src = input<string>('');
  readonly size = input<CoAvatarSize>('md');
  readonly presence = input<CoAvatarPresence>(null);
  readonly ariaLabel = input<string>('');

  protected readonly imgFailed = signal<boolean>(false);

  protected readonly sizePx = computed(() => AVATAR_SIZE_PX[this.size()]);
  protected readonly fontSizePx = computed(() => Math.max(10, Math.round(this.sizePx() * 0.36)));
  protected readonly initials = computed(() => computeInitials(this.name()));
  protected readonly showImage = computed(() => Boolean(this.src().trim()) && !this.imgFailed());

  constructor() {
    effect(() => {
      this.src();
      untracked(() => this.imgFailed.set(false));
    });
  }
}

/**
 * Stacked avatar group (`co-avatar-group`) with configurable maximum visible avatars
 * and an automatic `+N` overflow badge.
 */
@Component({
  selector: 'co-avatar-group',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="co-avatar-group" role="group" [attr.aria-label]="ariaLabel()">
      @for (item of visibleItems(); track item.name + $index) {
        <co-avatar
          class="co-avatar-group-item"
          [name]="item.name"
          [src]="item.src || ''"
          [size]="size()"
          [presence]="item.presence ?? null"
        />
      }
      @if (overflowCount() > 0) {
        <span
          class="co-avatar-overflow"
          [style.width.px]="sizePx()"
          [style.height.px]="sizePx()"
          [style.font-size.px]="fontSizePx()"
        >
          +{{ overflowCount() }}
        </span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
      }
      .co-avatar-group {
        display: inline-flex;
        align-items: center;
      }
      .co-avatar-group-item {
        transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-avatar-group-item:hover {
        transform: translateY(-2px);
        z-index: 2;
      }
      .co-avatar-group-item + .co-avatar-group-item,
      .co-avatar-overflow {
        margin-left: -8px;
      }
      .co-avatar-overflow {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        background: var(--co-surface-layer-3, #e2e2dd);
        color: var(--co-text-primary, #1d1d1b);
        border: 2px solid var(--co-avatar-border, var(--co-surface-layer-1, #ffffff));
        font-family: var(--co-avatar-font, var(--co-font-sans, system-ui, sans-serif));
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        box-sizing: border-box;
      }
    `,
  ],
})
export class CoAvatarGroup {
  readonly items = input<readonly CoAvatarGroupItem[]>([]);
  readonly max = input<number>(4);
  readonly size = input<CoAvatarSize>('sm');
  readonly ariaLabel = input<string>('Users');

  protected readonly visibleItems = computed(() =>
    this.items().slice(0, Math.max(1, this.max())),
  );
  protected readonly overflowCount = computed(() =>
    Math.max(0, this.items().length - this.visibleItems().length),
  );
  protected readonly sizePx = computed(() => AVATAR_SIZE_PX[this.size()]);
  protected readonly fontSizePx = computed(() => Math.max(10, Math.round(this.sizePx() * 0.34)));
}
