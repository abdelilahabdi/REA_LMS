import httpClient from "./httpClient";

export async function loginUser(email, password) {
  const response = await httpClient.post("/auth/login", {
    email: email,
    password: password,
  });

  const result = response.data;

  if (!result || !result.data || !result.data.token) {
    throw new Error("Réponse de connexion invalide.");
  }

  return result.data;
}

export async function getMyProfile(token, signal) {
  const response = await httpClient.get("/auth/me", {
    authToken: token,
    signal: signal,
  });

  const result = response.data;

  if (!result || !result.data || !result.data.id || !result.data.role) {
    throw new Error("Réponse du profil invalide.");
  }

  return result.data;
}

export async function getCourses(params = {}, signal) {
  const response = await httpClient.get("/courses", {
    params: params,
    signal: signal,
  });

  const result = response.data;

  if (!result || !Array.isArray(result.data)) {
    throw new Error("Le serveur a renvoyé une liste de cours invalide.");
  }

  return result.data;
}

export async function getCourseById(courseId, signal) {
  const response = await httpClient.get(
    "/courses/" + encodeURIComponent(courseId),
    { signal: signal }
  );

  const result = response.data;

  if (!result || !result.data || !result.data._id) {
    throw new Error("Les détails du cours sont invalides.");
  }

  return result.data;
}

export async function getMyEnrollments(token, signal) {
  const response = await httpClient.get("/enrollments/me", {
    authToken: token,
    signal: signal,
  });

  const enrollments = response.data;

  if (!Array.isArray(enrollments)) {
    throw new Error("Le serveur a renvoyé une liste d'inscriptions invalide.");
  }

  return enrollments;
}

export async function enrollInCourse(token, courseId, signal) {
  const response = await httpClient.post(
    "/courses/" + encodeURIComponent(courseId) + "/enroll",
    {},
    {
      authToken: token,
      signal: signal,
    }
  );

  const result = response.data;

  if (!result || !result.enrollment || !result.enrollment._id) {
    throw new Error(
      "Réponse invalide. Vérifiez votre inscription avant de réessayer."
    );
  }

  return result.enrollment;
}

export async function getUsers(token) {
  const response = await httpClient.get("/users", {
    authToken: token,
  });

  const result = response.data;

  if (!result || !Array.isArray(result.data)) {
    throw new Error("Le serveur a renvoyé une liste d'utilisateurs invalide.");
  }

  return result.data;
}

export async function saveUser(token, userId, values) {
  let path = "/users";
  let method = "POST";

  if (userId) {
    path = "/users/" + userId;
    method = "PUT";
  }

  const response = await httpClient.request({
    url: path,
    method: method,
    authToken: token,
    data: values,
  });

  const result = response.data;

  if (!result || !result.data || !result.data._id) {
    throw new Error("Réponse du serveur invalide. Rechargez la liste.");
  }

  return result.data;
}

async function adminCourseRequest(token, path, method, values) {
  const response = await httpClient.request({
    url: "/admin/courses" + path,
    method: method,
    authToken: token,
    data: values,
  });

  const result = response.data;

  if (!result || result.data === undefined) {
    throw new Error("Réponse du serveur invalide. Rechargez la liste.");
  }

  return result.data;
}

export async function getAdminCourses(token) {
  const courses = await adminCourseRequest(token, "", "GET");

  if (!Array.isArray(courses)) {
    throw new Error("Liste des cours invalide.");
  }

  return courses;
}

export async function saveCourse(token, courseId, values) {
  let path = "";
  let method = "POST";

  if (courseId) {
    path = "/" + courseId;
    method = "PUT";
  }

  const course = await adminCourseRequest(token, path, method, values);

  if (!course || !course._id) {
    throw new Error("Réponse du serveur invalide. Rechargez la liste.");
  }

  return course;
}

export async function changeCourseStatus(token, courseId, status) {
  const course = await adminCourseRequest(
    token,
    "/" + courseId + "/status",
    "PATCH",
    { status: status }
  );

  if (!course || !course._id) {
    throw new Error("Réponse du serveur invalide. Rechargez la liste.");
  }

  return course;
}