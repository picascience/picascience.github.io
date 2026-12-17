# Carnets d'erreurs

Une appli par matière : `apps/erreurs-<matiere>/` avec `index.html` (copie de celui d'une autre matière : changer `data-carnet` et `<title>`), `erreurs.json`, `app.json`, `icon.svg`. Le moteur (ce dossier) est commun : ne pas le dupliquer.

`erreurs.json` :
- `matiere`, `maj` (AAAA-MM-JJ)
- `reflexes` : 5 max, les fautes qui reviennent le plus, à relire avant de rendre une copie
- `chapitres` : `{n, titre, note?}` (`note` = texte affiché si le chapitre est vide)
- `erreurs` : `{id, chapitre, source, vue:[dates], grave:bool, titre, question?, contexte?, faux, juste, pourquoi, reflexe}`
  - même erreur refaite : ajouter la date à `vue`, ne pas créer de doublon
  - ne jamais changer ni réutiliser un `id` (la révision est enregistrée dessus)
- `progres` : `{date, source, avant, apres}`
- `a_reprendre` : `{quoi, quand}` ; retirer ce qui est fait

Textes en HTML simple (`<sup>`, `<sub>`, `<br>`, `&lt;`). Seulement des erreurs vraiment faites.
