/**
 * LX — Onglets accessibles (<lx-tabs>), selon le motif ARIA « Tabs » du W3C :
 *   - un seul onglet dans l'ordre de tabulation (tabindex « itinérant ») ;
 *   - ← / → pour passer d'un onglet à l'autre, Début / Fin pour les extrêmes ;
 *   - activation automatique au focus (le contenu est déjà dans la page).
 */
if (!customElements.get('lx-tabs')) {
  class LxTabs extends HTMLElement {
    connectedCallback() {
      this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
      if (!this.tabs.length) return;

      this.tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => this.select(index));
        tab.addEventListener('keydown', (event) => this.onKeydown(event, index));
      });
    }

    onKeydown(event, index) {
      const last = this.tabs.length - 1;
      let next = null;

      switch (event.key) {
        case 'ArrowRight':
          next = index === last ? 0 : index + 1;
          break;
        case 'ArrowLeft':
          next = index === 0 ? last : index - 1;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = last;
          break;
        default:
          return;
      }

      event.preventDefault();
      this.select(next, true);
    }

    select(index, moveFocus = false) {
      this.tabs.forEach((tab, i) => {
        const selected = i === index;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (panel) panel.hidden = !selected;
      });

      const tab = this.tabs[index];
      if (moveFocus) tab.focus();
      // Sur mobile, l'onglet actif reste visible dans la barre défilante.
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }

  customElements.define('lx-tabs', LxTabs);
}
