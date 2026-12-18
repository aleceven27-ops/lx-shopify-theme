# Métachamps utilisés par le thème LX Premium

Les métachamps sont des champs supplémentaires que vous ajoutez à vos produits
dans l'admin Shopify. Le thème en lit quatre. **Aucun n'est obligatoire** : sans
eux, le thème utilise des valeurs par défaut et rien ne s'affiche cassé.

| Métachamp | Sur | Type | À créer ? | Sert à |
| --- | --- | --- | --- | --- |
| `custom.delai_livraison` | Produits | Texte sur une ligne | **Oui** | Date de livraison estimée sur la fiche produit + délai envoyé à Google |
| `custom.badge` | Produits | Texte sur une ligne | Oui (facultatif) | Badge personnalisé sur les cartes produits (« Nouveau », « Édition limitée »…) |
| `reviews.rating` | Produits | Note (définition standard) | Non : rempli par l'app d'avis | Étoiles sur les fiches et cartes + note envoyée à Google |
| `reviews.rating_count` | Produits | Entier (définition standard) | Non : rempli par l'app d'avis | Nombre d'avis affiché + envoyé à Google |

Pastilles de couleur des variantes : voir [§ 4](#4-pastilles-de-couleur-des-variantes)
(métachamps de catégorie Shopify, pas de définition à créer).

---

## Où créer une définition

Admin Shopify > **Paramètres** > **Métachamps et métaobjets** (anciennement
« Données personnalisées ») > **Produits** > **Ajouter une définition**.

Une fois la définition créée, le champ apparaît en bas de chaque fiche produit
de l'admin, dans la carte **Métachamps**.

---

## 1. `custom.delai_livraison`

Délai de livraison du produit, en **jours ouvrés** (lundi à vendredi, hors jours
fériés français si l'option est cochée), comptés **après l'expédition**.

| Réglage de la définition | Valeur |
| --- | --- |
| Nom | Délai de livraison |
| Espace de noms et clé | `custom.delai_livraison` (exactement) |
| Description | Jours ouvrés après expédition. Format « min-max », ex. 5-9 |
| Type | Texte sur une ligne, valeur unique |
| Validation | Expression régulière : `^\d{1,2}(-\d{1,2})?$` |

**Valeurs acceptées** : `5-9` (entre 5 et 9 jours), `3` (3 jours), `10-15`.
Les espaces sont ignorés (`5 - 9` fonctionne aussi).

**Si le champ est vide** : le thème utilise le délai par défaut de
*Paramètres du thème > ★ Premium – Livraison* (5-9 à l'installation).

**Ce que voit le client** (bloc « Délai de livraison » de la fiche produit) :

> Livraison estimée entre le **lun. 28 déc.** et le **lun. 4 janv.**
> Commandez dans les 2 h 15 min pour une expédition aujourd'hui

Le calcul se fait dans le navigateur, à l'heure de Paris :

- expédition le jour même si la commande arrive un jour ouvré avant l'heure
  limite (14 h par défaut, réglable), sinon le jour ouvré suivant ;
- ajout du délai en jours ouvrés, en sautant les week-ends et, si l'option est
  cochée, les 11 jours fériés français (Pâques, Ascension et Pentecôte calculés
  chaque année).

> **Dropshipping** : indiquez le délai **réel** de votre fournisseur, transport
> compris. Une date promise et non tenue est une pratique commerciale trompeuse
> (art. L121-2 du Code de la consommation) et génère des litiges.

---

## 2. `custom.badge`

| Réglage de la définition | Valeur |
| --- | --- |
| Nom | Badge |
| Espace de noms et clé | `custom.badge` |
| Type | Texte sur une ligne, valeur unique |
| Validation | Nombre maximal de caractères : 20 |

Affiché en haut à gauche de la carte produit (grilles, best-sellers, produits
complémentaires), à côté du badge de réduction automatique.
Exemples : `Nouveau`, `Best-seller`, `Édition limitée`, `Fabriqué en France`.

> N'écrivez que ce qui est vrai et vérifiable (« Best-seller » doit l'être,
> « Fabriqué en France » doit respecter les règles d'origine).

---

## 3. `reviews.rating` et `reviews.rating_count`

Ce sont des **définitions standard Shopify** (« Note du produit » et « Nombre
de notes du produit »). Vous n'avez normalement **rien à créer** : les apps
d'avis compatibles les remplissent automatiquement pour chaque produit.

Pour vérifier : ouvrez dans l'admin un produit qui a des avis, carte
**Métachamps**. Si les deux champs contiennent une valeur, les étoiles
s'afficheront sur le site et la note sera envoyée à Google.

Si votre app ne les remplit pas :

- les étoiles ne s'affichent pas (aucune erreur visible) ;
- vous pouvez créer les deux définitions standard (Ajouter une définition >
  onglet *Standard* > « Note du produit » et « Nombre de notes du produit »)
  et les remplir à la main, **uniquement avec de vrais avis** (voir
  [README > Points juridiques](README.md#points-juridiques-france)).

**Doublon Google** : si votre app d'avis ajoute déjà ses propres données
structurées (option « Rich snippets » ou équivalent), décochez
*Paramètres du thème > ★ Premium – SEO > Envoyer la note moyenne à Google*.

### Note globale de la boutique (section « LX – Avis clients »)

La section d'avis de la page d'accueil essaie de lire les métachamps de
boutique `judgeme.all_reviews_rating` et `judgeme.all_reviews_count`, créés par
Judge.me. **Leur présence n'a pas pu être vérifiée sur une vraie boutique** :
s'ils n'existent pas, la section affiche la note et le nombre saisis dans ses
réglages. Rien à créer de votre côté.

---

## 4. Pastilles de couleur des variantes

Le sélecteur affiche des pastilles rondes pour les options nommées
« Couleur », « Coloris », « Color » ou « Teinte » (liste modifiable dans
*★ Premium – Variantes*). La couleur de chaque pastille est cherchée dans cet ordre :

1. **Pastille native Shopify** (recommandé) :
   1. sur la fiche produit de l'admin, choisissez une **Catégorie** précise
      (ex. « Sacs à dos ») ;
   2. dans la carte **Variantes**, modifiez l'option *Couleur* et reliez-la au
      métachamp de catégorie **Couleur** proposé par Shopify ;
   3. pour chaque valeur, choisissez une couleur ou une image (motif, matière).
2. **Table de secours du thème** : *Paramètres du thème > ★ Premium – Variantes
   > Couleurs de secours*, une ligne par couleur au format `Nom:#code` :

   ```text
   Noir:#111111
   Vert sauge:#7d9a87
   Sable:#d6c3a3
   ```

   Le nom doit être écrit exactement comme la valeur de l'option (majuscules
   et accents compris).
3. Sinon, la valeur s'affiche en bouton texte, comme une taille.

---

## Récapitulatif : ce qu'il faut faire

1. Créer `custom.delai_livraison` (5 minutes), puis le remplir sur vos produits
   dont le délai diffère du délai par défaut.
2. (Facultatif) Créer `custom.badge`.
3. Installer votre app d'avis et vérifier sur un produit que `reviews.rating`
   et `reviews.rating_count` sont remplis.
4. Relier l'option *Couleur* de vos produits au métachamp de catégorie Shopify,
   ou compléter la table de secours.
