import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SITE_CONFIG } from '../../core/config/site.config';
import { WEBSITE_CONTENT } from '../../core/config/website-content';
import { ServiceIconComponent } from '../components/service-icon/service-icon.component';
import { ContentHtmlDirective } from '../directives/content-html.directive';

@Component({
  selector: 'app-footer',
  imports: [ServiceIconComponent, ContentHtmlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  protected readonly content = WEBSITE_CONTENT.section_7;
  protected readonly site = SITE_CONFIG;
}
