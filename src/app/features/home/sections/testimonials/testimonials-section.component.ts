import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { SITE_CONFIG } from '../../../../core/config/site.config';
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';
import { ContentTextPipe } from '../../../../shared/pipes/content-text.pipe';
import { CLIENT_STORIES } from './testimonials.content';

@Component({
  selector: 'app-testimonials-section',
  imports: [StarRatingComponent, ScrollRevealDirective, ContentHtmlDirective, ContentTextPipe],
  templateUrl: './testimonials-section.component.html',
  styleUrl: './testimonials-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestimonialsSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_3;
  protected readonly reviewsUrl = SITE_CONFIG.reviewsUrl;
  protected readonly showReviewsNotice = signal(false);
  protected readonly stories = CLIENT_STORIES;
  protected readonly storyTotal = String(this.stories.length).padStart(2, '0');
  protected readonly selectedStory = signal(0);
  protected readonly videoFrames = signal(this.stories.map(() => false));
  protected readonly transitionDuration = 750;
  private readonly videos = viewChildren<ElementRef<HTMLVideoElement>>('clientVideo');
  private readonly media = viewChild.required<ElementRef<HTMLElement>>('clientMedia');
  private readonly destroyRef = inject(DestroyRef);
  private inView = false;
  private reducedMotion = true;
  private portrait = false;
  private explicitPlayback = false;
  private requestedStory = 0;
  private playbackRevision = 0;
  private retireVideoTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => {
      const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
      const portraitQuery = matchMedia('(max-width: 600px)');
      this.reducedMotion = motionQuery.matches;
      this.portrait = portraitQuery.matches;

      const syncMotion = () => {
        this.reducedMotion = motionQuery.matches;
        if (this.reducedMotion) this.explicitPlayback = false;
        this.syncPlayback();
      };
      const syncFormat = () => {
        this.portrait = portraitQuery.matches;
        this.syncPlayback();
      };
      const syncVisibility = () => this.syncPlayback();
      const observer =
        'IntersectionObserver' in window
          ? new IntersectionObserver(
              ([entry]) => {
                this.inView = entry.isIntersecting && entry.intersectionRatio >= 0.12;
                this.syncPlayback();
              },
              { threshold: [0, 0.12] },
            )
          : null;

      motionQuery.addEventListener('change', syncMotion);
      portraitQuery.addEventListener('change', syncFormat);
      document.addEventListener('visibilitychange', syncVisibility);
      if (observer) observer.observe(this.media().nativeElement);
      else {
        this.inView = true;
        this.syncPlayback();
      }

      this.destroyRef.onDestroy(() => {
        observer?.disconnect();
        motionQuery.removeEventListener('change', syncMotion);
        portraitQuery.removeEventListener('change', syncFormat);
        document.removeEventListener('visibilitychange', syncVisibility);
        this.playbackRevision++;
        clearTimeout(this.retireVideoTimer);
        this.pauseAllVideos();
      });
    });
  }

  protected selectStory(index: number): void {
    if (!this.stories[index]) return;
    this.requestedStory = index;
    this.showReviewsNotice.set(false);
    this.explicitPlayback = true;
    this.syncPlayback();
  }

  protected videoStarted(index: number): void {
    this.setVideoFrame(index, true);
  }

  protected videoFailed(index: number): void {
    this.setVideoFrame(index, false);
    if (index === this.requestedStory) this.showStory(index, this.playbackRevision);
  }

  private syncPlayback(): void {
    const index = this.requestedStory;
    const video = this.videos()[index]!.nativeElement;
    const revision = ++this.playbackRevision;
    const mayPlay =
      this.inView && !document.hidden && (!this.reducedMotion || this.explicitPlayback);
    if (!mayPlay) {
      this.pauseAllVideos();
      this.showStory(index, revision);
      return;
    }

    const source = `${this.stories[index]!.video}-${this.portrait ? 'portrait' : 'wide'}.mp4`;
    // Load only the selected format, and only when this media area enters view.
    if (video.getAttribute('src') !== source || video.error) {
      this.setVideoFrame(index, false);
      video.src = source;
      video.load();
    }
    video.muted = true;
    void video.play().then(
      () => {
        // Keep the outgoing video and quote until the next video is ready.
        this.showStory(index, revision);
      },
      () => {
        if (revision !== this.playbackRevision || this.destroyRef.destroyed) return;
        // A blocked video can still crossfade to its matching poster.
        this.setVideoFrame(index, false);
        this.showStory(index, revision);
      },
    );
  }

  private showStory(index: number, revision: number): void {
    if (
      this.destroyRef.destroyed ||
      revision !== this.playbackRevision ||
      index !== this.requestedStory
    )
      return;

    this.selectedStory.set(index);
    clearTimeout(this.retireVideoTimer);
    const pauseOutgoingVideo = () => {
      if (revision !== this.playbackRevision || this.destroyRef.destroyed) return;
      this.videos().forEach(({ nativeElement }, videoIndex) => {
        if (videoIndex !== this.selectedStory()) nativeElement.pause();
      });
    };
    if (this.reducedMotion || !this.inView || document.hidden) pauseOutgoingVideo();
    else {
      this.retireVideoTimer = setTimeout(pauseOutgoingVideo, this.transitionDuration);
    }
  }

  private setVideoFrame(index: number, ready: boolean): void {
    this.videoFrames.update((frames) => frames.map((frame, i) => (i === index ? ready : frame)));
  }

  private pauseAllVideos(): void {
    this.videos().forEach(({ nativeElement }) => nativeElement.pause());
  }
}
