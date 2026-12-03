import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { ProgramCardComponent } from '../../../../shared/components/program-card/program-card.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';

@Component({
  selector: 'app-hero-section',
  imports: [ProgramCardComponent, ScrollRevealDirective, ContentHtmlDirective],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_1;
  protected readonly mobileLayout = signal(false);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const mobileQuery = window.matchMedia('(max-width: 760px)');
      const syncMobileLayout = () => this.mobileLayout.set(mobileQuery.matches);
      syncMobileLayout();
      mobileQuery.addEventListener('change', syncMobileLayout);
      this.destroyRef.onDestroy(() => mobileQuery.removeEventListener('change', syncMobileLayout));
    });
  }
}
