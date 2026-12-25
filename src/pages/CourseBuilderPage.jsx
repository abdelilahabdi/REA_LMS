import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { builderQuery } from "../services/queries";
import useStudio from "../hooks/useStudio";
import LoadState from "../components/LoadState";
import ResourceUploaderForm from "../components/trainer/ResourceUploaderForm";

function ModuleForm({ course, modules, item }) {
  const action = useStudio(course._id);
  const [values, setValues] = useState({
    title: item?.title || "",
    description: item?.description || "",
    estimatedDuration: item?.estimatedDuration || 1,
    order: item?.order || (modules.at(-1)?.order || 0) + 1,
    status: item?.status || "published",
  });

  function change(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    const body = {
      ...values,
      order: Number(values.order),
      estimatedDuration: Number(values.estimatedDuration),
    };
    const path = item ? "/courses/modules/" + item._id : "/courses/" + course._id + "/modules";
    action.run(path, { method: item ? "PUT" : "POST", body }, () => action.saved("Module enregistré."));
  }

  const taken = modules.some(entry => entry._id !== item?._id && entry.order === Number(values.order));
  return (
    <form onSubmit={submit}>
      <fieldset disabled={action.saving}>
        <legend>{item ? "Modifier le module" : "Nouveau module"}</legend>
        <label>Titre du module<input name="title" required value={values.title} onChange={change} /></label>
        <label>Description<textarea name="description" required value={values.description} onChange={change} /></label>
        <label>Durée estimée
          <input type="number" min="1" name="estimatedDuration" required
            value={values.estimatedDuration} onChange={change} />
        </label>
        <label>Ordre
          <input type="number" min="1" name="order" required value={values.order} onChange={change} />
        </label>
        {taken && <p role="alert">Cet ordre est déjà utilisé. Choisissez un numéro libre.</p>}
        <label>Statut
          <select name="status" value={values.status} onChange={change}>
            <option value="published">Publié</option>
            <option value="draft">Brouillon</option>
          </select>
        </label>
        {action.error && <p role="alert">{action.error}</p>}
        <button disabled={taken}>{item ? "Enregistrer le module" : "Ajouter le module"}</button>
      </fieldset>
    </form>
  );
}

export default function CourseBuilderPage() {
  const { courseId } = useParams();
  const auth = useSelector(state => state.auth);
  const program = useQuery(builderQuery(auth, courseId));

  return (
    <section>
      <Link to="/trainer/courses">Mes cours créés</Link>
      {!program.data || program.error ? <LoadState {...program} /> : (
        <>
          <h2>{program.data.course.title}</h2>
          {program.data.modules.map(item => (
            <article className="catalog-card" key={item._id}>
              <h3>{item.order}. {item.title}</h3>
              <p>{item.status === "published" ? "Publié" : "Brouillon"}</p>
              <details>
                <summary>Modifier le module ou son ordre</summary>
                <ModuleForm key={item.updatedAt} {...program.data} item={item} />
              </details>
              <ol>
                {item.resources.map(resource => <li key={resource._id}>{resource.title}</li>)}
              </ol>
              <details>
                <summary>Ajouter une ressource</summary>
                <ResourceUploaderForm key={item.resources.length} item={item} courseId={courseId} />
              </details>
            </article>
          ))}
          <ModuleForm key={courseId + "-" + program.data.modules.length} {...program.data} />
        </>
      )}
    </section>
  );
}
