import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { detailQuery } from "../services/queries";
import CourseEnrollment from "../components/CourseEnrollment";

function CourseDetails({ course }) {
  const levelLabels = {
    beginner: "Débutant",
    intermediate: "Intermédiaire",
    advanced: "Avancé",
  };

  return (
    <article>
      <h1>{course.title}</h1>

      <p>{course.description}</p>
      <p>Formateur : {course.trainer?.name || "Non renseigné"}</p>
      <p>Prérequis : {course.prerequisites || "Aucun prérequis indiqué"}</p>
      <p>Catégorie : {course.category}</p>
      <p>Niveau : {levelLabels[course.level] || course.level}</p>
      <p>Durée estimée : {course.estimatedDuration}</p>

      {Array.isArray(course.objectives) &&
        course.objectives.length > 0 && (
          <section>
            <h2>Objectifs de la formation</h2>

            <ul>
              {course.objectives.map(function (objective, index) {
                return <li key={index}>{objective}</li>;
              })}
            </ul>
          </section>
        )}

      <section>
        <h2>Programme</h2>
        {!course.modules?.length && <p>Aucun module publié.</p>}
        <ol>
          {course.modules?.map(item => (
            <li key={item._id}>
              <strong>{item.title}</strong>
              <ul>
                {item.resources.map(resource => <li key={resource._id}>{resource.title}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <CourseEnrollment courseId={course._id} />
    </article>
  );
}

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const { data, isPending, error, refetch, isFetching } = useQuery(detailQuery(courseId));
  return (
    <main>
      <Link to="/courses">Retour au catalogue</Link>
      {isPending && <p role="status">Chargement du cours...</p>}
      {error && <p role="alert">{[400, 404].includes(error.status)
        ? "Cours introuvable ou identifiant invalide." : error.message}</p>}
      {data && !error && <CourseDetails course={data} />}
      <button type="button" disabled={isFetching} onClick={() => refetch()}>Recharger les détails</button>
    </main>
  );
}
