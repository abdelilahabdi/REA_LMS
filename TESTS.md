# Tests du Brief 3

Exécuter `npm test` pour les tests Vitest et React Testing Library avec MSW. Les handlers de `src/test` simulent les réponses HTTP. Chaque test crée sa session et son cache. Pour générer le rapport HTML, exécuter `npm run test:coverage` puis ouvrir `coverage/index.html`.

Pour montrer le rollback en soutenance, lancer `npm test -- src/test/learner.test.jsx -t optimiste`. Le test retarde la réponse, vérifie la progression immédiate et le verrouillage, simule un 403 et vérifie la restauration avant le rechargement.

La recette Edge avec API locale et base temporaire a vérifié la publication, l’inscription, le téléchargement du fichier original, la progression à 100 % après F5, le suivi formateur et le contrôle des rôles.

# Recette du Brief 2

Vérifications du 24 décembre 2026 sur Edge, avec Vite, l’API Express locale et une base MongoDB temporaire distincte des données de démonstration. Les comptes, les cours et les fichiers des essais ont été créés dans cet environnement puis nettoyés.

| Scénario | Manipulation | Résultat observé |
| --- | --- | --- |
| Studio formateur | Créer un cours, modifier son titre, ajouter les modules 2 puis 1, publier et filtrer | Modules affichés dans l’ordre 1 puis 2. Cours visible dans le filtre publié. |
| Ressources | Ajouter deux articles et téléverser un PNG puis, dans un second essai, un PDF | PDF accepté avec HTTP 201. PNG et PDF téléchargés avec des octets identiques aux originaux. |
| Catalogue | Combiner mot-clé, catégorie, niveau et tri par popularité, ouvrir la fiche, actualiser | Fiche publique retrouvée avec prérequis et titres. Texte privé absent de la page. |
| URL incorrecte | Ouvrir /courses/id-inexistant | HTTP 400 traité et message lisible. |
| Inscription | Depuis la fiche publique, se connecter et s’inscrire, puis soumettre une seconde demande | Retour à la fiche, lecteur accessible et doublon refusé avec HTTP 409. |
| Verrouillage | Avant la fin du chapitre 1, ouvrir l’URL du chapitre 2 et demander ses ressources ou sa validation | Élément désactivé, message de verrouillage sur l’URL, refus HTTP 403 des deux appels directs. |
| Progression | Valider les deux ressources du chapitre 1 puis terminer ce chapitre | Accès au chapitre 2, contenu visible après F5. |
| Fin de cours | Terminer le dernier article et le chapitre 2, ouvrir le tableau de bord puis actualiser | 100 % affiché après F5. Relecture possible depuis le tableau de bord. |
| Petit écran | Ouvrir le lecteur à 375 px | Aucune barre de défilement horizontale sur la page testée. |
| Contrôle par rôle | Ouvrir /trainer/courses avec un compte learner | Page 403, puis déconnexion et reconnexion possibles. |
| Suivi | Revenir avec le compte trainer après validation | Le tableau des inscrits affiche 100 %. |
| Admin | Se connecter comme admin et accéder à /admin/users | Profil administrateur chargé. |

Les trois suites ciblées du backend (progress, enrollment et role) ont réussi les 29 tests. Pour les relancer, configurer MONGO_TEST_URI sur une instance de test dédiée et exécuter dans le backend :

```sh
npm test -- --runTestsByPath tests/progress.test.js tests/enrollment.test.js tests/role.test.js
```

Vérifications du frontend :

```sh
npm run lint
npm run build
```

## Historique des tests du socle initial

Les mentions « À vérifier » ci-dessous concernent la recette historique du socle initial.

| Scénario | Résultat attendu | État |
|---|---|---|
| Login Admin | Espace Admin et profil serveur | Validé |
| Login Learner | Espace Learner sans menu Admin | Validé |
| Login Trainer | Accès au studio | Validé |
| Mauvais mot de passe | 401, aucune session créée | À vérifier |
| Déconnexion | Retour au login | Validé |
| Token expiré | 401, retour au login avec message | Validé |
| Utilisateurs : chargement et filtres | Liste réelle, filtrage local | Validé |
| Création d'un learner | Compte persisté et visible | Validé |
| Modification d'un learner | Modification conservée après rechargement | Validé |
| Email déjà utilisé | 409, formulaire conservé | Validé |
| Learner : GET /api/users | 403 sans données administratives | Validé |
| Sans token : GET /api/users | 401 | À vérifier |
| Learner : GET /api/admin/courses | 403 | À vérifier |
| Learner : mutations Admin utilisateurs et cours | 403, aucune modification | À vérifier |
| Catalogue Admin : chargement et filtres | Toutes les publications, filtres combinés | Validé |
| Création d'un cours | 201, statut draft | Validé |
| Modification d'un cours | Modification persistée | Validé |
| Publication d'un cours | Statut published confirmé | Validé |
| Annulation de l'archivage | Aucun changement | Validé |
| Confirmation de l'archivage | Statut archived confirmé | Validé |
| Formulaire cours vide | Erreurs, aucune création | Validé |
| Erreur réseau pendant la sauvegarde d'un cours | Saisie conservée, aucun faux succès | À vérifier |
| Payload invalide envoyé directement à l'API | 400 | À vérifier |
| ID valide mais inexistant | 404 | À vérifier |
| Mes cours : compte inscrit | Inscription réelle affichée | Validé |
| Mes cours : nouveau learner sans inscription | Message de liste vide | À vérifier |
| Login d'un compte suspendu | 403, aucune session créée | À vérifier |
| Suspension après login, puis requête avec ancien JWT | 403, session conservée, données effacées de la vue | À vérifier |
| Réactivation avec JWT encore valide | Chargement à nouveau autorisé | À vérifier |
| Affichage à 375 px | Aucun débordement horizontal | À vérifier |
| Navigation clavier | Focus visible et contrôles accessibles | À vérifier |
| AppShell après extraction | Login, espaces et logout fonctionnent | À vérifier |
| npm run build après les derniers changements | Compilation réussie | Validé |

## Preuves

Ajouter les captures dans docs/screenshots/.
Pour le refus 403, montrer la méthode, l'URL et le statut,
sans afficher le token ni les identifiants secrets.

Pour chaque échec, noter :
- action effectuée ;
- résultat observé ;
- correction ;
- résultat du nouveau test.
