/**
 * LX — Petites interactions de la fiche produit.
 *
 * Boîtes de dialogue natives (<dialog>) ouvertes par un bouton :
 *   <button data-lx-dialog-open="IdDuDialog">…</button>
 *   <dialog id="IdDuDialog"> … <button data-lx-dialog-close>…</button></dialog>
 * Utilisé pour le guide des tailles. showModal() gère nativement le piège à
 * focus, la touche Échap et le retour du focus au bouton d'origine.
 */
document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-lx-dialog-open]');
  if (opener) {
    const dialog = document.getElementById(opener.dataset.lxDialogOpen);
    if (dialog && typeof dialog.showModal === 'function') {
      event.preventDefault();
      dialog.showModal();
    }
    return;
  }

  const closer = event.target.closest('[data-lx-dialog-close]');
  if (closer) {
    closer.closest('dialog')?.close();
    return;
  }

  // Clic sur le fond d'une boîte de dialogue LX = fermeture
  if (event.target.matches('dialog.lx-dialog')) event.target.close();
});
