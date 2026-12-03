import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_CONFIG } from '../../../../core/config/site.config';
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { SectionHeadingComponent } from '../../../../shared/components/section-heading/section-heading.component';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';
@Component({
  selector: 'app-programs-section',
  imports: [SectionHeadingComponent, ContentHtmlDirective],
  templateUrl: './programs-section.component.html',
  styleUrl: './programs-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgramsSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_5;
  protected readonly bookingHref = SITE_CONFIG.bookingUrl ?? '#kontakt';
  protected readonly programs = this.content.forloeb.map((program, index) => ({
    id: ['klient-forloeb', 'atlet-forloeb'][index] ?? `forloeb-${index + 1}`,
    eyebrow: program.etiket,
    title: program.titel,
    description: program.tekst,
    focus: program.punkter,
  }));
}
