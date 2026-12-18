# LX Premium : thème Shopify (base Dawn)

Thème Online Store 2.0 haut de gamme pour une boutique française, construit sur
[Dawn](https://github.com/Shopify/dawn) 16.2.0. Toutes les sections se règlent
dans l'éditeur de thème, sans code. JavaScript léger sans jQuery, une feuille de
style par section, chargée seulement là où elle sert.

**Sommaire**
[Fonctionnalités](#fonctionnalités) ·
[Installation](#installation) ·
[Mise en ligne](#mise-en-ligne) ·
[Réglages conseillés](#réglages-conseillés) ·
[Avis clients (Judge.me)](#avis-clients-judgeme) ·
[Produits complémentaires](#produits-complémentaires) ·
[Métachamps](#métachamps) ·
[Performance](#performance) ·
[Points juridiques](#points-juridiques-france) ·
[Structure du code](#structure-du-code) ·
[Limites connues](#limites-connues)

---

## Fonctionnalités

### Page d'accueil

| Section (nom dans l'éditeur) | Ce qu'elle fait |
| --- | --- |
| **LX – Bandeau défilant** | Messages qui défilent en haut du site (CSS pur), bouton pause accessible |
| **LX – Hero** | Grande bannière : titre, sous-titre, boutons, image ou vidéo, version mobile dédiée (image et titre) |
| **LX – Réassurance** | Livraison, retours 14 jours, paiement sécurisé, service client : icônes + textes |
| **LX – Best-sellers** | Grille liée à une collection ou à une sélection, ajout rapide au panier, carrousel sur mobile |
| **LX – Problème → solution** | Image + liste « avant / après », appel à l'action |
| **LX – Avis clients** | Avis saisis à la main ou widget Judge.me, note globale, mention de transparence |
| **LX – Comparatif** | Tableau « Nous vs les autres » accessible |
| **LX – FAQ** | Accordéon, données structurées FAQPage pour Google |

### Fiche produit (**LX – Fiche produit**)

- Galerie : glisser au doigt sur mobile, miniatures, zoom au survol, visionneuse plein écran (double touche pour zoomer), photo de la couleur choisie affichée automatiquement.
- Variantes : pastilles pour les couleurs, boutons pour les tailles, options épuisées barrées, guide des tailles en fenêtre.
- Prix barré (prix comparé Shopify) + badge « −33 % » + « Vous économisez ».
- Livraison estimée : « Livraison estimée entre le lun. 28 déc. et le lun. 4 janv. », jours fériés français et heure limite gérés, compte à rebours avant l'heure limite.
- Stock réel (« Plus que 4 en stock »), réassurance, onglets Description / Livraison / Retours.
- Barre d'ajout au panier fixe en bas de l'écran sur mobile.
- **LX – Compléments** : produits « souvent achetés ensemble » (recommandations Shopify).
- **LX – Fil d'Ariane** : Accueil › Collection › Produit.

### Panier

- Tiroir latéral qui s'ouvre à l'ajout, sans recharger la page.
- Barre « Plus que 10,10 € pour profiter de la livraison offerte », qui passe au vert une fois le seuil atteint (aussi sur la page panier).
- Un produit suggéré au-dessus du total : celui que vous choisissez, sinon une recommandation Shopify.

### Qualité

- **SEO** : données structurées Product (prix par variante, livraison, retours, note), Organization, BreadcrumbList, FAQPage ; balises de partage réseaux sociaux ; recherche interne non indexée.
- **Accessibilité** : contrastes AA (la couleur des textes d'accent est assombrie automatiquement si besoin), contour de focus visible, navigation au clavier, composants ARIA (onglets, carrousels, fenêtres), animations coupées si le visiteur le demande.
- **Performance** : images responsives (`srcset`) chargées au défilement, scripts différés, aucune bibliothèque externe.

---

## Installation

### Option A : connexion GitHub (recommandée, déjà en place)

1. Admin Shopify > **Boutique en ligne** > **Thèmes** > **Ajouter un thème** > **Connecter depuis GitHub**.
2. Choisissez le dépôt `lx-shopify-theme`, branche `main`.
3. Le thème apparaît dans la bibliothèque sous le nom **lx-shopify-theme/main**.

La synchronisation va **dans les deux sens** : chaque modification faite dans
l'éditeur de thème crée un commit sur GitHub, et chaque commit poussé sur `main`
met à jour le thème. Les modifications de code doivent donc toujours partir de la
dernière version :

```bash
git pull --rebase origin main   # récupère les réglages faits dans l'éditeur
# … modifications …
git push origin main
```

### Option B : Shopify CLI (développement en local)

Prérequis : Node.js 18 ou plus.

```bash
npm install -g @shopify/cli@latest

# Aperçu en direct avec rechargement automatique (thème temporaire de développement)
shopify theme dev --store votre-boutique.myshopify.com

# Vérification du code (doit afficher 0 erreur)
shopify theme check

# Envoi vers un NOUVEAU thème non publié
shopify theme push --unpublished --store votre-boutique.myshopify.com
```

> Si le thème est connecté à GitHub, ne faites pas de `shopify theme push` vers
> ce thème-là : passez par Git, sinon les deux versions divergent.

---

## Mise en ligne

1. Dans **Thèmes**, sur **lx-shopify-theme/main** : **Personnaliser**, puis faites les
   [réglages conseillés](#réglages-conseillés).
2. **Aperçu** : testez sur mobile un parcours complet (accueil → fiche produit →
   ajout au panier → tiroir → paiement).
3. Vérifiez la cohérence avec l'admin (voir encadré ci-dessous).
4. **Actions** > **Publier**. L'ancien thème reste dans la bibliothèque et peut
   être republié en un clic.

> **À aligner avec l'admin avant de publier**
> - Le seuil de livraison offerte du thème = votre tarif « gratuit à partir de »
>   dans **Paramètres** > **Expédition et livraison**.
> - Le délai de retour du thème = vos CGV et votre page Politique de remboursement.
> - Les textes de réassurance (« Retours gratuits sous 14 jours »…) = la réalité.
> - La section **Avis clients** et la mention « +2 000 clients satisfaits » du hero
>   sont **masquées** (contenu de démonstration). Réactivez-les dans l'éditeur
>   (icône œil) uniquement avec de vrais avis, par exemple via Judge.me.
>   Afficher de faux avis est interdit (art. L111-7-2 du Code de la consommation).
> - La section **Best-sellers** reste invisible tant que sa collection est vide.

---

## Réglages conseillés

*Personnaliser* > icône engrenage (**Paramètres du thème**).

### ★ Premium – Style

| Réglage | Conseil |
| --- | --- |
| Couleur d'accent | Une seule couleur de marque, assez soutenue (vert profond, bleu nuit, terracotta). Le thème calcule tout seul une version assez foncée pour les textes et choisit le blanc ou le noir sur les boutons |
| Appliquer l'accent aux boutons Dawn | Activé, pour des boutons homogènes partout |
| Arrondi | 8 à 14 px pour un rendu doux et premium ; 0 pour un style plus éditorial |
| Forme des boutons | « Pilule » avec un arrondi ≥ 8 px ; « Carré » avec un arrondi de 0 |
| Interlettrage des titres | −1 à −3 |
| Micro-animations | Activées (coupées automatiquement pour les visiteurs qui le demandent) |

### Typographie (réglage Dawn *Typographie*)

Une police à empattements pour les titres et une sans empattements pour le
texte donnent un rendu premium. Exemples d'associations, à choisir dans la
bibliothèque de polices Shopify selon disponibilité : *Playfair Display* + *Work
Sans*, *Cormorant* + *DM Sans*, *Lora* + *Assistant*. Gardez la taille du texte
courant à 100 % ou plus pour la lisibilité sur mobile.

### ★ Premium – Livraison

| Réglage | Valeur à l'installation | Conseil |
| --- | --- | --- |
| Seuil de livraison offerte | 65 € | Identique au tarif Shopify. 0 = barre masquée |
| Prix de la livraison standard | 7.99 | Sert uniquement aux données Google |
| Délai par défaut | 5-9 | Délai réel fournisseur + transport, en jours ouvrés |
| Heure limite | 14 h | L'heure à laquelle vous (ou votre fournisseur) cessez de traiter les commandes du jour |
| Jours fériés français | Activé | |
| Délai de retour | 14 jours | 14 jours minimum légal (rétractation) |

### ★ Premium – Panier

Choisissez le **Produit proposé** : un accessoire peu cher et universel
(10–25 % du panier moyen) convertit le mieux. Laissez « Sinon, proposer une
recommandation Shopify » activé pour couvrir le cas où il est déjà dans le panier.
Le panier est en mode **Tiroir** par défaut (réglage Dawn *Panier*).

### ★ Premium – Variantes

Voir [METAFIELDS.md § 4](METAFIELDS.md#4-pastilles-de-couleur-des-variantes).

### ★ Premium – SEO

Remplissez la raison sociale, l'e-mail du service client, les pays de livraison
(codes ISO séparés par des virgules : `FR, BE, LU`) et les frais de retour.
Pensez aussi à :

- **Préférences** de la boutique : titre et méta-description de la page d'accueil,
  image de partage sur les réseaux sociaux ;
- chaque produit : section *Référencement* (titre ≤ 60 caractères, description ≤ 155) ;
- texte alternatif de chaque image produit (décrit ce qu'on voit).

### Images

| Emplacement | Taille conseillée |
| --- | --- |
| Hero ordinateur | 2400 × 1200 px (paysage), sujet centré |
| Hero mobile | 1080 × 1350 px (portrait) |
| Photos produit | 2048 × 2048 px, même format pour toutes les photos d'un produit |
| Logo | PNG ou SVG transparent, 400 px de large minimum |

---

## Avis clients (Judge.me)

1. Installez l'app **Judge.me Product Reviews** depuis le Shopify App Store.
2. **Fiche produit** : *Personnaliser* > modèle *Produits* > **Ajouter une section**
   > onglet *Apps* > widget d'avis Judge.me, placé sous la fiche produit.
   Le bloc **Note** de la fiche renvoie vers ce widget (ancre
   `#judgeme_product_reviews`, modifiable dans le bloc).
3. **Page d'accueil**, section **LX – Avis clients** :
   - soit vous gardez les avis saisis à la main (réels uniquement) ;
   - soit vous ajoutez un bloc d'application Judge.me (carrousel) dans la section ;
   - l'option « Utiliser la note et le nombre d'avis Judge.me » remplace la note
     saisie par la note réelle de la boutique quand Judge.me la fournit.
4. **Étoiles sur les cartes et fiches** : elles s'affichent dès que les métachamps
   `reviews.rating` et `reviews.rating_count` sont remplis (voir
   [METAFIELDS.md § 3](METAFIELDS.md#3-reviewsrating-et-reviewsrating_count)).
5. **Google** : si l'option « rich snippets » de Judge.me est active, décochez
   *★ Premium – SEO > Envoyer la note moyenne à Google* pour éviter un doublon.

---

## Produits complémentaires

La section **LX – Compléments** (fiche produit) et la suggestion automatique du
panier utilisent les recommandations Shopify.

- **Complémentaires** (« souvent achetés avec ») : à définir vous-même dans l'app
  gratuite **Shopify Search & Discovery** > *Recommandations*. Produit par produit,
  choisissez jusqu'à 10 compléments.
- **Similaires** : calculés automatiquement par Shopify (il lui faut quelques
  jours d'historique de commandes et de navigation).

Par défaut, le thème montre les complémentaires, sinon les similaires. Si aucun
produit n'est trouvé, la section disparaît.

---

## Métachamps

Voir **[METAFIELDS.md](METAFIELDS.md)** : délai de livraison par produit
(`custom.delai_livraison`, à créer), badge (`custom.badge`), notes d'avis,
pastilles de couleur.

---

## Performance

Objectif : score PageSpeed mobile > 85. Le thème fait sa part (scripts LX :
11 Ko compressés au total, chargés seulement sur les pages qui en ont besoin ;
images au défilement ; vidéo du hero chargée après l'affichage et jamais sur
mobile en mode économie de données). Le reste dépend de vous :

- **Applications** : chaque app ajoute ses scripts sur toutes les pages. Gardez
  uniquement celles qui rapportent ; désinstallez proprement celles que vous
  n'utilisez plus.
- **Vidéo du hero** : MP4 de moins de 3 Mo, 10–15 s, sans son, avec une image de
  couverture. Sur mobile, préférez une image.
- **Images** : JPG ou WebP, 2048 px maximum, compressées (Shopify génère
  ensuite toutes les tailles).
- Mesurez sur [PageSpeed Insights](https://pagespeed.web.dev/) avec l'adresse
  publique de la boutique, une fois le mot de passe retiré, et sur la page
  d'accueil **et** une fiche produit.

---

## Points juridiques (France)

Rappels liés aux fonctions du thème. Ce n'est pas un conseil juridique : faites
valider vos CGV et pratiques par un professionnel.

| Fonction | Règle à respecter |
| --- | --- |
| Prix barré, badge « −33 % » | Le prix barré doit être le **prix le plus bas pratiqué dans les 30 jours** précédant la réduction (art. L112-1-1 C. conso, directive Omnibus). Renseignez le *prix avant réduction* Shopify en conséquence |
| Avis clients | Indiquer si et comment les avis sont contrôlés (art. L111-7-2 C. conso) : c'est le rôle de la mention de transparence de la section avis. Jamais d'avis inventés |
| Comparatif « Nous vs les autres » | Publicité comparative licite seulement si elle est objective, vérifiable et compare des produits répondant aux mêmes besoins (art. L122-1 C. conso) |
| Délai de livraison, compte à rebours, stock faible | Doivent refléter la réalité : un faux délai ou une fausse urgence est une pratique commerciale trompeuse (art. L121-2 C. conso). Le stock affiché vient de l'inventaire réel Shopify |
| Retours | Droit de rétractation de 14 jours minimum (art. L221-18 C. conso) |
| Pages obligatoires | Mentions légales, CGV, politique de confidentialité, politique de remboursement, informations de livraison (*Paramètres* > *Politiques*) |
| Cookies | Activez la bannière de consentement Shopify (*Paramètres* > *Confidentialité des clients*) |

---

## Structure du code

Tous les fichiers ajoutés sont préfixés `lx-`. Dans les fichiers Liquid de Dawn,
chaque modification est signalée par un commentaire `LX :` (les fichiers JSON
n'acceptent pas de commentaires).

Fichiers Dawn modifiés, à reprendre à la main lors d'une mise à jour de Dawn :
`layout/theme.liquid`, `sections/header.liquid`, `sections/main-cart-footer.liquid`,
`snippets/cart-drawer.liquid`, `snippets/meta-tags.liquid`,
`config/settings_schema.json`, `config/settings_data.json`, `locales/fr.json`,
`locales/en.default.json`, `sections/header-group.json` et les modèles
`templates/*.json`.

```text
assets/
  lx-base.css               Fondations : conteneurs, titres, boutons, badges, prix, étoiles, fil d'Ariane
  lx-<section>.css          Une feuille par section (hero, faq, main-product, cart…)
  lx-<composant>.js         Composants web (custom elements) sans dépendance
config/settings_schema.json Groupes « ★ Premium – … »
layout/theme.liquid         Variables de design, CSS/JS globaux, balises robots
locales/fr.json             Textes de la vitrine (clés « lx.* »), en.default.json pour l'anglais
sections/lx-*.liquid        Sections du thème
snippets/
  lx-global-styles.liquid   Variables CSS calculées depuis les réglages (accent, contrastes, arrondis)
  lx-image.liquid           Image responsive centralisée
  lx-product-card.liquid    Carte produit commune
  lx-schema-*.liquid        Données structurées Google
  cart-drawer.liquid        (Dawn) + barre de livraison et upsell
templates/*.json            Modèles avec les sections LX
```

Le moteur de Dawn est réutilisé tel quel (changement de variante, ajout au
panier, tiroir, quantités) : les composants LX s'y branchent par ses
événements et la Section Rendering API, ce qui facilite les mises à jour.

**Conventions** : pas de jQuery ni de bibliothèque ; scripts en `defer` ; une
feuille de style par section ; textes de la vitrine dans `locales/` ; libellés de
l'éditeur en français ; `shopify theme check` doit rester à 0 erreur.

---

## Limites connues

- Le thème a été vérifié avec Theme Check (0 erreur), des pages de test
  (Playwright, audit d'accessibilité axe-core) et un rendu Liquid des données
  structurées, **mais pas encore sur une vraie boutique avec de vrais produits**.
  Testez un parcours d'achat complet avant de publier, et passez une fiche
  produit dans le [test des résultats enrichis de Google](https://search.google.com/test/rich-results).
- Les métachamps de boutique `judgeme.all_reviews_*` n'ont pas été vérifiés
  (repli automatique sur les valeurs saisies).
- Multi-devises : le seuil de livraison offerte est converti avec le taux
  Shopify et arrondi à l'unité ; pour des seuils exacts par pays, utilisez
  Shopify Markets.
- Les libellés de l'éditeur de thème sont en français uniquement.

---

## Crédits et licence

Basé sur [Dawn](https://github.com/Shopify/dawn) © Shopify Inc., sous la licence
reproduite dans [LICENSE.md](LICENSE.md), qui s'applique aussi à ce thème
dérivé : usage limité aux thèmes destinés à Shopify.
