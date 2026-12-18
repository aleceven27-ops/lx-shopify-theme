/**
 * LX — Carrousel léger réutilisable (avis clients, produits complémentaires…).
 *
 * Le défilement lui-même est natif (CSS scroll-snap : swipe tactile, trackpad,
 * clavier). Ce script ajoute seulement :
 *   - les flèches précédent / suivant ;
 *   - leur désactivation en début / fin de piste ;
 *   - leur masquage quand tout le contenu tient à l'écran.
 *
 * Markup attendu :
 *   <lx-carousel>
 *     <ul class="lx-scroller" data-track>…</ul>
 *     <button data-prev>…</button>
 *     <button data-next>…</button>
 *   </lx-carousel>
 */
if (!customElements.get('lx-carousel')) {
  class LxCarousel extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-track]');
      this.prev = this.querySelector('[data-prev]');
      this.next = this.querySelector('[data-next]');
      if (!this.track || !this.prev || !this.next) return;

      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.onScroll = this.onScroll.bind(this);

      this.prev.addEventListener('click', () => this.go(-1));
      this.next.addEventListener('click', () => this.go(1));
      this.track.addEventListener('scroll', this.onScroll, { passive: true });

      // Recalcule à chaque redimensionnement (rotation d'écran, éditeur de thème…)
      this.resizeObserver = new ResizeObserver(() => this.update());
      this.resizeObserver.observe(this.track);
      this.update();
    }

    disconnectedCallback() {
      if (this.resizeObserver) this.resizeObserver.disconnect();
      if (this.track) this.track.removeEventListener('scroll', this.onScroll);
    }

    go(direction) {
      // On avance d'environ une « page » visible, le snap aligne ensuite la carte.
      const distance = this.track.clientWidth * 0.9 * direction;
      this.track.scrollBy({ left: distance, behavior: this.reduceMotion ? 'auto' : 'smooth' });
    }

    onScroll() {
      if (this.ticking) return;
      this.ticking = true;
      requestAnimationFrame(() => {
        this.update();
        this.ticking = false;
      });
    }

    update() {
      const { scrollLeft, scrollWidth, clientWidth } = this.track;
      const overflow = scrollWidth - clientWidth > 2;
      this.classList.toggle('lx-carousel--static', !overflow);
      this.prev.disabled = !overflow || scrollLeft <= 2;
      this.next.disabled = !overflow || scrollLeft + clientWidth >= scrollWidth - 2;
    }
  }

  customElements.define('lx-carousel', LxCarousel);
}
