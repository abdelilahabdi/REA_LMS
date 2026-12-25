import { act, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { api, course, json, learner, program, refuse, registration } from "./handlers";
import { server } from "./server";
import { renderApp } from "./renderApp";
import { sessionClosed, sessionOpened } from "../store/authSlice";

it("partage les inscriptions entre la fiche et le dashboard et invalide après un seul POST", async () => {
  const pending = Promise.withResolvers();
  let reads = 0;
  let writes = 0;
  server.use(
    http.get(api + "/enrollments/me", () => {
      reads++;
      return HttpResponse.json(writes ? [registration] : []);
    }),
    http.post(api + "/courses/c1/enroll", async () => {
      writes++;
      await pending.promise;
      return HttpResponse.json({ enrollment: registration }, { status: 201 });
    }),
  );
  const { actor } = renderApp("/courses/c1", learner);
  const enroll = await screen.findByRole("button", { name: "S'inscrire au cours" });
  await actor.dblClick(enroll);
  expect(enroll).toBeDisabled();
  pending.resolve();
  await actor.click(await screen.findByText("Voir mes cours"));
  expect(await screen.findByText("Progression : 25 %")).toBeVisible();
  expect(writes).toBe(1);
  expect(reads).toBe(2);
});

it("relit le serveur après un doublon 409", async () => {
  let active = false;
  server.use(
    http.get(api + "/enrollments/me", () => HttpResponse.json(active ? [registration] : [])),
    http.post(api + "/courses/c1/enroll", () => {
      active = true;
      return refuse(409, "Déjà inscrit");
    }),
  );
  const { actor } = renderApp("/courses/c1", learner);
  await actor.click(await screen.findByText("S'inscrire au cours"));
  expect(await screen.findByText("Voir mes cours")).toBeVisible();
  expect(screen.queryByText("S'inscrire au cours")).toBeNull();
});

it("réinitialise les données du premier compte même quand le même navigateur est réutilisé", async () => {
  const { store } = renderApp("/dashboard", learner);
  expect(await screen.findByText(course.title)).toBeVisible();
  server.use(http.get(api + "/enrollments/me", () => HttpResponse.json([])));
  act(() => {
    store.dispatch(sessionClosed());
    store.dispatch(sessionOpened({ token: "second", user: { ...learner, id: "other", name: "Mina" } }));
  });
  expect(screen.queryByText(course.title)).toBeNull();
  expect(await screen.findByText(/aucun cours pour le moment/i)).toBeVisible();
  expect(screen.getByText("Bienvenue Mina")).toBeVisible();
});

it("refuse la navigation directe et ne charge aucun contenu verrouillé", async () => {
  let fetched = false;
  server.use(http.get(api + "/modules/m2/resources", () => {
    fetched = true;
    return json([]);
  }));
  renderApp("/learn/c1/modules/m2", learner);
  expect(await screen.findByRole("alert")).toHaveTextContent("Module verrouillé");
  expect(screen.queryByRole("link", { name: /Fonctions/ })).toBeNull();
  expect(fetched).toBe(false);
});

it("montre l’avancement optimiste puis restaure le cache précédent après un refus", async () => {
  const denied = Promise.withResolvers();
  const refresh = Promise.withResolvers();
  let reads = 0;
  server.use(
    http.get(api + "/courses/c1/player", async () => {
      if (++reads > 1) await refresh.promise;
      return json(program);
    }),
    http.post(api + "/modules/r1/consult", async () => {
      await denied.promise;
      return refuse(403, "Validation refusée");
    }),
  );
  const { actor } = renderApp("/learn/c1/modules/m1", learner);
  await actor.click(await screen.findByText("Marquer comme terminé"));
  expect(await screen.findByText(/33.33 %/)).toBeVisible();
  expect(screen.getByText("Terminer le module")).toBeDisabled();
  expect(screen.queryByRole("link", { name: /Fonctions/ })).toBeNull();
  denied.resolve();
  await waitFor(() => expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0"));
  refresh.resolve();
  expect(await screen.findByRole("alert")).toHaveTextContent("Validation refusée");
  expect(screen.getByText("Marquer comme terminé")).toBeEnabled();
});

it("attend la validation serveur du module puis ouvre le suivant et synchronise Mes cours", async () => {
  let consulted = false;
  let complete = false;
  server.use(
    http.post(api + "/modules/r1/consult", () => {
      consulted = true;
      return json({ consulted });
    }),
    http.post(api + "/modules/m1/complete", () => {
      complete = true;
      return json({ status: "completed" });
    }),
    http.get(api + "/courses/c1/player", () => json({
      ...program,
      progress: { ...program.progress, percentage: complete ? 66.67 : consulted ? 33.33 : 0 },
      modules: [
        { ...program.modules[0], state: complete ? "completed" : "accessible", resources: [{ _id: "r1", consulted }] },
        { ...program.modules[1], state: complete ? "accessible" : "locked" },
      ],
    })),
    http.get(api + "/enrollments/me", () => HttpResponse.json([{ ...registration, progress: complete ? 66.67 : 0 }])),
  );
  const { actor } = renderApp("/dashboard", learner);
  await actor.click(await screen.findByText("Continuer la formation"));
  await actor.click(await screen.findByText("Marquer comme terminé"));
  await waitFor(() => expect(screen.getByText("Terminer le module")).toBeEnabled());
  expect(screen.queryByRole("link", { name: /Fonctions/ })).toBeNull();
  await actor.click(screen.getByText("Terminer le module"));
  expect(await screen.findByRole("link", { name: /Fonctions/ })).toBeVisible();
  await actor.click(screen.getByText("Mes cours"));
  expect(await screen.findByText("Progression : 66.67 %")).toBeVisible();
});
