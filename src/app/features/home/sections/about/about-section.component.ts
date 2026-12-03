import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { SectionHeadingComponent } from '../../../../shared/components/section-heading/section-heading.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';
import { ContentTextPipe } from '../../../../shared/pipes/content-text.pipe';

@Component({
  selector: 'app-about-section',
  imports: [SectionHeadingComponent, ScrollRevealDirective, ContentHtmlDirective, ContentTextPipe],
  templateUrl: './about-section.component.html',
  styleUrl: './about-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_2;
  private readonly gallery = viewChild.required<ElementRef<HTMLElement>>('gallery');
  private readonly destroyRef = inject(DestroyRef);
  protected readonly motionEnabled = signal(false);
  protected readonly visible = signal(false);
  private readonly photoPresentation = [
    {
      alt: 'Kamilla viser en atletisk posering på scenen.',
      position: '50% 85%',
    },
    {
      alt: 'Kamilla poserer på en bodybuildingscene i blå konkurrencebikini.',
      position: '50% 50%',
    },
    {
      alt: 'Kamilla træner med en vægtstang i træningscenteret.',
      position: '50% 60%',
    },
  ] as const;
  protected readonly photos = this.content.billeder.map((photo, index) => ({
    src: photo.billede,
    caption: photo.tekst,
    alt: this.photoPresentation[index]?.alt ?? photo.tekst,
    position: this.photoPresentation[index]?.position ?? '50% 50%',
  }));
  constructor() {
    afterNextRender(() => {
      // Keep the photographs visible when observation is unavailable.
      if (!('IntersectionObserver' in window)) return;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let galleryInView = false;
      const syncMotionPreference = () => {
        this.motionEnabled.set(!reducedMotion.matches);
        this.visible.set(reducedMotion.matches || galleryInView);
      };

      const galleryObserver = new IntersectionObserver(
        ([entry]) => {
          galleryInView = entry.isIntersecting && entry.intersectionRatio >= 0.12;
          if (galleryInView) this.visible.set(true);
          // Replay when the visitor returns to the photographs, even when
          // part of the longer biography section is still on screen.
          else if (!entry.isIntersecting && this.motionEnabled()) this.visible.set(false);
        },
        { threshold: [0, 0.12] },
      );

      syncMotionPreference();
      reducedMotion.addEventListener('change', syncMotionPreference);
      galleryObserver.observe(this.gallery().nativeElement);

      this.destroyRef.onDestroy(() => {
        galleryObserver.disconnect();
        reducedMotion.removeEventListener('change', syncMotionPreference);
      });
    });
  }
}
