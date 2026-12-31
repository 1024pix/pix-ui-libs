---
title: PixIconButton
---

# PixIconButton

`PixIconButton` crée un bouton avec seulement une icône. Utiliser `@iconName`
et `@plainIcon` pour sélectionner l'icône à utiliser.

## Utilisation

```gjs live preview nebulix
import { PixIconButton } from '@1024pix/nebulix-ember';

const texts = { ariaLabel: 'Modifier le profil' };

const modifier = () => {
  // votre action
};

<template><PixIconButton @iconName="edit" @texts={{texts}} @triggerAction={{modifier}} /></template>
```

`@texts.ariaLabel` est **obligatoire** : le bouton n'affiche aucun texte, c'est
donc le seul nom que lisent les lecteurs d'écran. Décrivez l'action — « Modifier
le profil » plutôt que « Crayon ». S'il manque, un avertissement s'affiche dans la
console en développement.

## Tailles

`@size` ajuste le diamètre du bouton. Par défaut : `big`.

```gjs live nebulix
import { PixIconButton } from '@1024pix/nebulix-ember';

const texts = { ariaLabel: 'Supprimer' };
const noop = () => {};

<template>
  <div class="demo-sizes">
    <figure>
      <PixIconButton @iconName="delete" @texts={{texts}} @triggerAction={{noop}} />
      <figcaption>big</figcaption>
    </figure>

    <figure>
      <PixIconButton @iconName="delete" @texts={{texts}} @size="small" @triggerAction={{noop}} />
      <figcaption>small</figcaption>
    </figure>

    <figure>
      <PixIconButton @iconName="delete" @texts={{texts}} @size="xsmall" @triggerAction={{noop}} />
      <figcaption>xsmall</figcaption>
    </figure>
  </div>

  <style>
    .demo-sizes {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      align-items: flex-end;
    }

    .demo-sizes figure {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
      margin: 0;
    }

    .demo-sizes figcaption {
      font-family: monospace;
      font-size: 0.8rem;
      color: var(--pix-neutral-500);
    }
  </style>
</template>
```

## Variantes

`@variant` ajuste l'apparence du bouton. Par défaut, le bouton est neutre, sans bordure.

```gjs live nebulix
import { PixIconButton } from '@1024pix/nebulix-ember';

const texts = { ariaLabel: 'Supprimer' };
const noop = () => {};

<template>
  <div class="demo-variants">
    <figure>
      <PixIconButton @iconName="delete" @texts={{texts}} @triggerAction={{noop}} />
      <figcaption>par défaut</figcaption>
    </figure>

    <figure>
      <PixIconButton
        @iconName="delete"
        @texts={{texts}}
        @variant="secondary"
        @triggerAction={{noop}}
      />
      <figcaption>secondary</figcaption>
    </figure>
  </div>

  <style>
    .demo-variants {
      display: flex;
      flex-wrap: wrap;
      gap: 1.5rem;
      align-items: flex-end;
    }

    .demo-variants figure {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: center;
      margin: 0;
    }

    .demo-variants figcaption {
      font-family: monospace;
      font-size: 0.8rem;
      color: var(--pix-neutral-500);
    }
  </style>
</template>
```

## API Docs

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/actions/pix-icon-button'
  @name='PixIconButtonSignature'
/>
```
