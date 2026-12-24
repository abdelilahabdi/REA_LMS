export default function LoadState({ error, reload }) {
  if (!error) return <p role="status">Chargement…</p>;
  return (
    <div>
      <p role="alert">{error.message}</p>
      <button onClick={reload}>Réessayer</button>
    </div>
  );
}
