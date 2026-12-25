# Brief 3 — Audit avant migration

Point de départ : `91a7e59`, version fonctionnelle du Brief 2. Le travail antérieur de `brief-3/start` contient les premières slices et un client Axios mais précède le lecteur et le studio.

| Zone | Constat | Décision et risque couvert |
| --- | --- | --- |
| Session | AuthProvider restaure le profil dans un effet. AppRouter transmet le token et la gestion du 401 par props. | Une session Redux, vérifiée avant la résolution des routes. Vider le cache à chaque changement d’identité. |
| Interface | Messages dispersés entre les pages. Champs et filtres propres à chaque formulaire. | Notifications partagées dans uiSlice. Garder la saisie locale et les filtres partageables dans l’URL. |
| HTTP | fetch, gestion manuelle du timeout et des erreurs. Les ressources binaires et les formulaires nécessitent des formats différents. | Instance Axios commune, token réservé aux appels protégés, normalisation des erreurs, annulation et FormData. |
| Catalogue | useCourseData et CourseDetailPage gèrent les effets et tentatives de rechargement. | Clés par filtres et par identifiant. Précharger les détails à la demande. |
| Inscriptions | LearnerLayout et CourseEnrollment appellent séparément getMyEnrollments et conservent des copies. | Une query par apprenant, invalidée après inscription et changement de progression. |
| Lecteur | useFetch recharge le programme après chaque validation. Une réponse tardive ou un échec peut désynchroniser l’écran. | Séparer programme et contenus. Ne déverrouiller que sur confirmation serveur. Tester refus, retour arrière et reprise. |
| Studio | Chargements par useFetch, écritures par useAction et rechargement manuel. La liste publique peut rester obsolète après publication. | Clés par formateur, filtre et cours. Invalidation ciblée des listes, fiches et programmes après mutation. |
| Administration | Les utilisateurs sont chargés séparément dans deux écrans. Le catalogue conserve sa propre copie des résultats. | Partager les lectures, synchroniser les écritures et préserver les formulaires en cas de refus. |

## Organisation et vérification

Les composants rendent les données. Les hooks orchestrent les requêtes, mutations et invalidations. Les services connaissent le contrat HTTP. Le store gère l’identité et les notifications. Les tests isolent chaque store et cache et remplacent l’API avec MSW.

Vérifier la restauration après F5, les rôles, le changement de compte, les erreurs réseau, la prévention des doublons, le verrouillage, la progression et les écritures du studio. Comparer ces parcours à la recette du Brief 2.
