/**
 * LX — Compléments du panier (tiroir et page panier).
 *
 * <lx-shipping-bar> : barre « livraison offerte ».
 *   - Le HTML est calculé côté serveur ; ce script ajoute seulement
 *     l'animation depuis la valeur précédente (le tiroir étant entièrement
 *     re-rendu à chaque mise à jour, une transition CSS seule ne suffit pas)
 *     et la conversion du seuil quand le client paie dans une autre devise.
 *
 * <lx-cart-upsell> : suggestion automatique (recommandations Shopify).
 *   - Demande la section lx-cart-upsell, d'abord en « complémentaires »
 *     puis en « similaires » si rien n'est trouvé.
 *   - Garde le résultat en mémoire par contenu de panier : pas de nouvelle
 *     requête quand le tiroir est re-rendu sans changement de produits.
 */
(() => {
  /* ------------------------------------------------------------------ */
  /* Barre de livraison offerte                                           */
  /* ------------------------------------------------------------------ */
  // Dernière valeur affichée, par contexte (tiroir / page) : point de départ de l'animation.
  const lastPercent = {};

  if (!customElements.get('lx-shipping-bar')) {
    class LxShippingBar extends HTMLElement {
      connectedCallback() {
        this.fill = this.querySelector('.lx-ship__fill');
        this.track = this.querySelector('.lx-ship__track');
        if (!this.fill) return;

        const context = this.classList.contains('lx-ship--page') ? 'page' : 'drawer';
        let percent = parseFloat(this.dataset.percent) || 0;

        if (this.dataset.convert === 'true') percent = this.convert();

        const from = lastPercent[context];
        lastPercent[context] = percent;
        // Les lecteurs d'écran reçoivent tout de suite la valeur finale
        if (this.track) this.track.setAttribute('aria-valuenow', Math.round(percent));

        if (from === undefined || from === percent || !document.body.classList.contains('lx-motion')) {
          this.setPercent(percent);
          return;
        }

        // Repart de l'ancienne valeur puis glisse vers la nouvelle
        this.fill.style.transition = 'none';
        this.setPercent(from);
        this.fill.getBoundingClientRect(); // force le recalcul avant de réactiver la transition
        this.fill.style.transition = '';
        requestAnimationFrame(() => this.setPercent(percent));
      }

      setPercent(value) {
        this.fill.style.setProperty('--lx-ship-percent', `${value}%`);
      }

      /**
       * Convertit le seuil (devise de la boutique) dans la devise du client,
       * recalcule le reste à dépenser et réécrit le message. Retourne le %.
       */
      convert() {
        const rate = parseFloat(window.Shopify?.currency?.rate || '1');
        const total = parseInt(this.dataset.total, 10) || 0;
        // Arrondi à l'unité, comme les seuils de livraison affichés par Shopify
        const threshold = Math.round((parseInt(this.dataset.threshold, 10) * rate) / 100) * 100;
        if (!threshold) return 0;

        const remaining = Math.max(0, threshold - total);
        const percent = Math.min(100, (total * 100) / threshold);
        const message = this.querySelector('[data-ship-message]');

        if (message) {
          if (remaining === 0) {
            message.innerHTML = this.dataset.reachedText;
            this.classList.add('is-complete');
          } else {
            const locale = document.documentElement.lang || undefined;
            const amount = new Intl.NumberFormat(locale, {
              style: 'currency',
              currency: this.dataset.currency,
            }).format(remaining / 100);
            message.innerHTML = this.dataset.remainingText.replace('[amount]', `<strong>${amount}</strong>`);
            this.classList.remove('is-complete');
          }
        }
        return percent;
      }
    }

    customElements.define('lx-shipping-bar', LxShippingBar);
  }

  /* ------------------------------------------------------------------ */
  /* Upsell automatique                                                   */
  /* ------------------------------------------------------------------ */
  const upsellCache = new Map(); // clé = produit source + produits du panier → HTML ('' = rien)

  if (!customElements.get('lx-cart-upsell')) {
    class LxCartUpsell extends HTMLElement {
      connectedCallback() {
        const key = this.dataset.key;
        if (upsellCache.has(key)) {
          this.show(upsellCache.get(key));
          return;
        }
        this.load(key);
      }

      async load(key) {
        try {
          let html = await this.fetchResult(this.dataset.url);
          if (!html) html = await this.fetchResult(this.dataset.fallbackUrl);
          upsellCache.set(key, html);
          if (this.isConnected) this.show(html);
        } catch (error) {
          // Pas de suggestion plutôt qu'un tiroir cassé
          upsellCache.set(key, '');
          console.warn('[LX] Upsell indisponible :', error);
        }
      }

      async fetchResult(url) {
        if (!url) return '';
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        return doc.querySelector('.lx-upsell-result')?.innerHTML.trim() || '';
      }

      show(html) {
        if (!html) {
          this.hidden = true;
          return;
        }
        this.innerHTML = html;
        this.classList.add('is-loaded');
      }
    }

    customElements.define('lx-cart-upsell', LxCartUpsell);
  }
})();
