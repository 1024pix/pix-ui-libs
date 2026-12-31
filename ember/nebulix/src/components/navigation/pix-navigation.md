---
title: PixNavigation
---

# PixNavigation

`PixNavigation` est le menu latéral d'une application Pix. Il réunit la marque,
les entrées de navigation et un pied de menu, et se replie en menu burger sur
petit écran.

Il s'installe dans le bloc `:navigation` de `PixAppLayout`, qui fournit la balise
`<aside>`. Si vous l'utilisez seul, placez-le vous-même dans un `<aside>` : sans
lui, les lecteurs d'écran prennent la marque et le pied de menu pour l'en-tête et
le pied de la page.

## Utilisation

```gjs live preview nebulix
import { PixNavigation, PixNavigationButton, PixNavigationSeparator } from '@1024pix/nebulix-ember';

const texts = {
  openMenu: 'Ouvrir le menu',
  closeMenu: 'Fermer le menu',
  mainNavigation: 'Navigation principale',
  expandNavigation: 'Revenir à la largeur initiale du menu de navigation',
  shrinkNavigation: 'Réduire la largeur du menu de navigation',
};

<template>
  <PixNavigation @texts={{texts}}>
    <:brand>Pix Orga</:brand>

    <:navElements>
      <PixNavigationButton @route="index" @icon="users">Participants</PixNavigationButton>
      <PixNavigationButton @route="index" @icon="campaign">Campagnes</PixNavigationButton>
      <PixNavigationSeparator />
      <PixNavigationButton @route="index" @icon="settings">Paramètres</PixNavigationButton>
    </:navElements>

    <:footer>
      <PixNavigationButton @route="index" @icon="logout">Se déconnecter</PixNavigationButton>
    </:footer>
  </PixNavigation>
</template>
```

`@texts` fournit tous les libellés annoncés aux lecteurs d'écran : le nom du
bouton du menu burger ouvert et fermé (`openMenu`, `closeMenu` — le bouton n'a
pas de texte visible), le nom de la navigation elle-même (`mainNavigation`),
et les libellés du bouton pour ouvrir / fermer la (`expandNavigation`, `shrinkNavigation`).
Tous sont **obligatoires**.

## Les entrées

`PixNavigationButton` est une entrée de menu. Avec `@route`, l'entrée
correspondant à la page affichée est mise en avant automatiquement, y compris
pour les lecteurs d'écran (`aria-current`) — vous n'avez pas d'état actif à gérer.

Donnez à chaque entrée un `@icon` : c'est tout ce qui subsiste une fois la
navigation repliée.

`@iconOnly` réduit une entrée à son icône et place son libellé dans une
infobulle, même si la navigation n'est pas repliée. Le libellé reste le nom du
lien pour les lecteurs d'écran, et s'affiche normalement dans le menu mobile.

Dans un parcours par étapes, `@step` situe chaque entrée : `past`, `current` ou
`upcoming`. L'étape en cours reçoit `aria-current="step"`. Avec la variante
`primary-light` de `PixAppLayout`, elle est mise en avant, les étapes passées
sont teintées et les suivantes grisées. Une étape `upcoming` est annoncée comme
un lien désactivé et ignore `@route` ; ne lui donnez pas de `href`. Elle reste
accessible au clavier, pour que son infobulle puisse être lue.

La navigation de `primary-light` est trop étroite pour les libellés : ajoutez
`@iconOnly` à ses entrées.

`PixNavigationSeparator` trace un filet entre deux familles d'entrées. Il n'a
aucun argument.

Sur mobile, le menu se referme de lui-même à chaque changement de page, ou avec la
touche Échap. Tant qu'il est ouvert, la touche Tab ne parcourt que le menu et son
bouton. À la fermeture, le focus revient sur ce bouton, sauf si vous l'avez déjà placé
dans la page.

## Navigation repliable

Par défaut, le bouton de repli n'apparaît que si le service
`shrinkNavigationService` l'autorise — ce qu'active `PixAppLayout` avec
`@variant="admin"`. `@displayShrunkNavigationButton` prend le pas sur ce
réglage : `true` affiche le bouton, `false` le masque. Une fois
replié, le menu ne montre plus que les icônes, chacune accompagnée d'une
infobulle au survol et au focus.

## API Docs

### PixNavigation

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/navigation/pix-navigation'
  @name='PixNavigationSignature'
/>
```

### PixNavigationButton

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/navigation/pix-navigation-button'
  @name='PixNavigationButtonSignature'
/>
```

### PixNavigationSeparator

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/navigation/pix-navigation-separator'
  @name='PixNavigationSeparatorSignature'
/>
```
