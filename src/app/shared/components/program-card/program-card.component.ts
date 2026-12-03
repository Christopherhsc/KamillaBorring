import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ContentHtmlDirective } from '../../directives/content-html.directive';

@Component({
  selector: 'app-program-card',
  imports: [ContentHtmlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './program-card.component.html',
  styleUrl: './program-card.component.scss',
})
export class ProgramCardComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly label = input.required<string>();
  readonly variant = input<'light' | 'dark'>('light');
  readonly target = input('#kontakt');
}
