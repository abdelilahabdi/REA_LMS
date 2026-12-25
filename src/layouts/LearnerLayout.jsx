import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { enrollmentsQuery } from "../services/queries";
import { validProgress } from "../utils/progress";

function LearnerLayout() {
  const auth = useSelector(state => state.auth);
  const query = useQuery(enrollmentsQuery(auth));
  const { data: enrollments, isPending: isLoading } = query;
  const error = query.error?.message || "";

  return (
    <section>
      <h2>Espace Apprenant</h2>
      <h3>Mes cours</h3>

      <Link to="/courses">Explorer le catalogue</Link>

      {isLoading && (
        <p role="status">Chargement de vos cours...</p>
      )}

      {error !== "" && (
        <div>
          <p role="alert">{error}</p>
          <button type="button" onClick={() => query.refetch()}>
            Réessayer
          </button>
        </div>
      )}

      {!isLoading && error === "" && (
        <div>
          {enrollments.length === 0 && (
            <p>Vous n'êtes inscrit à aucun cours pour le moment.</p>
          )}

          {enrollments.map(function (enrollment) {
            const course = enrollment.course;

            if (!course) {
              return (
                <article key={enrollment._id}>
                  <h4>Cours indisponible</h4>
                </article>
              );
            }

            const progress = enrollment.progress;
            const hasProgress = validProgress(progress);

            return (
              <article key={enrollment._id}>
                <h4>{course.title}</h4>
                <p>Catégorie : {course.category}</p>

                {hasProgress && (
                  <div>
                    <p>Progression : {progress} %</p>
                    <progress
                      value={progress}
                      max="100"
                      aria-label={"Progression du cours " + course.title}
                    />
                  </div>
                )}

                {!hasProgress && <p>Progression indisponible.</p>}

                {enrollment.status !== "cancelled" && (
                  <Link className="primary" to={"/learn/" + course._id}>
                    {enrollment.status === "completed" ? "Revoir la formation" : "Continuer la formation"}
                  </Link>
                )}
                <Link to={"/courses/" + course._id}>
                  Voir la fiche du cours
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default LearnerLayout;
