import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ServiceIconName = 'strength' | 'nutrition' | 'balance' | 'competition' | 'mental';

@Component({
  selector: 'app-service-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service-icon.component.html',
  styleUrl: './service-icon.component.scss',
})
export class ServiceIconComponent {
  readonly name = input.required<ServiceIconName>();
}
