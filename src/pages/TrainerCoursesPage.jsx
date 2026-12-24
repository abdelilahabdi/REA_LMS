import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CourseForm from "../components/CourseForm";
import LoadState from "../components/LoadState";
import useFetch from "../hooks/useFetch";
import useAction from "../hooks/useAction";

const labels = { draft: "Brouillon", published: "Publié", archived: "Archivé" };

export default function TrainerCoursesPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const courses = useFetch("/trainer/courses" + (status ? "?status=" + encodeURIComponent(status) : ""));
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const action = useAction();

  function saved(message) {
    setEditing(null);
    setMessage(message);
    setParams({});
    courses.reload();
  }

  function submit(body) {
    const id = editing._id;
    return action.run(id ? "/courses/" + id : "/courses", { method: id ? "PUT" : "POST", body },
      () => saved("Cours enregistré."));
  }

  return (
    <section>
      <h2>Mes cours créés</h2>
      {message && <p role="status">{message}</p>}
      {action.error && <p role="alert">{action.error}</p>}
      {editing ? (
        <CourseForm initialData={editing._id ? editing : null}
          onSubmit={submit} onCancel={() => setEditing(null)} />
      ) : (
        <>
          <div className="toolbar">
            <label>Statut du cours
              <select value={status} disabled={action.saving}
                onChange={event => setParams(event.target.value ? { status: event.target.value } : {})}>
                <option value="">Tous les statuts</option>
                {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <button disabled={action.saving} onClick={() => setEditing({})}>Créer un cours</button>
          </div>
          {!courses.data && <LoadState {...courses} />}
          {courses.data?.length === 0 && <p>Aucun cours pour ce filtre.</p>}
          {courses.data?.map(course => {
            const path = "/courses/" + course._id;
            const base = "/trainer" + path;
            return (
              <article className="catalog-card" key={course._id}>
                <h3>{course.title}</h3>
                <p>{labels[course.status]} · {course.category}</p>
                <nav>
                  <Link className="primary" to={base + "/builder"}>Gérer les modules</Link>
                  <Link to={base + "/learners"}>Suivi des apprenants</Link>
                </nav>
                <div className="toolbar">
                  <button disabled={action.saving} onClick={() => setEditing(course)}>Modifier</button>
                  {Object.entries({ published: "Publier", draft: "Repasser en brouillon", archived: "Archiver" })
                    .filter(([key]) => key !== course.status)
                    .map(([key, label]) => (
                      <button key={key} disabled={action.saving} onClick={() => {
                        if (key === "archived" && !window.confirm("Archiver ce cours ?")) return;
                        action.run(path + "/" + key, { method: "PATCH" }, () => saved("Statut mis à jour."));
                      }}>{label}</button>
                    ))}
                  <button disabled={action.saving} onClick={() => {
                    if (window.confirm("Supprimer définitivement ce cours vide ?")) {
                      action.run(path, { method: "DELETE" }, () => saved("Cours supprimé."));
                    }
                  }}>Supprimer</button>
                </div>
              </article>
            );
          })}
        </>
      )}
    </section>
  );
}
