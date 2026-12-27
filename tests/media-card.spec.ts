import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  CoMediaCard,
  CoMediaCardActions,
  CoMediaCardAvatar,
  CoMediaCardContent,
  CoMediaCardHeader,
  type CoMediaCardAction,
  type CoMediaCardActionEvent,
  type CoMediaCardVariant,
} from '@co-company/angular/components/media-card';
import { ensureAngularTestEnv } from './setup';

beforeAll(() => {
  ensureAngularTestEnv();
});

afterEach(() => {
  TestBed.resetTestingModule();
});

@Component({
  standalone: true,
  imports: [
    CoMediaCard,
    CoMediaCardAvatar,
    CoMediaCardHeader,
    CoMediaCardContent,
    CoMediaCardActions,
  ],
  template: `
    <co-media-card
      [variant]="variant()"
      [imageSrc]="imageSrc()"
      imageAlt="Custom projected media"
      aspectRatio="4 / 3"
      objectFit="contain"
    >
      <span coMediaCardAvatar class="custom-avatar">AV</span>
      <div coMediaCardHeader class="custom-header">Custom Header</div>
      <p coMediaCardContent class="custom-content">Custom projected body</p>
      <button coMediaCardActions type="button" class="custom-action">Custom CTA</button>
    </co-media-card>
  `,
})
class ProjectedMediaCardHost {
  readonly variant = signal<CoMediaCardVariant>('full');
  readonly imageSrc = signal<string>('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
}

describe('@co-company/angular/components/media-card — CoMediaCard', () => {
  it('renders full variant with avatar, title, subtitle, image, description, and typed actions', () => {
    const actions: readonly CoMediaCardAction<{ readonly slug: string }>[] = [
      { id: 'like', label: 'Like', icon: 'favorite', payload: { slug: 'shiba-inu' } },
      { id: 'share', label: 'Share', variant: 'outline', payload: { slug: 'shiba-inu' } },
    ];

    const fixture = TestBed.createComponent(CoMediaCard);
    fixture.componentRef.setInput('variant', 'full');
    fixture.componentRef.setInput('avatarName', 'Shiba Inu');
    fixture.componentRef.setInput('title', 'Shiba Inu');
    fixture.componentRef.setInput('subtitle', 'Dog Breed');
    fixture.componentRef.setInput('imageSrc', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
    fixture.componentRef.setInput('imageAlt', 'Photo of a Shiba Inu');
    fixture.componentRef.setInput('description', 'The Shiba Inu is the smallest of the six original breeds.');
    fixture.componentRef.setInput('actions', actions);
    fixture.detectChanges();

    const received: CoMediaCardActionEvent[] = [];
    fixture.componentInstance.actionClick.subscribe((ev) => received.push(ev));

    expect(fixture.nativeElement.querySelector('.co-mc--full')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('co-avatar')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-title')?.textContent?.trim()).toBe('Shiba Inu');
    expect(fixture.nativeElement.querySelector('.co-mc-subtitle')?.textContent?.trim()).toBe('Dog Breed');
    expect(fixture.nativeElement.querySelector('co-image')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-description')?.textContent).toContain('smallest');

    const buttons = fixture.nativeElement.querySelectorAll('.co-mc-actions button') as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(2);
    buttons[0]!.click();
    expect(received).toHaveLength(1);
    expect(received[0]?.action.id).toBe('like');
    expect(received[0]?.action.payload).toEqual({ slug: 'shiba-inu' });
  });

  it('supports media, overlay (with scrim & position), and horizontal (with mediaPosition) variants', () => {
    const fixture = TestBed.createComponent(CoMediaCard);
    fixture.componentRef.setInput('imageSrc', 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>');
    fixture.componentRef.setInput('imageAlt', 'Editorial visual');
    fixture.componentRef.setInput('title', 'Featured Story');
    fixture.componentRef.setInput('description', 'Summary copy.');
    fixture.componentRef.setInput('actions', [{ id: 'open', label: 'Read more', variant: 'solid' }]);

    // media variant
    fixture.componentRef.setInput('variant', 'media');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.co-mc--media')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-scrim')).toBeNull();

    // overlay variant with configurable position
    fixture.componentRef.setInput('variant', 'overlay');
    fixture.componentRef.setInput('overlayPosition', 'top');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.co-mc--overlay')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc--overlay-top')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-scrim--top')).not.toBeNull();

    fixture.componentRef.setInput('overlayPosition', 'center');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.co-mc--overlay-center')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-scrim--center')).not.toBeNull();

    // horizontal variant with mediaPosition="end"
    fixture.componentRef.setInput('variant', 'horizontal');
    fixture.componentRef.setInput('mediaPosition', 'end');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.co-mc--horizontal')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc--media-end')).not.toBeNull();
  });

  it('omits optional sections cleanly when no inputs or projections are supplied', () => {
    const fixture = TestBed.createComponent(CoMediaCard);
    fixture.componentRef.setInput('description', 'Only body text');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.co-mc-header')).toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-media')).toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-actions')).toBeNull();
    expect(fixture.nativeElement.querySelector('.co-mc-description')?.textContent?.trim()).toBe('Only body text');
  });

  it('renders custom projected slots for avatar, header, content, and actions', () => {
    const fixture = TestBed.createComponent(ProjectedMediaCardHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.custom-avatar')?.textContent).toBe('AV');
    expect(fixture.nativeElement.querySelector('.custom-header')?.textContent).toBe('Custom Header');
    expect(fixture.nativeElement.querySelector('.custom-content')?.textContent).toBe('Custom projected body');
    expect(fixture.nativeElement.querySelector('.custom-action')?.textContent).toBe('Custom CTA');
  });

  it('renders loading skeletons without layout shift and forwards image protection & error events', () => {
    const fixture = TestBed.createComponent(CoMediaCard);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const article = fixture.nativeElement.querySelector('article') as HTMLElement;
    expect(article.getAttribute('aria-busy')).toBe('true');
    expect(fixture.nativeElement.querySelectorAll('co-skeleton').length).toBeGreaterThan(2);

    const errSpy = vi.fn();
    fixture.componentInstance.imageError.subscribe(errSpy);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('imageSrc', 'https://cdn.example.com/missing.jpg');
    fixture.componentRef.setInput('imageAlt', 'Broken media');
    fixture.componentRef.setInput('imageProtected', true);
    fixture.detectChanges();

    const frame = fixture.nativeElement.querySelector('.co-img-frame') as HTMLElement;
    expect(frame.getAttribute('data-protected')).toBe('true');

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(errSpy).toHaveBeenCalledWith({
      failedSrc: 'https://cdn.example.com/missing.jpg',
      reason: 'error-event',
    });
  });
});
