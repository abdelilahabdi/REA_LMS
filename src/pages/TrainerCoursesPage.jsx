import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CourseForm from "../components/CourseForm";
import LoadState from "../components/LoadState";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { builderQuery, keys, learnersQuery, refreshQueries, trainerCoursesQuery } from "../services/queries";
import { showNotification } from "../store/uiSlice";
import { request } from "../services/api";

const labels = { draft: "Brouillon", published: "Publié", archived: "Archivé" };

export default function TrainerCoursesPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const auth = useSelector(state => state.auth);
  const client = useQueryClient();
  const dispatch = useDispatch();
  const courses = useQuery(trainerCoursesQuery(auth, status));
  const [editing, setEditing] = useState(null);
  const action = useMutation({
    mutationFn: ({ path, options }) => request(path, { token: auth.token, ...options }),
    onSuccess: (result, { id }) => {
      const courseId = id || result.data._id;
      return refreshQueries(client, keys.trainerCourses(auth.user.id), keys.catalog,
        keys.detail(courseId), keys.builder(auth.user.id, courseId));
    },
  });

  function run(id, path, options, message) {
    action.mutate({ id, path, options }, {
      onSuccess: () => {
        setEditing(null);
        dispatch(showNotification(message));
        setParams({});
      },
    });
  }

  function submit(body) {
    const id = editing._id;
    return action.mutateAsync({
      id, path: id ? "/courses/" + id : "/courses",
      options: { method: id ? "PUT" : "POST", body },
    }, {
      onSuccess: () => {
        setEditing(null);
        dispatch(showNotification("Cours enregistré."));
        setParams({});
      },
    });
  }

  return (
    <section>
      <h2>Mes cours créés</h2>
      <Link to="/courses">Explorer le catalogue</Link>
      {action.error && !editing && <p role="alert">{action.error.message}</p>}
      {editing ? (
        <CourseForm initialData={editing._id ? editing : null}
          onSubmit={submit} onCancel={() => { action.reset(); setEditing(null); }} />
      ) : (
        <>
          <div className="toolbar">
            <label>Statut du cours
              <select value={status} disabled={action.isPending}
                onChange={event => setParams(event.target.value ? { status: event.target.value } : {})}>
                <option value="">Tous les statuts</option>
                {Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <button disabled={action.isPending} onClick={() => setEditing({})}>Créer un cours</button>
          </div>
          {(!courses.data || courses.error) && <LoadState {...courses} />}
          {courses.data?.length === 0 && <p>Aucun cours pour ce filtre.</p>}
          {!courses.error && courses.data?.map(course => {
            const path = "/courses/" + course._id;
            const base = "/trainer" + path;
            return (
              <article className="catalog-card" key={course._id}>
                <h3>{course.title}</h3>
                <p>{labels[course.status]} · {course.category}</p>
                <nav>
                  <Link className="primary" onMouseEnter={() => client.prefetchQuery(builderQuery(auth, course._id))} to={base + "/builder"}>Gérer les modules</Link>
                  <Link onMouseEnter={() => client.prefetchQuery(learnersQuery(auth, course._id))} to={base + "/learners"}>Suivi des apprenants</Link>
                </nav>
                <div className="toolbar">
                  <button disabled={action.isPending} onClick={() => setEditing(course)}>Modifier</button>
                  {Object.entries({ published: "Publier", draft: "Repasser en brouillon", archived: "Archiver" })
                    .filter(([key]) => key !== course.status)
                    .map(([key, label]) => (
                      <button key={key} disabled={action.isPending} onClick={() => {
                        if (key === "archived" && !window.confirm("Archiver ce cours ?")) return;
                        run(course._id, path + "/" + key, { method: "PATCH" }, "Statut mis à jour.");
                      }}>{label}</button>
                    ))}
                  <button disabled={action.isPending} onClick={() => {
                    if (window.confirm("Supprimer définitivement ce cours vide ?")) {
                      run(course._id, path, { method: "DELETE" }, "Cours supprimé.");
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
