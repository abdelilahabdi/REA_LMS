# EduLearn LMS · Sprint 3, Brief 2

Application React 19, Vite et React Router 6. Le catalogue est public. Chaque compte retrouve son espace après connexion.

## Démarrage local

Utiliser le backend **fondations_API_LMS** avec les routes `player`, `builder` et le téléchargement protégé de cette livraison. Node 25 et MongoDB 7 ont servi à la vérification locale.

Dans le dossier du backend, configurer le fichier local `.env` avec `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` et `PORT`. La base de développement locale est `mongodb://127.0.0.1:27018/lms_frontend_dev` et le port HTTP est 3000. Démarrer Docker Desktop puis exécuter dans ce dossier :

```sh
npm ci
docker compose up -d mongo
npm start
```

Le compte formateur de démonstration est `trainer.demo@lms.local`. Les deux autres rôles utilisent `learner.demo@lms.local` et `admin.demo@lms.local`. Les mots de passe sont propres à la base. Réserver `npm run seed` à une base de démonstration neuve, car il réinitialise les cours de démo et les mots de passe.

Dans le dépôt frontend, copier `.env.example` vers `.env` si nécessaire, puis exécuter :

```sh
npm ci
npm run dev -- --port 5173 --strictPort
```

Ouvrir http://localhost:5173. Vite relaie `/api` vers le serveur local. Pour un déploiement, configurer un proxy équivalent ou une origine autorisée dans `VITE_API_URL`. Servir `index.html` pour les URL de navigation React, y compris après actualisation.

## Navigation et contrôle des accès

| Adresse | Accès | Résultat |
| --- | --- | --- |
| `/`, `/courses`, `/courses/:courseId` | Public | Sélection populaire, catalogue filtrable, programme public et inscription |
| `/login` | Visiteur | Retour à l’URL demandée ou à l’espace du rôle |
| `/dashboard` | Learner | Inscriptions et progression |
| `/learn/:courseId` | Inscrit | Reprise au premier module ouvert ou relecture du cours |
| `/learn/:courseId/modules/:moduleId` | Inscrit | Module choisi, ressources et validation |
| `/trainer/courses` | Trainer | Filtrage, création, modification, publication et archivage |
| `/trainer/courses/:courseId/builder` | Propriétaire | Modules, ordre, articles, liens, vidéos et fichiers |
| `/trainer/courses/:courseId/learners` | Propriétaire | Date d’inscription et progression des participants |
| `/admin`, `/admin/users`, `/admin/courses` | Admin | Administration existante |
| `/unauthorized`, autre URL | Public | Accès refusé (403) ou page introuvable (404) |

`AppRouter` imbrique les layouts avec `Outlet`. `ProtectedRoute` contrôle la session et le rôle. Le backend vérifie à nouveau chaque accès privé. La navigation vers un module verrouillé affiche une explication et permet de reprendre le cours au bon endroit.

## État et requêtes

- `AuthProvider` expose via `AuthContext` et `useAuth` le profil, le token, les états de restauration et les actions de session. Le token reste dans `sessionStorage`. Après F5, le profil est vérifié avant de rendre les routes. Un 401 de session entraîne la suppression du token.
- `src/services/api.js` utilise `fetch`. Les appels authentifiés envoient `Authorization: Bearer <token>`. Le navigateur produit l’en-tête multipart et sa frontière pour `FormData`.
- `useCourseData` suit les filtres de l’URL. `useFetch` charge les vues du lecteur et du studio. Les effets annulent les requêtes obsolètes avec `AbortController`. `useAction` bloque les envois concurrents du même formulaire et permet de recharger la vue après confirmation.
- Le serveur fournit les états `accessible`, `in_progress`, `completed`, `locked`. Après chaque consultation ou fin de module, le lecteur recharge le programme et le pourcentage. Le calcul utilise les ressources consultées et modules terminés rapportés au total publié.

## Contrat pédagogique

Les chemins ci-dessous commencent par `/api`. Les réponses JSON de succès enveloppent généralement le résultat dans `data`.

