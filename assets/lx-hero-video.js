/**
 * LX — Vidéo du hero, chargée en amélioration progressive.
 *
 * <lx-hero-video> contient un ou deux <template> (desktop / mobile) avec la
 * balise <video> générée par Shopify. Au chargement de la page :
 *   1. on ne fait rien si l'utilisateur préfère réduire les animations
 *      (l'image reste affichée) ;
 *   2. on choisit la vidéo adaptée à l'écran (mobile < 750px) ;
 *   3. on l'injecte quand le navigateur est inactif, pour ne pas concurrencer
 *      l'image principale (LCP) ;
 *   4. on l'affiche en fondu dès qu'elle joue, et on active le bouton pause
 *      (WCAG 2.2.2 : tout média animé > 5 s doit pouvoir être arrêté).
 */
if (!customElements.get('lx-hero-video')) {
  class LxHeroVideo extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = 'true';

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Économiseur de données activé : on garde l'image.
      if (navigator.connection && navigator.connection.saveData) return;

      const isMobile = window.matchMedia('(max-width: 749px)').matches;
      const desktop = this.querySelector('template[data-format="desktop"]');
      const mobile = this.querySelector('template[data-format="mobile"]');

      let template = isMobile ? mobile : desktop;
      if (!template && isMobile && this.dataset.mobileFallback === 'true') template = desktop;
      if (!template) return;

      const inject = () => this.mount(template);
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(inject, { timeout: 2500 });
      } else {
        window.addEventListener('load', () => setTimeout(inject, 200), { once: true });
      }
    }

    mount(template) {
      const fragment = template.content.cloneNode(true);
      this.video = fragment.querySelector('video');
      if (!this.video) return;

      // Sécurité : lecture muette et en ligne obligatoire pour l'autoplay mobile.
      this.video.muted = true;
      this.video.playsInline = true;
      this.video.setAttribute('aria-hidden', 'true');
      this.video.setAttribute('tabindex', '-1');

      this.prepend(fragment);

      this.video.addEventListener(
        'playing',
        () => {
          this.classList.add('is-playing');
          this.setupToggle();
        },
        { once: true }
      );

      const playPromise = this.video.play();
      if (playPromise) playPromise.catch(() => {}); // autoplay refusé : l'image reste visible
    }

    setupToggle() {
      const button = this.querySelector('.lx-hero__video-toggle');
      if (!button) return;

      // Bouton à bascule : le libellé reste fixe (« Mettre la vidéo en pause »),
      // c'est aria-pressed qui annonce l'état aux lecteurs d'écran.
      button.hidden = false;
      button.addEventListener('click', () => {
        const paused = button.getAttribute('aria-pressed') === 'true';
        if (paused) {
          this.video.play();
        } else {
          this.video.pause();
        }
        button.setAttribute('aria-pressed', String(!paused));
      });
    }
  }

  customElements.define('lx-hero-video', LxHeroVideo);
}
