import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { http } from "msw";
import { api, learner, refuse, trainer } from "./handlers";
import { server } from "./server";
import { renderApp } from "./renderApp";

it("renvoie le visiteur à la page demandée après authentification et déconnecte proprement", async () => {
  const { actor } = renderApp("/dashboard");
  await actor.type(await screen.findByLabelText("Email"), learner.email);
  await actor.type(screen.getByLabelText("Mot de passe"), "test-only");
  await actor.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(await screen.findByText("Progression : 25 %")).toBeVisible();
  expect(sessionStorage.getItem("edulearn_token")).toBe("test-token");
  await actor.click(screen.getByRole("button", { name: "Déconnexion" }));
  expect(await screen.findByLabelText("Mot de passe")).toBeVisible();
  expect(sessionStorage.getItem("edulearn_token")).toBeNull();
});

it("efface le mot de passe et reste au login après un refus", async () => {
  const { actor } = renderApp("/login");
  await actor.type(screen.getByLabelText("Email"), learner.email);
  await actor.type(screen.getByLabelText("Mot de passe"), "erreur");
  await actor.click(screen.getByRole("button"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Connexion refusée");
  expect(screen.getByLabelText("Mot de passe")).toHaveValue("");
  expect(sessionStorage.getItem("edulearn_token")).toBeNull();
});

it("restaure le compte depuis auth/me avant d’afficher la page protégée", async () => {
  sessionStorage.setItem("edulearn_token", "test-token");
  renderApp("/dashboard");
  expect(screen.getByRole("status")).toHaveTextContent("Vérification");
  expect(await screen.findByText("JavaScript")).toBeVisible();
});

it("supprime un token expiré au démarrage", async () => {
  sessionStorage.setItem("edulearn_token", "expired");
  renderApp("/dashboard");
  expect(await screen.findByRole("alert")).toHaveTextContent("expiré");
  expect(sessionStorage.getItem("edulearn_token")).toBeNull();
});

it("expulse une session expirée lors d’une lecture privée", async () => {
  server.use(http.get(api + "/enrollments/me", () => refuse(401, "Expiré")));
  renderApp("/dashboard", learner);
  expect(await screen.findByLabelText("Mot de passe")).toBeVisible();
  expect(sessionStorage.getItem("edulearn_token")).toBeNull();
});

it("bloque une intrusion par URL sans charger les données du studio", async () => {
  let calls = 0;
  server.use(http.get(api + "/trainer/courses", () => {
    calls++;
    return refuse(403, "Interdit");
  }));
  renderApp("/trainer/courses", learner);
  expect(await screen.findByText(/403 — Accès refusé/)).toBeVisible();
  expect(calls).toBe(0);
});

it("redirige l’apprenant vers son espace après la déconnexion du formateur", async () => {
  const { actor } = renderApp("/trainer/courses", trainer);
  await actor.click(await screen.findByText("Déconnexion"));
  await actor.type(await screen.findByLabelText("Email"), learner.email);
  await actor.type(screen.getByLabelText("Mot de passe"), "test-only");
  await actor.click(screen.getByRole("button", { name: "Se connecter" }));
  expect(await screen.findByText("Espace Apprenant")).toBeVisible();
  expect(screen.queryByText("Mes cours créés")).toBeNull();
});
