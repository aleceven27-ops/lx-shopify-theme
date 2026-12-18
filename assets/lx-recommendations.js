/**
 * LX — Chargement différé des recommandations produit.
 *
 * <lx-recommendations data-url="…intent=complementary" data-fallback-url="…intent=related">
 *
 * 1. Attend que la section approche de l'écran (600 px d'avance) ;
 * 2. Demande la section rendue côté serveur (Section Rendering API :
 *    /recommendations/products?section_id=…&product_id=…&intent=…) ;
 * 3. Si la réponse est vide et qu'une URL de repli existe (produits
 *    similaires), refait la demande avec celle-ci ;
 * 4. Insère le HTML reçu, ou retire la section s'il n'y a rien à montrer.
 */
if (!customElements.get('lx-recommendations')) {
  class LxRecommendations extends HTMLElement {
    connectedCallback() {
      // Déjà rempli (ex. : section rechargée dans l'éditeur avec du contenu)
      if (this.querySelector('[data-track]') || this.dataset.loaded) return;

      if (!('IntersectionObserver' in window)) {
        this.load();
        return;
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          this.observer.disconnect();
          this.load();
        },
        { rootMargin: '0px 0px 600px 0px' }
      );
      this.observer.observe(this);
    }

    disconnectedCallback() {
      if (this.observer) this.observer.disconnect();
    }

    async load() {
      this.dataset.loaded = 'true';
      this.setAttribute('aria-busy', 'true');

      try {
        let content = await this.fetchContent(this.dataset.url);
        if (!content && this.dataset.fallbackUrl) {
          content = await this.fetchContent(this.dataset.fallbackUrl);
        }

        if (content) {
          this.innerHTML = content;
        } else {
          this.hideSection();
        }
      } catch (error) {
        // Une recommandation absente ne doit jamais casser la page produit
        console.warn('[LX] Recommandations indisponibles :', error);
        this.hideSection();
      } finally {
        this.removeAttribute('aria-busy');
      }
    }

    /**
     * Retourne le HTML intérieur de <lx-recommendations> dans la réponse,
     * ou null si aucun produit n'a été trouvé.
     */
    async fetchContent(url) {
      if (!url) return null;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
      const fresh = doc.querySelector('lx-recommendations');
      if (!fresh || !fresh.querySelector('[data-track] > *')) return null;
      return fresh.innerHTML;
    }

    hideSection() {
      // Dans l'éditeur on laisse le squelette visible pour garder la section sélectionnable
      if (window.Shopify && window.Shopify.designMode) return;
      const wrapper = this.closest('.shopify-section') || this.closest('section');
      if (wrapper) wrapper.hidden = true;
    }
  }

  customElements.define('lx-recommendations', LxRecommendations);
}
