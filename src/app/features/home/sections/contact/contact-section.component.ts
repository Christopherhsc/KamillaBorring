import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE_CONFIG } from '../../../../core/config/site.config';
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { AccordionComponent } from '../../../../shared/components/accordion/accordion.component';
import { SectionHeadingComponent } from '../../../../shared/components/section-heading/section-heading.component';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';
import { ContentTextPipe } from '../../../../shared/pipes/content-text.pipe';
import { contentText } from '../../../../shared/utils/content-markup';
import { HOME_FAQS } from '../../home.content';

@Component({
  selector: 'app-contact-section',
  imports: [
    AccordionComponent,
    SectionHeadingComponent,
    ReactiveFormsModule,
    ContentHtmlDirective,
    ContentTextPipe,
  ],
  templateUrl: './contact-section.component.html',
  styleUrl: './contact-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_6;
  protected readonly formContent = this.content.kontaktformular;
  protected readonly faqs = HOME_FAQS;
  protected readonly hasFormKey = !!SITE_CONFIG.web3FormsAccessKey?.trim();
  protected readonly step = signal(1);
  protected readonly selectedGoals = signal<number[]>([]);
  protected readonly selectedFollowUps = signal<number[]>([]);
  protected readonly message = signal('');
  protected readonly error = signal('');
  protected readonly sending = signal(false);
  protected readonly submitted = signal(false);
  protected readonly botcheck = signal(false);
  protected readonly details = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lastName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly form = viewChild.required<ElementRef<HTMLFormElement>>('contactForm');
  private readonly stepHeading = viewChild.required<ElementRef<HTMLElement>>('stepHeading');
  private readonly submissionStatus = viewChild<ElementRef<HTMLElement>>('submissionStatus');
  private pendingRequest: AbortController | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.pendingRequest?.abort());
  }

  protected toggleGoal(index: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedGoals.update((goals) =>
      checked ? [...goals, index].sort((a, b) => a - b) : goals.filter((goal) => goal !== index),
    );
    this.error.set('');
  }

  protected toggleFollowUp(index: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedFollowUps.update((options) =>
      checked
        ? [...options, index].sort((a, b) => a - b)
        : options.filter((option) => option !== index),
    );
    this.error.set('');
  }

  protected updateMessage(event: Event): void {
    this.message.set((event.target as HTMLTextAreaElement).value);
  }

  protected next(): void {
    if (this.sending() || this.submitted()) return;
    if (this.step() === 1 && !this.selectedGoals().length) {
      this.error.set(this.formContent.maal_fejl);
      this.focusFirstInput();
      return;
    }
    if (this.step() === 2 && !this.selectedFollowUps().length) {
      this.error.set(this.formContent.opfoelgning_fejl);
      this.focusFirstInput();
      return;
    }
    this.goToStep(Math.min(4, this.step() + 1));
  }

  protected previous(): void {
    if (this.sending() || this.submitted()) return;
    this.goToStep(Math.max(1, this.step() - 1));
  }

  protected isInvalid(field: keyof typeof this.details.controls): boolean {
    const control = this.details.controls[field];
    return control.touched && control.invalid;
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.sending() || this.submitted()) return;
    if (this.step() < 4) {
      this.next();
      return;
    }
    if (!this.selectedGoals().length) {
      this.goToStep(1);
      this.error.set(this.formContent.maal_fejl);
      return;
    }
    if (!this.selectedFollowUps().length) {
      this.goToStep(2);
      this.error.set(this.formContent.opfoelgning_fejl);
      return;
    }
    if (!this.validateDetails()) return;
    const accessKey = SITE_CONFIG.web3FormsAccessKey?.trim();
    if (!accessKey) {
      this.error.set(this.formContent.email_mangler);
      return;
    }
    if (this.botcheck()) {
      this.error.set(this.formContent.afsendelse_fejl);
      return;
    }

    const details = this.details.getRawValue();
    const controller = new AbortController();
    this.pendingRequest = controller;
    this.sending.set(true);
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: contentText(this.formContent.email_emne),
          from_name: contentText(SITE_CONFIG.brand),
          name: `${details.firstName} ${details.lastName}`,
          email: details.email,
          phone: details.phone,
          message: this.submissionMessage,
          botcheck: false,
        }),
        signal: controller.signal,
      });
      if (this.destroyRef.destroyed) return;
      if (!response.ok) {
        this.error.set(this.formContent.afsendelse_fejl);
        return;
      }
      const result: unknown = await response.json();
      if (this.destroyRef.destroyed) return;
      if (
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        this.error.set(this.formContent.afsendelse_fejl);
        return;
      }
      this.submitted.set(true);
      afterNextRender(() => this.submissionStatus()?.nativeElement.focus(), {
        injector: this.injector,
      });
    } catch {
      if (!this.destroyRef.destroyed) this.error.set(this.formContent.afsendelse_ukendt);
    } finally {
      clearTimeout(timeout);
      this.pendingRequest = null;
      if (!this.destroyRef.destroyed) this.sending.set(false);
    }
  }

  private get submissionMessage(): string {
    const details = this.details.getRawValue();
    return [
      `${contentText(this.formContent.fornavn)}: ${details.firstName.trim()}`,
      `${contentText(this.formContent.efternavn)}: ${details.lastName.trim()}`,
      `${contentText(this.formContent.email)}: ${details.email.trim()}`,
      `${contentText(this.formContent.telefon)}: ${details.phone.trim()}`,
      '',
      contentText(this.formContent.maal_overskrift),
      ...this.selectedGoals().map((index) => `• ${contentText(this.formContent.maal[index])}`),
      '',
      contentText(this.formContent.opfoelgning_overskrift),
      ...this.selectedFollowUps().map(
        (index) => `• ${contentText(this.formContent.opfoelgning[index])}`,
      ),
      '',
      contentText(this.formContent.besked_felt),
      this.message().trim(),
    ].join('\r\n');
  }

  private validateDetails(): boolean {
    // Normalize surrounding whitespace before checking required fields and e-mail.
    for (const control of Object.values(this.details.controls)) {
      control.setValue(control.value.trim());
    }
    this.details.markAllAsTouched();
    if (this.details.invalid) {
      this.error.set(this.formContent.kontakt_fejl);
      afterNextRender(
        () =>
          this.form().nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        { injector: this.injector },
      );
      return false;
    }
    this.error.set('');
    return true;
  }

  private goToStep(step: number): void {
    this.error.set('');
    this.step.set(step);
    afterNextRender(() => this.stepHeading().nativeElement.focus(), { injector: this.injector });
  }

  private focusFirstInput(): void {
    this.form().nativeElement.querySelector<HTMLInputElement>('fieldset input')?.focus();
  }
}
