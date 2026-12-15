# Bibliothèques Pix UI

Toutes les bibliothèques pour les applications front-end Pix : système de design, documentation, outils

## Pix Nebulix pour Ember

Système de design Nebulix pour les applications Ember : [README](./ember/nebulix/README.md)

## Ember Testing Library

Ember Testing Library est une solution très légère pour tester les composants Ember : [README](./ember/testing-library/README.md)

## Review app
Sur une PR, une review app est disponible à l'ajout du tag "review-app" \
Elle est déployée sur le cluster pix-production-tools et disponible à cette adresse \
ra-pix-ui-libs-<"numéro de la PR">.pto2ls.pix.digital

## Tests en local
```sh
# Prerequis - plugin docker buildx
brew install docker-buildx
```
```
docker buildx build -t nebulix .
docker run -p 127.0.0.1:80:80 nebulix
```
