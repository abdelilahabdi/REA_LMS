import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { learnersQuery } from "../services/queries";
import LoadState from "../components/LoadState";

export default function TrainerLearnersPage() {
  const { courseId } = useParams();
  const auth = useSelector(state => state.auth);
  const learners = useQuery({ ...learnersQuery(auth, courseId), refetchInterval: 60_000 });
  return (
    <section>
      <Link to="/trainer/courses">Mes cours créés</Link>
      <h2>Suivi des apprenants</h2>
      {!learners.data || learners.error ? <LoadState {...learners} /> : (
        <>
          <button disabled={learners.isFetching} onClick={() => learners.refetch()}>Actualiser</button>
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
