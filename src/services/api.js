const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export async function request(path, { token, signal, method = "GET", body, file } = {}) {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  const timeout = AbortSignal.timeout(30000);
  const response = await fetch(base + path, {
    method, body, headers,
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
  });
  if (file && response.ok) return response.blob();
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message = result?.errors?.[0]?.message || result?.message || "Requête refusée.";
    throw Object.assign(new Error(message), { status: response.status });
  }
  if (!result) throw new Error("Réponse du serveur invalide.");
  return result;
}

export async function loginUser(email, password) {
  const result = await request("/auth/login", { method: "POST", body: { email, password } });
  if (!result.data?.token) throw new Error("Réponse de connexion invalide.");
  return result.data;
}

export async function getMyProfile(token, signal) {
  const { data } = await request("/auth/me", { token, signal });
  if (!data?.id || !data.role) throw new Error("Réponse du profil invalide.");
  return data;
}

function list(items) {
  if (!Array.isArray(items)) throw new Error("Liste invalide.");
  return items;
}

export async function getCourses(params = {}, signal) {
  const result = await request("/courses?" + new URLSearchParams(params), { signal });
  return list(result.data);
}

export async function getCourseById(courseId, signal) {
  const { data } = await request("/courses/" + encodeURIComponent(courseId), { signal });
  if (!data?._id) throw new Error("Détails du cours invalides.");
  return data;
}

export async function getMyEnrollments(token, signal) {
  return list(await request("/enrollments/me", { token, signal }));
}

export async function enrollInCourse(token, courseId, signal) {
  const result = await request("/courses/" + encodeURIComponent(courseId) + "/enroll", {
    token, signal, method: "POST",
  });
  if (!result.enrollment?._id) throw new Error("Vérifiez votre inscription avant de réessayer.");
  return result.enrollment;
}

export async function getUsers(token) {
  return list((await request("/users", { token })).data);
}

export async function getAdminCourses(token) {
  return list((await request("/admin/courses", { token })).data);
}

async function save(path, token, id, body) {
  const { data } = await request(id ? path + "/" + id : path, {
    token, method: id ? "PUT" : "POST", body,
  });
  if (!data?._id) throw new Error("Réponse invalide. Rechargez la liste.");
  return data;
}

export function saveUser(token, id, values) {
  return save("/users", token, id, values);
}

export function saveCourse(token, id, values) {
  return save("/admin/courses", token, id, values);
}

export async function changeCourseStatus(token, id, status) {
  const { data } = await request("/admin/courses/" + id + "/status", {
    token, method: "PATCH", body: { status },
  });
  if (!data?._id) throw new Error("Statut non confirmé.");
  return data;
}
