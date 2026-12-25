export default function LoadState({ error, refetch }) {
  if (!error) return <p role="status">Chargement…</p>;
  return (
    <div>
      <p role="alert">{error.message}</p>
      <button onClick={() => refetch()}>Réessayer</button>
    </div>
  );
}
