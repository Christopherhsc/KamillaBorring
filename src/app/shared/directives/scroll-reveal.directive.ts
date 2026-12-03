import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

@Directive({
  selector: '[appScrollReveal]',
  host: {
    '[class.scroll-reveal]': 'motionEnabled()',
    '[class.is-revealed]': 'revealed()',
    '[style.--scroll-reveal-delay]': 'revealDelay() + "ms"',
    '(focusin)': 'revealForFocus()',
  },
})
export class ScrollRevealDirective {
  readonly revealDelay = input(0);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly motionEnabled = signal(false);
  protected readonly revealed = signal(true);

  constructor() {
    afterNextRender(() => {
      // Content remains visible unless observation and motion are available.
      if (!('IntersectionObserver' in window)) return;

      const host = this.element.nativeElement;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let observer: IntersectionObserver | undefined;

      const syncMotionPreference = () => {
        observer?.disconnect();
        observer = undefined;
        this.motionEnabled.set(!reducedMotion.matches);
        this.revealed.set(reducedMotion.matches || host.matches(':focus-within'));
        if (reducedMotion.matches) return;

        const nextObserver = new IntersectionObserver(
          ([entry]) => {
            if (observer !== nextObserver || !entry) return;
            if (host.matches(':focus-within') || entry.intersectionRatio >= 0.12) {
              this.revealed.set(true);
            } else if (!entry.isIntersecting) {
              // Keep a partial reveal visible until the whole host has left.
              this.revealed.set(false);
            }
          },
          { threshold: [0, 0.12] },
        );
        observer = nextObserver;
        observer.observe(host);
      };

      syncMotionPreference();
      reducedMotion.addEventListener('change', syncMotionPreference);
      this.destroyRef.onDestroy(() => {
        observer?.disconnect();
        observer = undefined;
        reducedMotion.removeEventListener('change', syncMotionPreference);
      });
    });
  }

  protected revealForFocus(): void {
    this.revealed.set(true);
  }
}
