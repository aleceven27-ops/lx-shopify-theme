/**
 * LX — Barre d'achat fixe (<lx-sticky-atc>).
 *
 * Visible uniquement quand :
 *   - le bouton « Ajouter au panier » principal n'est plus à l'écran ;
 *   - ET l'utilisateur est descendu sous ce bouton (pas au-dessus de la fiche) ;
 *   - ET le pied de page n'est pas visible ;
 *   - ET le tiroir panier est fermé.
 * Le clic déclenche le bouton principal (pas de formulaire dupliqué).
 * Quand elle est masquée, la barre est retirée de l'arbre d'accessibilité.
 */
if (!customElements.get('lx-sticky-atc')) {
  class LxStickyAtc extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.section;
      this.mainButton = document.getElementById(`ProductSubmitButton-${this.sectionId}`);
      if (!this.mainButton) return;

      this.state = { buttonVisible: true, buttonAbove: false, footerVisible: false };

      // 1. Bouton principal visible ?
      this.buttonObserver = new IntersectionObserver(([entry]) => {
        this.state.buttonVisible = entry.isIntersecting;
        // On teste le HAUT du bouton : au moment où il sort par le haut, son bas vaut
        // ~0 px (pas forcément < 0) alors que son haut est franchement négatif.
        this.state.buttonAbove = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        this.update();
      });
      this.buttonObserver.observe(this.mainButton);

      // 2. Pied de page visible ?
      const footer = document.querySelector('.footer, footer, .shopify-section-group-footer-group');
      if (footer) {
        this.footerObserver = new IntersectionObserver(([entry]) => {
          this.state.footerVisible = entry.isIntersecting;
          this.update();
        });
        this.footerObserver.observe(footer);
      }

      // 3. Tiroir panier ouvert ? (Dawn ajoute .overflow-hidden sur <body>)
      this.bodyObserver = new MutationObserver(() => this.update());
      this.bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

      this.addEventListener('click', (event) => {
        if (!event.target.closest('[data-sticky-submit]')) return;
        if (this.mainButton.disabled || this.mainButton.getAttribute('aria-disabled') === 'true') return;
        this.mainButton.click();
      });

      // 4. Changement de variante : on reprend la barre rendue par le serveur.
      if (typeof subscribe === 'function' && typeof PUB_SUB_EVENTS !== 'undefined') {
        this.unsubscribe = subscribe(PUB_SUB_EVENTS.variantChange, ({ data }) => {
          if (data.sectionId !== this.sectionId || !data.html) return;
          const fresh = data.html.getElementById(this.id);
          const inner = this.querySelector('.lx-sticky-atc__inner');
          const freshInner = fresh?.querySelector('.lx-sticky-atc__inner');
          if (inner && freshInner) inner.innerHTML = freshInner.innerHTML;
          this.syncTabindex();
        });
      }
    }

    disconnectedCallback() {
      this.buttonObserver?.disconnect();
      this.footerObserver?.disconnect();
      this.bodyObserver?.disconnect();
      this.unsubscribe?.();
    }

    update() {
      const drawerOpen = document.body.classList.contains('overflow-hidden');
      const show =
        !this.state.buttonVisible && this.state.buttonAbove && !this.state.footerVisible && !drawerOpen;

      this.classList.toggle('is-visible', show);
      this.setAttribute('aria-hidden', String(!show));
      this.inert = !show;
      this.syncTabindex();
    }

    syncTabindex() {
      const button = this.querySelector('[data-sticky-submit]');
      if (button) button.tabIndex = this.classList.contains('is-visible') ? 0 : -1;
    }
  }

  customElements.define('lx-sticky-atc', LxStickyAtc);
}
