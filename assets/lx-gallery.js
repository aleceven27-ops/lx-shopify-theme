/**
 * LX — Galerie produit (<lx-gallery>).
 *
 * - Piste en scroll-snap : swipe natif sur mobile, flèches et miniatures.
 * - Zoom au survol (ordinateur, souris) : l'image s'agrandit ×2 et suit le
 *   curseur ; une version plus haute définition est demandée au 1er survol.
 * - Visionneuse plein écran (<dialog>) : swipe entre les images, double-tap /
 *   clic pour zoomer ×2,5 avec défilement libre, pincement natif du navigateur.
 *   Images HD chargées seulement à l'ouverture. Échap ou bouton pour fermer,
 *   focus rendu à l'image d'origine.
 * - Suit les changements de variante (événement variantChange de Dawn) pour
 *   afficher l'image de la variante choisie.
 */
if (!customElements.get('lx-gallery')) {
  class LxGallery extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-track]');
      if (!this.track) return;

      this.slides = Array.from(this.track.children);
      this.thumbs = Array.from(this.querySelectorAll('[data-go]'));
      this.counter = this.querySelector('[data-current]');
      this.lightbox = this.querySelector('.lx-lightbox');
      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.current = 0;

      this.querySelector('[data-prev]')?.addEventListener('click', () => this.go(this.current - 1));
      this.querySelector('[data-next]')?.addEventListener('click', () => this.go(this.current + 1));
      this.thumbs.forEach((thumb) => thumb.addEventListener('click', () => this.go(Number(thumb.dataset.go))));

      // Index courant déduit du défilement (swipe, trackpad, flèches…)
      this.track.addEventListener('scroll', () => this.onScroll(), { passive: true });

      // Vidéos externes (YouTube/Vimeo) : iframe injectée au clic seulement
      this.querySelectorAll('[data-play-external]').forEach((button) =>
        button.addEventListener('click', () => this.playExternal(button))
      );

      if (this.dataset.zoom === 'hover') this.setupHoverZoom();
      if (this.lightbox) this.setupLightbox();

      if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
        this.unsubscribe = subscribe(PUB_SUB_EVENTS.variantChange, ({ data }) => {
          if (data.sectionId !== this.dataset.section) return;
          const mediaId = data.variant?.featured_media?.id;
          if (!mediaId) return;
          const index = this.slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
          if (index > -1) this.go(index);
        });
      }
    }

    disconnectedCallback() {
      this.unsubscribe?.();
    }

    /* ------------------------------------------------------------------ */
    /* Navigation                                                          */
    /* ------------------------------------------------------------------ */
    go(index, behavior) {
      const count = this.slides.length;
      if (!count) return;
      const target = (index + count) % count; // boucle
      const slide = this.slides[target];
      this.track.scrollTo({
        left: slide.offsetLeft - this.track.offsetLeft,
        top: slide.offsetTop - this.track.offsetTop,
        behavior: behavior || (this.reduceMotion ? 'auto' : 'smooth'),
      });
      this.setActive(target);
    }

    onScroll() {
      if (this.scrollTicking) return;
      this.scrollTicking = true;
      requestAnimationFrame(() => {
        this.scrollTicking = false;
        const { scrollLeft, clientWidth } = this.track;
        if (!clientWidth) return;
        const index = Math.round(scrollLeft / clientWidth);
        if (index !== this.current && this.slides[index]) this.setActive(index);
      });
    }

    setActive(index) {
      this.current = index;
      this.slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
      this.thumbs.forEach((thumb, i) => {
        const active = i === index;
        thumb.classList.toggle('is-active', active);
        if (active) {
          thumb.setAttribute('aria-current', 'true');
          thumb.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        } else {
          thumb.removeAttribute('aria-current');
        }
      });
      if (this.counter) this.counter.textContent = String(index + 1);

      // Met en pause une vidéo qui sort de l'écran
      this.slides.forEach((slide, i) => {
        if (i !== index) slide.querySelector('video')?.pause();
      });
    }

    playExternal(button) {
      const wrapper = button.parentElement;
      const template = wrapper.querySelector('template[data-external]');
      if (!template) return;
      wrapper.appendChild(template.content.cloneNode(true));
      button.remove();
      wrapper.querySelector('iframe')?.focus();
    }

    /* ------------------------------------------------------------------ */
    /* Zoom au survol (souris uniquement)                                  */
    /* ------------------------------------------------------------------ */
    setupHoverZoom() {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

      this.querySelectorAll('.lx-gallery__zoomable').forEach((zone) => {
        const img = zone.querySelector('img');
        if (!img) return;

        zone.addEventListener('mouseenter', () => {
          // Demande une image 2× plus large que l'affichage pour un zoom net
          if (!img.dataset.hiRes) {
            img.sizes = `${Math.min(Math.round(zone.clientWidth * 2), 2048)}px`;
            img.dataset.hiRes = 'true';
          }
          zone.classList.add('is-zooming');
        });

        zone.addEventListener('mousemove', (event) => {
          const rect = zone.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          img.style.transformOrigin = `${x}% ${y}%`;
        });

        zone.addEventListener('mouseleave', () => {
          zone.classList.remove('is-zooming');
          img.style.transformOrigin = '';
        });
      });
    }

    /* ------------------------------------------------------------------ */
    /* Visionneuse plein écran                                             */
    /* ------------------------------------------------------------------ */
    setupLightbox() {
      this.lightboxTrack = this.lightbox.querySelector('[data-lightbox-track]');

      this.querySelectorAll('[data-open-lightbox]').forEach((button) => {
        button.addEventListener('click', () => {
          // Sur ordinateur avec zoom au survol, le clic ouvre aussi la visionneuse
          this.openLightbox(Number(button.dataset.openLightbox), button);
        });
      });

      this.lightbox.querySelector('[data-close-lightbox]')?.addEventListener('click', () => this.lightbox.close());

      // Clic sur le fond (hors image) = fermeture
      this.lightbox.addEventListener('click', (event) => {
        if (event.target === this.lightbox) this.lightbox.close();
      });

      this.lightbox.addEventListener('close', () => {
        document.documentElement.classList.remove('lx-lightbox-open');
        this.lightboxTrack.querySelectorAll('.is-zoomed').forEach((el) => el.classList.remove('is-zoomed'));
        this.lastTrigger?.focus();
      });

      // Double-tap / double-clic : zoom ×2,5 centré sur le point touché
      this.lightboxTrack.querySelectorAll('.lx-lightbox__scroller').forEach((scroller) => {
        let lastTap = 0;
        const toggle = (clientX, clientY) => {
          const img = scroller.querySelector('img');
          const rect = img.getBoundingClientRect();
          const rx = (clientX - rect.left) / rect.width;
          const ry = (clientY - rect.top) / rect.height;
          const zoomed = scroller.classList.toggle('is-zoomed');
          if (zoomed) {
            requestAnimationFrame(() => {
              scroller.scrollLeft = img.offsetWidth * rx - scroller.clientWidth / 2;
              scroller.scrollTop = img.offsetHeight * ry - scroller.clientHeight / 2;
            });
          }
        };
        scroller.addEventListener('dblclick', (event) => toggle(event.clientX, event.clientY));
        scroller.addEventListener('touchend', (event) => {
          if (event.touches.length > 0 || event.changedTouches.length !== 1) return;
          const now = Date.now();
          if (now - lastTap < 300) {
            event.preventDefault();
            const touch = event.changedTouches[0];
            toggle(touch.clientX, touch.clientY);
          }
          lastTap = now;
        });
      });
    }

    openLightbox(index, trigger) {
      this.lastTrigger = trigger;

      // Chargement des images HD (une seule fois)
      this.lightboxTrack.querySelectorAll('img[data-src]').forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
      });

      document.documentElement.classList.add('lx-lightbox-open');
      this.lightbox.showModal();

      const slide = this.lightboxTrack.querySelector(`[data-index="${index}"]`);
      if (slide) this.lightboxTrack.scrollTo({ left: slide.offsetLeft, behavior: 'auto' });
    }
  }

  customElements.define('lx-gallery', LxGallery);
}
