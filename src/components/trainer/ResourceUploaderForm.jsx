import { useState } from "react";
import useStudio from "../../hooks/useStudio";

export default function ResourceUploaderForm({ item, courseId }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("text");
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [order, setOrder] = useState((item.resources.at(-1)?.order || 0) + 1);
  const action = useStudio(courseId);
  const tooLarge = file?.size > 5 * 1024 * 1024;

  function submit(event) {
    event.preventDefault();
    const path = "/modules/" + item._id + "/resources";
    const added = () => action.saved("Ressource ajoutée à " + item.title + ".");
    if (type === "file") {
      const body = new FormData();
      body.append("file", file);
      body.append("order", order);
      body.append("title", title);
      action.run(path + "/upload", { body }, added);
    } else {
      const field = type === "text" ? "text" : "url";
      const body = { title, type, order: Number(order), [field]: content };
      action.run(path, { body }, added);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={action.saving}>
        <legend>Ressource pédagogique</legend>
        <label>Titre de la ressource
          <input required value={title} onChange={event => setTitle(event.target.value)} />
        </label>
        <label>Type de ressource
          <select value={type} onChange={event => {
            setType(event.target.value);
            setContent("");
            setFile(null);
          }}>
            <option value="text">Article</option>
            <option value="link">Lien</option>
            <option value="video">Vidéo</option>
            <option value="file">PDF ou image</option>
          </select>
        </label>
        {type === "file" ? (
          <label>Fichier PDF, PNG ou JPEG (5 Mo maximum)
            <input type="file" required accept="application/pdf,image/png,image/jpeg"
              onChange={event => setFile(event.target.files[0])} />
          </label>
        ) : type === "text" ? (
          <label>Texte<textarea required value={content} onChange={event => setContent(event.target.value)} /></label>
        ) : (
          <label>URL<input type="url" required value={content} onChange={event => setContent(event.target.value)} /></label>
        )}
        <label>Ordre de la ressource
          <input required type="number" min="1" value={order} onChange={event => setOrder(event.target.value)} />
        </label>
        {tooLarge && <p role="alert">Fichier trop volumineux.</p>}
        {action.error && <p role="alert">{action.error}</p>}
        <button disabled={tooLarge}>{action.saving ? "Envoi…" : "Enregistrer la ressource"}</button>
      </fieldset>
    </form>
  );
}
