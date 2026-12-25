import { queryOptions } from "@tanstack/react-query";
import { getCourses, getCourseById, getMyEnrollments, getUsers, getAdminCourses, request } from "./api";

export const keys = {
  catalog: ["catalog"],
  detail: id => ["course", id],
  enrollments: userId => ["learner", userId, "enrollments"],
  player: (userId, courseId) => ["learner", userId, "player", courseId],
  resources: (userId, moduleId) => ["learner", userId, "resources", moduleId],
  trainerCourses: userId => ["trainer", userId, "courses"],
  builder: (userId, courseId) => ["trainer", userId, "builder", courseId],
  learners: (userId, courseId) => ["trainer", userId, "learners", courseId],
  users: userId => ["admin", userId, "users"],
  adminCourses: userId => ["admin", userId, "courses"],
};

export const catalogQuery = filters => queryOptions({
  queryKey: [...keys.catalog, filters],
  queryFn: ({ signal }) => getCourses(filters, signal),
});

export const detailQuery = id => queryOptions({
  queryKey: keys.detail(id),
  queryFn: ({ signal }) => getCourseById(id, signal),
});

export const enrollmentsQuery = ({ user, token }) => queryOptions({
  queryKey: keys.enrollments(user.id),
  queryFn: ({ signal }) => getMyEnrollments(token, signal),
});

function privateQuery(queryKey, path, token) {
  return queryOptions({
    queryKey,
    queryFn: async ({ signal }) => {
      const { data } = await request(path, { token, signal });
      if (data == null) throw new Error("Réponse du serveur invalide.");
      return data;
    },
  });
}

export function playerQuery({ user, token }, courseId) {
  return privateQuery(keys.player(user.id, courseId), "/courses/" + encodeURIComponent(courseId) + "/player", token);
}

export function resourcesQuery({ user, token }, moduleId) {
  return privateQuery(keys.resources(user.id, moduleId), "/modules/" + encodeURIComponent(moduleId) + "/resources", token);
}

export function trainerCoursesQuery({ user, token }, status) {
  const path = "/trainer/courses" + (status ? "?status=" + encodeURIComponent(status) : "");
  return privateQuery([...keys.trainerCourses(user.id), status], path, token);
}

export function builderQuery({ user, token }, courseId) {
  return privateQuery(keys.builder(user.id, courseId), "/courses/" + encodeURIComponent(courseId) + "/builder", token);
}

export function learnersQuery({ user, token }, courseId) {
  return privateQuery(keys.learners(user.id, courseId), "/trainer/courses/" + encodeURIComponent(courseId) + "/learners", token);
}

export const usersQuery = ({ user, token }) => queryOptions({
  queryKey: keys.users(user.id),
  queryFn: ({ signal }) => getUsers(token, signal),
});

export const adminCoursesQuery = ({ user, token }) => queryOptions({
  queryKey: keys.adminCourses(user.id),
  queryFn: ({ signal }) => getAdminCourses(token, signal),
});

export function refreshQueries(client, ...queryKeys) {
  return Promise.all(queryKeys.map(queryKey => client.invalidateQueries({ queryKey })));
}
