import { http, HttpResponse } from "msw";

export const api = "http://localhost:5173/api";
export const learner = { id: "u1", name: "Sara", role: "learner", email: "sara@example.test" };
export const trainer = { id: "u2", name: "Adam", role: "trainer", email: "adam@example.test" };
export const admin = { id: "u3", name: "Admin", role: "admin" };
export const course = {
  _id: "c1", title: "JavaScript", description: "Les bases du langage", level: "beginner",
  category: "Web", estimatedDuration: 30, status: "published", trainer,
};
export const registration = { _id: "e1", status: "active", progress: 25, course };
export const program = {
  course,
  progress: { percentage: 0, totalModules: 2, totalResources: 1, completedModules: 0, consultedResources: 0 },
  modules: [
    { _id: "m1", title: "Variables", order: 1, state: "accessible", resources: [{ _id: "r1", consulted: false }] },
    { _id: "m2", title: "Fonctions", order: 2, state: "locked", resources: [] },
  ],
};

export const json = data => HttpResponse.json({ data });
export const refuse = (status, message) => HttpResponse.json({ message }, { status });

export const handlers = [
  http.post(api + "/auth/login", async ({ request }) => {
    const credentials = await request.json();
    return credentials.email === learner.email && credentials.password === "test-only"
      ? json({ token: "test-token" }) : refuse(401, "Identifiants invalides");
  }),
  http.get(api + "/auth/me", ({ request }) => request.headers.get("Authorization") === "Bearer test-token"
    ? json(learner) : refuse(401, "Session expirée")),
  http.get(api + "/courses", () => json([course])),
  http.get(api + "/courses/c1", () => json(course)),
  http.get(api + "/enrollments/me", () => HttpResponse.json([registration])),
  http.get(api + "/courses/c1/player", () => json(program)),
  http.get(api + "/modules/m1/resources", () =>
    json([{ _id: "r1", type: "text", title: "Introduction", text: "Une variable stocke une valeur." }])),
  http.get(api + "/trainer/courses", () => json([course])),
  http.get(api + "/courses/c1/builder", () => json({ course, modules: program.modules })),
];