| Méthode | Chemin | Données et règles |
| --- | --- | --- |
| GET | /courses | Filtres category, level, keyword et sortBy (createdAt, publishedAt, popularity). Popularité calculée sur les inscriptions actives et terminées. |
| GET | /courses/:id | Formateur, prérequis, objectifs, modules publiés ordonnés, titres des ressources. Le contenu privé reste sur les routes protégées. |
| POST | /courses/:id/enroll | 201 et enrollment, 409 en cas de doublon |
| GET | /enrollments/me | Tableau direct avec course, status et progress |
| GET | /courses/:id/player | course, modules, état par module, indicateurs de consultation et progress.percentage |
| GET | /modules/:id/resources | Contenus autorisés du module, 403 si verrouillé |
| GET | /modules/:id/resources/:resourceId/file | Fichier réservé au propriétaire et aux apprenants autorisés |
| POST | /modules/:resourceId/consult | Consultation enregistrée ou déjà existante |
| POST | /modules/:moduleId/complete | Validation après les ressources et les éventuels prérequis du serveur |
| GET | /trainer/courses?status=draft | Cours du formateur, filtre facultatif draft, published ou archived |
| POST, PUT | /courses, /courses/:id | title, description, category, level, estimatedDuration, objectives, prerequisites |
| PATCH, DELETE | /courses/:id/:status, /courses/:id | Changement de statut, suppression d’un cours vide |
| GET | /courses/:id/builder | Cours du formateur et programme complet, brouillons inclus |
| POST, PUT | /courses/:id/modules, /courses/modules/:moduleId | title, description, estimatedDuration, order positif unique et status. Utiliser une position libre pour déplacer un module. |
| POST | /modules/:id/resources | title, order, type et text pour un article ou url HTTP(S) pour une vidéo ou un lien |
| POST | /modules/:id/resources/upload | FormData avec file, title et order. PDF, JPEG ou PNG de 5 Mo maximum. Réponse 201. |
| GET | /trainer/courses/:id/learners | Inscriptions avec learner, createdAt et progress |

Voir [le plan de tests](TESTS.md) pour les résultats et [le backlog](docs/brief-2-jira.csv) pour les critères d’acceptation.

### Administration des utilisateurs

- Chargement de la liste réelle.
- Filtres locaux combinés par rôle et statut.
- Sélection et affichage des détails.
- Création et modification des comptes learner.
- Activation et suspension des apprenants.
- Comptes admin et trainer consultables, mais non modifiables
  via ces routes.
- Aucun mot de passe renvoyé dans les listes ou réponses de mutation.

### Administration des cours

- Liste des cours draft, published et archived.
- Filtres locaux combinés par catégorie et statut.
- Création en brouillon avec attribution à un formateur actif.
- Modification des informations.
- Publication, retour en brouillon et archivage avec confirmation.
- Mise à jour de l'interface à partir de la réponse du serveur.

## Authentification et administration

Toutes les routes protégées reçoivent :

```text
Authorization: Bearer <token>
```

| Méthode | Route | Accès | Réponse de succès |
|---|---|---|---|
| POST | /api/auth/login | Public | data.token et data.user |
| GET | /api/auth/me | Authentifié | data : profil |
| GET | /api/courses | Public | count et data : cours publiés |
| GET | /api/enrollments/me | Authentifié | Tableau direct des inscriptions |
| GET | /api/users | Admin | count et data : utilisateurs |
| POST | /api/users | Admin | 201, data : apprenant créé |
| PUT | /api/users/:id | Admin, cible learner | data : apprenant modifié |
| GET | /api/admin/courses | Admin | count et data : cours |
| POST | /api/admin/courses | Admin | 201, data : cours créé |
| PUT | /api/admin/courses/:id | Admin | data : cours modifié |
| PATCH | /api/admin/courses/:id/status | Admin | data : cours avec son statut |

### Connexion

Corps : email, password.

Le profil complet, notamment name, est récupéré via /api/auth/me.

### Utilisateurs

Création : name, email, password, status.

Modification : name, email, status.

Le serveur impose le rôle learner lors de la création.
Les champs supplémentaires sont refusés.

### Cours administrateur

Création et modification :

- title : chaîne non vide
- description : chaîne non vide
- objectives : tableau facultatif de chaînes non vides
- level : beginner, intermediate ou advanced
- category : chaîne non vide
- estimatedDuration : nombre supérieur ou égal à 1
- trainer : identifiant d'un utilisateur trainer actif

La création impose status = draft.
Le changement de statut utilise un corps séparé :

```json
{
  "status": "archived"
}
```

Valeurs autorisées : draft, published, archived.

Le titre des cours n'est pas unique dans le modèle actuel.

### Erreurs

| Code | Signification | Comportement attendu |
|---|---|---|
| 400 | Données invalides | Message, saisie conservée |
| 401 | Token absent, invalide ou expiré | Retour au login pour les chargements protégés |
| 403 | Accès interdit | Message « Accès refusé », session conservée |
| 404 | Ressource introuvable | Message d'erreur |
| 409 | Conflit, notamment email déjà utilisé | Formulaire conservé |
| Erreur réseau | API inaccessible | Message, aucune fausse confirmation |

Les champs ordinaires des formulaires sont conservés après un refus.
Le mot de passe est effacé après une tentative d'envoi.

## Sécurité

ProtectedRoute limite le rendu selon le rôle fourni par le serveur.
Les middlewares backend authenticate et authorize protègent les routes.

Masquer un bouton ne constitue pas une preuve de protection backend :
les refus sont également testés avec des requêtes HTTP directes.

La déconnexion efface la session locale. Elle n'invalide pas
le JWT côté serveur.

Le middleware authenticate renforcé vérifie l'existence,
le statut et le rôle actuel du compte en base à chaque requête protégée.
Un compte suspendu reçoit 403, même avec un JWT non expiré.
Après réactivation, ce JWT peut fonctionner jusqu'à son expiration.
