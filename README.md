# Annoter Soundslice

Favori (bookmarklet) qui ajoute des annotations à main levée sur les partitions
MusicXML de [Soundslice](https://www.soundslice.com). Les annotations sont accrochées
à la musique (mesure, notes, portée) et suivent les changements de mise en page :
zoom, largeur, « Adapté à l'écran », sauts de portée.

Fonctionnement inspiré de forScore : un mode lecture et un mode annotation, un doigt
qui dessine, deux doigts pour la loupe, Apple Pencil pour annoter directement.

## Palettes

La palette est décrite dans `PALETTES` (src/annot-ss3.js) : une liste de commandes
rangées en rangées (grand écran) ou en une ligne défilante (téléphone). Les commandes
sont définies une seule fois dans `CTL_DEF`. Palette disponible : **forScore**
(préréglages de dessin, symboles, formes, règle, sélection, texte, gomme, effacer,
annuler/rétablir, calques). D'autres palettes (Piascore, Newzik, personnalisée…)
peuvent s'ajouter sans toucher aux outils.

## Installation

Créez un favori et remplacez son adresse par ce code. Il ne change jamais : il charge
à chaque utilisation la dernière version de `ss3.min.js` depuis ce dépôt.

```
javascript:(async()=>{if(window.__ssAnn3){window.__ssAnn3.toggle();return}const t=Date.now(),U=['https://universalix.github.io/soundslice-annotations/ss3.min.js?t='+t,'https://raw.githubusercontent.com/universalix/soundslice-annotations/main/ss3.min.js?t='+t,'https://cdn.jsdelivr.net/gh/universalix/soundslice-annotations@main/ss3.min.js'];let m='';for(const u of U){try{const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);(0,eval)(await r.text());return}catch(e){m+=(m?', ':'')+e.message}}alert('Annoter Soundslice : impossible de charger le code ('+m+')')})()
```

Le favori essaie trois sources dans l'ordre : GitHub Pages, puis raw.githubusercontent.com
(qui peut refuser avec « HTTP 429 » quand on charge trop souvent depuis la même connexion),
puis le CDN jsDelivr (dont la copie peut avoir quelques heures de retard).

Sur iPhone et iPad, utilisez Safari : Brave sur iOS n'exécute pas les favoris
`javascript:`.

## Données

Les annotations restent dans le navigateur (localStorage de soundslice.com), une
entrée par partition. Le menu « … » permet de les exporter et de les importer.

## Fichiers

- `src/annot-ss3.js` : code source.
- `ss3.min.js` : version compacte chargée par le favori (`./build.sh` la reconstruit).

## Crédits

- Tampons musicaux : police « soundslice » déjà chargée par la page Soundslice
  (norme SMuFL) — elle n'est ni copiée ni redistribuée ici.
- Icônes des collections Symboles, Personnes et Multimédia : [Ionicons](https://ionic.io/ionicons),
  licence MIT.
