import { screen, waitFor, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { expect, it } from "vitest";
import { api, admin, course, json, learner, program, refuse, trainer } from "./handlers";
import { server } from "./server";
import { renderApp } from "./renderApp";

it("publie un cours et rafraîchit le catalogue public du formateur", async () => {
  let published = false;
  const pending = Promise.withResolvers();
  server.use(
    http.get(api + "/courses", () => json(published ? [course] : [])),
    http.get(api + "/trainer/courses", () => json([{ ...course, status: published ? "published" : "draft" }])),
    http.patch(api + "/courses/c1/published", async () => {
      await pending.promise;
      published = true;
      return json(course);
    }),
  );
  const { actor } = renderApp("/courses", trainer);
  await screen.findByText(/Aucun cours/);
  await actor.click(screen.getByText("Mon espace / Connexion"));
  const publish = await screen.findByRole("button", { name: "Publier" });
  await actor.click(publish);
  expect(publish).toBeDisabled();
  pending.resolve();
  expect(await screen.findByText("Publié · Web")).toBeVisible();
  expect(await screen.findByText("Statut mis à jour.")).toBeVisible();
  await actor.click(screen.getByRole("button", { name: "Fermer la notification" }));
  expect(screen.queryByText("Statut mis à jour.")).toBeNull();
  await actor.click(screen.getByText("Explorer le catalogue"));
  expect(await screen.findByText(course.title)).toBeVisible();
});

it("garde la saisie lors d’un refus de création de module", async () => {
  server.use(http.post(api + "/courses/c1/modules", () => refuse(409, "Ordre occupé")));
  const { actor } = renderApp("/trainer/courses/c1/builder", trainer);
  const group = within(await screen.findByRole("group", { name: "Nouveau module" }));
  await actor.type(group.getByLabelText("Titre du module"), "Nouveau chapitre");
  await actor.type(group.getByLabelText("Description"), "Description du chapitre");
  await actor.click(group.getByText("Ajouter le module"));
  expect(await group.findByRole("alert")).toHaveTextContent("Ordre occupé");
  expect(group.getByLabelText("Titre du module")).toHaveValue("Nouveau chapitre");
});

it("envoie un article authentifié et recharge le programme", async () => {
  let received;
  server.use(
    http.post(api + "/modules/m1/resources", async ({ request }) => {
      received = {
        auth: request.headers.get("authorization"),
        body: await request.json(),

      };
      return HttpResponse.json({ data: { _id: "r3" } }, { status: 201 });
    }),
    http.get(api + "/courses/c1/builder", () => json({
      course,
      modules: [{ ...program.modules[0], order: 1, resources: received ? [{ _id: "r3", title: "Support" }] : [] }],
    })),
  );
  const { actor } = renderApp("/trainer/courses/c1/builder", trainer);
  await actor.click(await screen.findByText("Ajouter une ressource"));
  await actor.type(screen.getByLabelText("Titre de la ressource"), "Support");
  await actor.type(screen.getByLabelText("Texte"), "Texte du support");
  await actor.click(screen.getByText("Enregistrer la ressource"));
  await waitFor(() => expect(received).toMatchObject({
    auth: "Bearer test-token", body: { title: "Support", type: "text", text: "Texte du support", order: 1 },
  }));
  expect(await screen.findByText("Support")).toBeVisible();
  expect(screen.getByText("Ressource ajoutée à Variables.")).toBeVisible();
});

it("actualise la progression des inscrits", async () => {
  let progress = 10;
  server.use(http.get(api + "/trainer/courses/c1/learners", () => json([
    { _id: "e1", learner, progress, createdAt: "2026-11-10" },
  ])));
  const { actor } = renderApp("/trainer/courses/c1/learners", trainer);
  expect(await screen.findByText("10 %")).toBeVisible();
  progress = 50;
  await actor.click(screen.getByText("Actualiser"));
  expect(await screen.findByText("50 %")).toBeVisible();
});

it("partage la liste des utilisateurs entre les écrans admin", async () => {
  let calls = 0;
  server.use(
    http.get(api + "/users", () => {
      calls++;
      return json([{ ...learner, _id: "u1", status: "active" }]);
    }),
    http.get(api + "/admin/courses", () => json([course])),
  );
  const { actor } = renderApp("/admin/users", admin);
  await screen.findByText(/Nombre d'utilisateurs : 1/);
  await actor.click(screen.getByText("Catalogue"));
  expect(await screen.findByText(course.title)).toBeVisible();
  expect(calls).toBe(1);
});
