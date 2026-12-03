import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ContentHtmlDirective } from '../../directives/content-html.directive';

@Component({
  selector: 'app-section-heading',
  imports: [ContentHtmlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-heading.component.html',
  styleUrl: './section-heading.component.scss',
})
export class SectionHeadingComponent {
  readonly eyebrow = input('');
  readonly title = input.required<string>();
  readonly accent = input('');
  readonly headingId = input.required<string>();
}
