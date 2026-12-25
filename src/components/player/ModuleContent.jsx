import { Link } from "react-router-dom";
import useAction from "../../hooks/useAction";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { resourcesQuery } from "../../services/queries";
import useProgress from "../../hooks/useProgress";
import LoadState from "../LoadState";

function Resource({ resource, path }) {
  const download = useAction();
  if (resource.type === "text") return <p className="article-text">{resource.text}</p>;
  if (resource.originalName) {
    function saveFile() {
      download.run(path + "/" + resource._id + "/file", { method: "GET", file: true }, blob => {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = resource.originalName;
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      });
    }
    return (
      <>
        <button disabled={download.saving} onClick={saveFile}>Télécharger {resource.originalName}</button>
        {download.error && <p role="alert">{download.error}</p>}
      </>
    );
  }
  if (!/^https?:\/\//i.test(resource.url)) return <p>Ressource indisponible.</p>;
  return (
    <>
      {resource.type === "video" && <video controls preload="metadata" src={resource.url} />}
      <a href={resource.url} target="_blank" rel="noopener noreferrer">Ouvrir la ressource ↗</a>
    </>
  );
}

export default function ModuleContent({ item, courseId, next }) {
  const path = "/modules/" + item._id + "/resources";
  const auth = useSelector(state => state.auth);
  const resources = useQuery(resourcesQuery(auth, item._id));
  const action = useProgress(courseId, item._id);
  const completed = item.state === "completed";
  const consulted = new Set(item.resources.filter(entry => entry.consulted).map(entry => entry._id));

  return (
    <section>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      {!resources.data || resources.error ? <LoadState {...resources} /> : (
        <>
          {resources.data.map(resource => (
            <article className="resource" key={resource._id}>
              <h4>{resource.title || resource.originalName || "Ressource " + resource.order}</h4>
              <Resource resource={resource} path={path} />
              {consulted.has(resource._id) ? <p>✓ Ressource terminée</p> : (
                <button disabled={action.saving}
                  onClick={() => action.validate(resource._id)}>
                  Marquer comme terminé
                </button>
              )}
            </article>
          ))}
          {completed ? (
            next ? <Link className="primary" to={next}>Continuer la formation</Link> :
              <p role="status">Formation terminée.</p>
          ) : (
            <button disabled={action.saving || resources.data.some(resource => !consulted.has(resource._id))}
              onClick={() => action.validate()}>
              Terminer le module
            </button>
          )}
          {action.saving && <p role="status">Synchronisation en cours…</p>}
          {action.error && <p role="alert">{action.error.message}</p>}
        </>
      )}
    </section>
  );
}
