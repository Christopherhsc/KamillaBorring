import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  input,
} from '@angular/core';
import { ContentHtmlDirective } from '../../directives/content-html.directive';

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly paragraphs: readonly string[];
  readonly link?: { readonly label: string; readonly href: string };
}

@Component({
  selector: 'app-accordion',
  imports: [ContentHtmlDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.scss',
})
export class AccordionComponent {
  readonly items = input.required<readonly FaqItem[]>();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() => this.openLinkedAnswer());
  }

  @HostListener('window:hashchange')
  protected openLinkedAnswer(): void {
    this.openAnswer(window.location.hash);
  }

  @HostListener('document:click', ['$event'])
  protected onAnchorClick(event: MouseEvent): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    ) {
      return;
    }

    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

    const destination = new URL(link.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      destination.pathname !== window.location.pathname ||
      destination.search !== window.location.search
    ) {
      return;
    }

    // Native anchor navigation still owns scrolling, focus, and history. Open
    // before it runs, including when the fragment is already the current one.
    this.openAnswer(destination.hash);
  }

  private openAnswer(hash: string): void {
    let fragment: string;
    try {
      fragment = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }

    if (!fragment) return;
    for (const detail of this.element.nativeElement.querySelectorAll('details')) {
      if (detail.id === fragment) detail.open = true;
    }
  }
}
