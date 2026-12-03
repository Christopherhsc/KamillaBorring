import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeroSectionComponent } from './sections/hero/hero-section.component';
import { AboutSectionComponent } from './sections/about/about-section.component';
import { TestimonialsSectionComponent } from './sections/testimonials/testimonials-section.component';
import { ServicesSectionComponent } from './sections/services/services-section.component';
import { ProgramsSectionComponent } from './sections/programs/programs-section.component';
import { ContactSectionComponent } from './sections/contact/contact-section.component';
@Component({
  selector: 'app-home',
  imports: [
    HeroSectionComponent,
    AboutSectionComponent,
    TestimonialsSectionComponent,
    ServicesSectionComponent,
    ProgramsSectionComponent,
    ContactSectionComponent,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
