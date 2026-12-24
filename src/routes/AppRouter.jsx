import { Link, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AuthenticatedLayout from "../layouts/AuthenticatedLayout";
import AdminLayout from "../layouts/AdminLayout";
import LearnerLayout from "../layouts/LearnerLayout";
import LoginPage from "../pages/LoginPage";
import UserManagement from "../components/UserManagement";
import CourseManagement from "../components/CourseManagement";
import useAuth from "../hooks/useAuth";
import CatalogPage from "../pages/CatalogPage";
import CourseDetailPage from "../pages/CourseDetailPage";
import CoursePlayerPage from "../pages/CoursePlayerPage";
import TrainerCoursesPage from "../pages/TrainerCoursesPage";
import CourseBuilderPage from "../pages/CourseBuilderPage";
import TrainerLearnersPage from "../pages/TrainerLearnersPage";
import useCourseData from "../hooks/useCourseData";

function HomePage() {
  const { courses, isLoading, error, reload } = useCourseData("", "", "", "popularity");
  const { isAuthenticated } = useAuth();

  let linkText = "Se connecter";

  if (isAuthenticated) {
    linkText = "Accéder à mon espace";
  }

  return (
    <main>
      <h1>EduLearn</h1>
      <p>Bienvenue sur notre plateforme de formation.</p>
      <p>
        <Link to="/courses">Explorer le catalogue</Link>
      </p>
      <Link to="/login">{linkText}</Link>
      <section>
        <h2>Cours à la une</h2>
        {isLoading && <p role="status">Chargement…</p>}
        {error && <p role="alert">{error} <button onClick={reload}>Réessayer</button></p>}
        {!isLoading && !error && courses.length === 0 && <p>Aucun cours publié.</p>}
        {courses.slice(0, 3).map(course => (
          <article key={course._id} className="catalog-card">
            <h3><Link to={"/courses/" + course._id}>{course.title}</Link></h3>
            <p>{course.description}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

function UsersPage() {
  const { token, expireSession } = useAuth();

  return (
    <UserManagement
      token={token}
      onSessionExpired={expireSession}
    />
  );
}

function AdminCoursesPage() {
  const { token, expireSession } = useAuth();

  return (
    <CourseManagement
      token={token}
      onSessionExpired={expireSession}
    />
  );
}

function LearnerDashboardPage() {
  const { token, expireSession } = useAuth();

  return (
    <LearnerLayout
      token={token}
      onSessionExpired={expireSession}
    />
  );
}

function UnauthorizedPage() {
  return (
    <main>
      <h1>403 — Accès refusé</h1>
      <p>Votre rôle ne permet pas d'accéder à cette page.</p>
      <Link to="/">Retour à l'accueil</Link>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main>
      <h1>404 — Page introuvable</h1>
      <Link to="/">Retour à l'accueil</Link>
    </main>
  );
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/courses" element={<CatalogPage />} />

      <Route
        path="/courses/:courseId"
        element={<CourseDetailPage />}
       />


      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                index
                element={<p>Choisissez une rubrique dans le menu.</p>}
              />

              <Route path="users" element={<UsersPage />} />
              <Route path="courses" element={<AdminCoursesPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["learner"]} />}>
            <Route path="/learn/:courseId" element={<CoursePlayerPage />} />
            <Route path="/learn/:courseId/modules/:moduleId" element={<CoursePlayerPage />} />
            <Route
              path="/dashboard"
              element={<LearnerDashboardPage />}
            />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["trainer"]} />}>
            <Route path="/trainer/courses" element={<TrainerCoursesPage />} />
            <Route path="/trainer/courses/:courseId/builder" element={<CourseBuilderPage />} />
            <Route path="/trainer/courses/:courseId/learners" element={<TrainerLearnersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRouter;