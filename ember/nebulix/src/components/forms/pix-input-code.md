---
title: PixInputCode
---

# PixInputCode

`PixInputCode` recueille un code caractère par caractère, une case par
caractère. Le focus avance tout seul à mesure de la saisie, et le collage
répartit le code sur l'ensemble des cases.

Réservez-le aux écrans dont la saisie du code est l'unique objet — une
vérification par e-mail, une double authentification. Au milieu d'un formulaire,
`PixCode` s'intègre mieux.

## Utilisation

```gjs live preview nebulix
import { PixInputCode } from '@1024pix/nebulix-ember';

const texts = {
  legend: 'Saisissez le code reçu par e-mail',
  ariaLabel: 'Chiffre du code',
  explanationOfUse:
    'Déplacez-vous de champ en champ avec la tabulation ou les flèches gauche et droite. Saisissez un chiffre de 1 à 9, ou utilisez les flèches haut et bas pour changer la valeur.',
};

const handleCheckCode = () => {
  // votre action
};

<template><PixInputCode @texts={{texts}} @onAllInputsFilled={{handleCheckCode}} /></template>
```

`@texts` regroupe tous les textes du composant, dans la langue de la page. Ils sont
**obligatoires** : sans `legend` ou `ariaLabel`, le composant lève une erreur.

- `legend` intitule le groupe de cases
- `ariaLabel` nomme chaque case individuellement, complété automatiquement par son
  numéro (« Chiffre du code 3 »)
- `explanationOfUse` explique aux lecteurs d'écran comment remplir le code

`@onAllInputsFilled` est appelée avec le code complet dès que toutes les cases
sont remplies.

## Nombre et nature des caractères

Par défaut, le composant attend **6 chiffres** de 1 à 9 (le zéro n'est pas accepté).

- `@numInputs` change le nombre de
  cases
- `@inputType="text"` permet d'accepter des caractères alphanumériques.

```gjs preview nebulix
import { PixInputCode } from '@1024pix/nebulix-ember';

const texts = {
  legend: 'Code à 4 chiffres',
  ariaLabel: 'Caractère du code',
  explanationOfUse:
    'Déplacez-vous de champ en champ avec la tabulation ou les flèches gauche et droite. Saisissez un chiffre de 1 à 9, ou utilisez les flèches haut et bas pour changer la valeur.',
};

<template><PixInputCode @texts={{texts}} @numInputs={{4}} /></template>
```

## Accessibilité

`@texts.explanationOfUse` explique aux lecteurs d'écran comment naviguer entre les cases
et comment les remplir.

Adaptez-le à `@inputType` : les flèches haut et bas ne changent la valeur que pour un code
numérique.

```gjs preview nebulix
import { PixInputCode } from '@1024pix/nebulix-ember';
import { hash } from '@ember/helper';
import { t } from 'ember-intl';

<template>
  <PixInputCode
    @numInputs={{4}}
    @texts={{hash
      legend=(t "code.legend")
      ariaLabel=(t "code.aria-label")
      explanationOfUse=(t "code.explanation")
    }}
  />
</template>
```

## API Docs

```hbs live
<ComponentSignature
  @package='@1024pix/nebulix-ember'
  @module='declarations/components/forms/pix-input-code'
  @name='PixInputCodeSignature'
/>
```
