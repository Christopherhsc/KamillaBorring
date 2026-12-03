import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './star-rating.component.html',
  styleUrl: './star-rating.component.scss',
  host: {
    role: 'img',
    'aria-label': '5 ud af 5 stjerner',
  },
})
export class StarRatingComponent {
  protected readonly stars = [0, 1, 2, 3, 4] as const;
}
