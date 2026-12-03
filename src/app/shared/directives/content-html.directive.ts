import { computed, Directive, inject, input, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ContentMode, formatContentHtml } from '../utils/content-markup';

@Directive({
  selector: '[appContent]',
  host: {
    '[innerHTML]': 'html()',
    '[class.content-html]': 'true',
  },
})
export class ContentHtmlDirective {
  readonly content = input.required<string | null | undefined>({ alias: 'appContent' });
  readonly contentMode = input<ContentMode>('inline');
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly html = computed(() =>
    formatContentHtml(
      this.sanitizer.sanitize(SecurityContext.HTML, this.content() ?? '') ?? '',
      this.contentMode(),
    ),
  );
}
