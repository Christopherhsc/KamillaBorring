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
import { WEBSITE_CONTENT } from '../../../../core/config/website-content';
import { ServiceIconComponent } from '../../../../shared/components/service-icon/service-icon.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { ContentHtmlDirective } from '../../../../shared/directives/content-html.directive';
import { ContentTextPipe } from '../../../../shared/pipes/content-text.pipe';

@Component({
  selector: 'app-services-section',
  imports: [ServiceIconComponent, ScrollRevealDirective, ContentHtmlDirective, ContentTextPipe],
  templateUrl: './services-section.component.html',
  styleUrl: './services-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesSectionComponent {
  protected readonly content = WEBSITE_CONTENT.section_4;
  private readonly injector = inject(Injector);
  private readonly articleDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('articleDialog');
  private articleTrigger: HTMLButtonElement | null = null;
  private previousOverflow: string | null = null;
  private backdropPointerDown = false;
  private readonly servicePresentation = [
    {
      icon: 'strength',
      imagePosition: '50% 63%',
    },
    {
      icon: 'nutrition',
      imagePosition: '50% 65%',
    },
    {
      icon: 'balance',
      imagePosition: '50% 60%',
    },
    {
      icon: 'competition',
      imagePosition: '50% 30%',
    },
  ] as const;
  protected readonly services = this.content.ydelser.map((service, index) => ({
    title: service.titel,
    description: service.tekst,
    article: service.artikeltekst.trim() || service.tekst,
    image: service.billede,
    icon: this.servicePresentation[index]?.icon ?? 'strength',
    imagePosition: this.servicePresentation[index]?.imagePosition ?? '50% 50%',
  }));
  protected readonly selectedArticle = signal<(typeof this.services)[number] | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.restorePageScroll());
  }

  protected revealFocusedService(card: HTMLElement, trigger: HTMLButtonElement): void {
    // Pointer focus must not move the card between pointer-down and click.
    if (!trigger.matches(':focus-visible')) return;
    const track = card.parentElement;
    if (!track) return;
    const trackLeft = track.getBoundingClientRect().left + track.clientLeft;
    const bounds = card.getBoundingClientRect();
    if (bounds.left < trackLeft || bounds.right > trackLeft + track.clientWidth) {
      track.scrollBy({ left: bounds.left - trackLeft, behavior: 'instant' });
    }
  }

  protected openArticle(index: number, trigger: HTMLButtonElement): void {
    const article = this.services[index];
    if (!article || this.selectedArticle()) return;
    this.articleTrigger = trigger;
    this.selectedArticle.set(article);
    afterNextRender(
      () => {
        const dialog = this.articleDialog().nativeElement;
        this.previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';
        dialog.showModal();
        dialog.querySelector('.article-dialog__body')?.scrollTo(0, 0);
      },
      { injector: this.injector },
    );
  }

  protected closeArticle(): void {
    this.articleDialog().nativeElement.close();
  }

  protected articleClosed(): void {
    this.selectedArticle.set(null);
    this.restorePageScroll();
    this.articleTrigger?.focus({ preventScroll: true });
    this.articleTrigger = null;
    this.backdropPointerDown = false;
  }

  protected startBackdropClick(event: PointerEvent): void {
    this.backdropPointerDown = this.isBackdrop(event);
  }

  protected handleDialogClick(event: MouseEvent): void {
    const link =
      event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (
      link &&
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      !link.hasAttribute('download') &&
      (!link.target || link.target === '_self')
    ) {
      const destination = new URL(link.href, window.location.href);
      if (
        destination.hash &&
        destination.origin === window.location.origin &&
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        // Let native anchor navigation focus and reveal the destination behind the dialog.
        this.articleTrigger = null;
        this.closeArticle();
        return;
      }
    }
    if (this.backdropPointerDown && this.isBackdrop(event)) this.closeArticle();
    this.backdropPointerDown = false;
  }

  private isBackdrop(event: MouseEvent): boolean {
    const dialog = this.articleDialog().nativeElement;
    const bounds = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom)
    );
  }

  private restorePageScroll(): void {
    if (this.previousOverflow === null) return;
    document.documentElement.style.overflow = this.previousOverflow;
    this.previousOverflow = null;
  }
}
