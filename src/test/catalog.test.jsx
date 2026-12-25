import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { renderApp } from "./renderApp";
import { api, course, json, refuse } from "./handlers";
import { server } from "./server";

it("affiche chargement, erreur et résultat vide après une nouvelle tentative", async () => {
  let calls = 0;
  server.use(http.get(api + "/courses", () => {
    calls++;
    return calls === 1 ? HttpResponse.error() : json([]);
  }));
  const { actor } = renderApp("/courses");
  expect(screen.getByRole("status")).toHaveTextContent("Chargement");
  expect(await screen.findByRole("alert")).toHaveTextContent("Connexion au serveur impossible");
  await actor.click(screen.getByText("Réessayer"));
  expect(await screen.findByText(/Aucun cours/)).toBeVisible();
});

it("sépare les filtres et précharge une fiche une seule fois", async () => {
  const keywords = [];
  let details = 0;
  server.use(
    http.get(api + "/courses", ({ request }) => {
      const word = new URL(request.url).searchParams.get("keyword");
      keywords.push(word);
      return json(word ? [] : [course]);
    }),
    http.get(api + "/courses/c1", () => {
      details++;
      return json(course);
    }),
  );
  const { actor } = renderApp("/courses");
  await screen.findByText(course.title);
  await actor.type(screen.getByRole("searchbox"), "zzz");
  await actor.click(screen.getByText("Rechercher"));
  await screen.findByText(/Aucun cours/);
  await actor.click(screen.getByText("Réinitialiser les filtres"));
  const link = await screen.findByText("Voir les détails");
  await actor.hover(link);
  await waitFor(() => expect(details).toBe(1));
  await actor.click(link);
  expect(await screen.findByText("Programme")).toBeVisible();
  expect(details).toBe(1);
  expect(keywords).toEqual(["", "zzz"]);
});

it("traite une URL de cours invalide", async () => {
  server.use(http.get(api + "/courses/incorrect", () => refuse(400, "ID")));
  renderApp("/courses/incorrect");
  expect(await screen.findByRole("alert")).toHaveTextContent("Cours introuvable");
});
