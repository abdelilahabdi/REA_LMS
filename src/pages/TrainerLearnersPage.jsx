import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import LoadState from "../components/LoadState";

export default function TrainerLearnersPage() {
  const { courseId } = useParams();
  const learners = useFetch("/trainer/courses/" + encodeURIComponent(courseId) + "/learners");
  return (
    <section>
      <Link to="/trainer/courses">Mes cours créés</Link>
      <h2>Suivi des apprenants</h2>
      {!learners.data ? <LoadState {...learners} /> : (
        <>
          <button onClick={learners.reload}>Actualiser</button>
          {learners.data.length === 0 ? <p>Aucun apprenant inscrit.</p> : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr><th>Apprenant</th><th>Inscription</th><th>Progression</th></tr>
                </thead>
                <tbody>
                  {learners.data.map(({ _id, learner, createdAt, progress }) => (
                    <tr key={_id}>
                      <td>{learner?.name || "Compte indisponible"}<br />{learner?.email}</td>
                      <td>{new Date(createdAt).toLocaleDateString("fr-FR")}</td>
                      <td>{progress} % <progress aria-label="Progression" value={progress} max="100" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
