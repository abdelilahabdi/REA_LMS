import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { sessionOpened } from "../store/authSlice";
import { getMyProfile, loginUser } from "../services/api";

export default function LoginForm() {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validation, setValidation] = useState("");
  const login = useMutation({
    mutationFn: async ({ email, password }) => {
      const { token } = await loginUser(email, password);
      const user = await getMyProfile(token);
      return { token, user };
    },
  });

  function handleSubmit(event) {
    event.preventDefault();
    if (login.isPending) return;
    if (!email.trim() || !password) {
      setValidation("Email et mot de passe obligatoires.");
      return;
    }
    setValidation("");
    login.mutate({ email: email.trim(), password }, {
      onSuccess: session => dispatch(sessionOpened(session)),
    });
    setPassword("");
  }

  let error = login.error?.message;
  if (login.error?.status === 401) error = "Connexion refusée. Vérifiez vos identifiants.";
  if (login.error?.status === 403) error = "Accès refusé. " + error;

  return (
    <section>
      <h1>Connexion à EduLearn</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" value={email}
            onChange={event => setEmail(event.target.value)} disabled={login.isPending} required />
        </div>
        <div>
          <label htmlFor="password">Mot de passe</label>
          <input id="password" type="password" autoComplete="current-password" value={password}
            onChange={event => setPassword(event.target.value)} disabled={login.isPending} required />
        </div>
        {(validation || error) && <p role="alert">{validation || error}</p>}
        <button type="submit" disabled={login.isPending}>
          {login.isPending ? "Connexion en cours…" : "Se connecter"}
        </button>
      </form>
    </section>
  );
}
