---
title: PixAppLayout
---

# PixAppLayout

`PixAppLayout` pose la structure d'une application Pix : un bandeau en haut, la
navigation à gauche, le contenu au centre et un pied de page. Il gère les
positions et les décalages, notamment celui que provoque l'apparition d'un
bandeau.

Il s'utilise une seule fois, à la racine de l'application.

## Utilisation

```gjs live preview nebulix
import {
  PixAppLayout,
  PixBannerAlert,
  PixNavigation,
  PixNavigationButton,
} from '@1024pix/nebulix-ember';

const layoutTexts = {
  skipToContent: 'Aller au contenu',
  skipToFooter: 'Aller au bas de page',
};

const navigationTexts = {
  openMenu: 'Ouvrir le menu',
  closeMenu: 'Fermer le menu',
  mainNavigation: 'Navigation principale',
  expandNavigation: 'Revenir à la largeur initiale du menu de navigation',
  shrinkNavigation: 'Réduire la largeur du menu de navigation',
};

<template>
  <PixAppLayout @variant="orga" @texts={{layoutTexts}}>
    <:banner>
      <PixBannerAlert @type="information">
        Une maintenance est prévue samedi de 8 h à 10 h.
      </PixBannerAlert>
    </:banner>

    <:navigation>
      <PixNavigation @texts={{navigationTexts}}>
        <:brand>Pix Orga</:brand>
        <:navElements>
          <PixNavigationButton @route="index" @icon="users">Participants</PixNavigationButton>
          <PixNavigationButton @route="index" @icon="campaign">Campagnes</PixNavigationButton>
        </:navElements>
        <:footer>
          <PixNavigationButton @route="index" @icon="logout">Se déconnecter</PixNavigationButton>
        </:footer>
      </PixNavigation>
    </:navigation>

    <:header>
      <p>Camille Martin</p>
    </:header>

    <:main>
      <h1>Campagnes</h1>
      <p>Le contenu de la page vient ici.</p>
    </:main>

    <:footer>
      <p>Pix — Service public d'évaluation des compétences numériques</p>
    </:footer>
  </PixAppLayout>
</template>
```

Les cinq blocs sont indépendants : n'ajoutez pas `:banner`, `:header` ou `:footer` si vous
n'en avez pas l'usage.

`:main` doit contenir le `<h1>` de la page. Le composant ne produit aucun
titre : la hiérarchie reste entièrement à votre charge.

`:header` accueille l'en-tête de la page : compte de l'utilisateur, actions
communes à toutes les pages. Ne le placez pas dans `:main` : les lecteurs d'écran ne
l'annonceraient plus comme l'en-tête, et le lien « aller au contenu » mènerait avant lui.

En revanche, le composant fournit déjà les balises `<aside>`, `<header>`, `<main>` et
`<footer>` : n'en ajoutez pas dans les blocs `:navigation`, `:header`, `:main` et
`:footer`. Les deux dernières portent les identifiants `main` et `footer`, qui doivent
rester uniques dans la page. `<aside>`, `<header>` et `<footer>` ne sont ajoutées à la
page que si leur bloc est fourni.

## Liens d'évitement

Le composant commence par deux liens qui permettent, au clavier, de passer
directement au contenu ou au pied de page. Ils n'apparaissent qu'au focus : pour
les voir, appuyez sur Tab en arrivant sur la page. N'en ajoutez pas d'autres.

`@texts` fournit leurs libellés (`skipToContent`, `skipToFooter`). Il est
**obligatoire** : un lien sans libellé n'est pas affiché. Le lien vers le pied de
page disparaît aussi avec `@hideFooter` ou sans bloc `:footer`.

## Adapter la mise en page

Quatre arguments ajustent la mise en page selon la page affichée. Ils sont
indépendants et peuvent se combiner.

| Argument       | Effet                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| `@hideNavBar`  | Masque la navigation et centre le contenu, sur 73rem de large au plus.   |
| `@hideHeader`  | N'affiche pas l'en-tête.                                                 |
| `@hideFooter`  | Masque le pied de page.                                                  |
| `@isFullWidth` | Étend le contenu sur toute la largeur disponible, sans marge intérieure. |

Une page de connexion, par exemple, se passe de navigation et de pied de page :

```gjs
<template>
  <PixAppLayout @texts={{texts}} @hideNavBar={{true}} @hideFooter={{true}} @isFullWidth={{true}}>
    <:main>
      <h1>Connexion</h1>
    </:main>
  </PixAppLayout>
</template>
```

## Variantes

`@variant` accorde la mise en page aux couleurs de l'application : `primary`,
`orga`, `certif`, `admin`, `modulix` ou `primary-light`.

`admin` a un effet supplémentaire : elle active le bouton qui permet de replier
la navigation en une colonne d'icônes.

`primary-light` donne une navigation claire et étroite, pensée pour un parcours
par étapes : elle met en forme l'argument `@step` de `PixNavigationButton`. Passez
aussi `@iconOnly` à chaque entrée : la navigation est trop étroite pour les
libellés, qui seraient coupés.

## API Docs

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/navigation/pix-app-layout'
  @name='PixAppLayoutSignature'
/>
```
