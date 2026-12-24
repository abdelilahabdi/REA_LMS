import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyEnrollments } from "../services/api";

function LearnerLayout({ token, onSessionExpired }) {
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(function () {
    const controller = new AbortController();

    async function loadEnrollments() {
      try {
        const result = await getMyEnrollments(
          token,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setEnrollments(result);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error.status === 401) {
          onSessionExpired();
        } else if (error.status === 403) {
          setError("Accès refusé.");
        } else {
          setError(error.message || "Impossible de charger vos cours.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadEnrollments();

    return function () {
      controller.abort();
    };
  }, [token, onSessionExpired, attempt]);

  function handleRetry() {
    setError("");
    setIsLoading(true);

    setAttempt(function (previousAttempt) {
      return previousAttempt + 1;
    });
  }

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
          <button type="button" onClick={handleRetry}>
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
            const hasProgress =
              Number.isFinite(progress) && progress >= 0 && progress <= 100;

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