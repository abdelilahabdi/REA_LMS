# Brief 3 — Audit du frontend EduLearn

| Fonctionnalité | Fonctionnement actuel | Évolution prévue |
|---|---|---|
| Session | AuthProvider partage l'utilisateur et le token. Le profil est vérifié après F5. | Migrer vers authSlice et conserver la restauration de session. |
| Mes cours | Dans LearnerLayout, useEffect appelle getMyEnrollments. setEnrollments(result) stocke la réponse dans le composant. | Charger les inscriptions avec useQuery, avec une clé propre à l'utilisateur. |
| Inscription | CourseEnrollment consulte aussi getMyEnrollments pour savoir si le learner est déjà inscrit. | Partager la même query et l'invalider après une inscription réussie. |
| Catalogue | useCourseData charge les cours selon les filtres. | Inclure les filtres dans la query key. |
| Formulaire de connexion | LoginForm garde email et password dans son state local. | Conserver ces champs dans le composant. |

## Organisation prévue

- src/services/ : instance Axios et fonctions qui appellent l'API.
- src/store/ : store Redux, authSlice, uiSlice et selectors.
- src/hooks/ : hooks de lecture et de mutation avec TanStack Query.
- src/pages/ et src/components/ : affichage et interactions.
- src/test/ : configuration des tests et handlers MSW.

## Fonctionnalités à compléter

- Apprenant : reprise du cours, lecteur et verrouillage des modules.
- Formateur : gestion pédagogique et suivi des apprenants.

## Scénarios à vérifier

- La session reste active après F5.
- Un learner ne peut pas ouvrir une page trainer.
- Une inscription réussie apparaît dans Mes cours.
- Après un changement de compte, les données du premier learner disparaissent.
- Une mutation refusée restaure la valeur précédente.


## Audit — Mes cours

- Dans LearnerLayout, useEffect appelle getMyEnrollments pour afficher
  les inscriptions sur le dashboard.
- Dans CourseEnrollment, on appelle aussi getMyEnrollments pour savoir
  si l'apprenant est déjà inscrit au cours.
- Les deux composants lisent les inscriptions du même utilisateur.
  Chacun conserve son propre résultat.
- Migration prévue : partager ces données avec TanStack Query,
  avec une clé de cache propre à chaque utilisateur.
- Vérification : après une inscription, le cours doit apparaître dans
  le dashboard. Après un changement de compte, les inscriptions de
  l'ancien utilisateur ne doivent plus être visibles.