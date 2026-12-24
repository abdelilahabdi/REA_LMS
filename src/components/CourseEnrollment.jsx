import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  getMyEnrollments,
  enrollInCourse,
} from "../services/api";

function LearnerEnrollment({
  courseId,
  token,
  expireSession,
  onReload,
}) {
  const navigate = useNavigate();

  const [enrollment, setEnrollment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const requestController = useRef(null);

  useEffect(function () {
    const controller = new AbortController();
    requestController.current = controller;

    async function checkEnrollment() {
      try {
        const enrollments = await getMyEnrollments(
          token,
          controller.signal
        );

        if (controller.signal.aborted) {
          return;
        }

        const foundEnrollment = enrollments.find(function (item) {
          let enrolledCourseId = item.course;

          if (item.course && typeof item.course === "object") {
            enrolledCourseId = item.course._id;
          }

          return enrolledCourseId === courseId;
        });

        setEnrollment(foundEnrollment || null);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error.status === 401) {
          expireSession();

          navigate("/login", {
            replace: true,
            state: {
              from: "/courses/" + courseId,
            },
          });
        } else if (error.status === 403) {
          setLoadError("Accès refusé.");
        } else {
          setLoadError(
            error.message || "Impossible de vérifier votre inscription."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    checkEnrollment();

    return function () {
      controller.abort();
    };
  }, [courseId, token, expireSession, navigate]);

  async function handleEnroll() {
    const controller = requestController.current;

    if (isSaving || !controller || controller.signal.aborted) {
      return;
    }

    setIsSaving(true);
    setActionError("");

    try {
      const createdEnrollment = await enrollInCourse(
        token,
        courseId,
        controller.signal
      );

      if (controller.signal.aborted) {
        return;
      }

      setEnrollment(createdEnrollment);
    } catch (error) {
      if (controller.signal.aborted) {
        return;
      }

      if (error.status === 401) {
        expireSession();

        navigate("/login", {
          replace: true,
          state: {
            from: "/courses/" + courseId,
          },
        });
      } else if (error.status === 403) {
        setActionError("Accès refusé.");
      } else if (error.status === 409) {
        setActionError(
          "Une inscription existe déjà. Vérifiez votre inscription."
        );
      } else {
        setActionError(
          error.message || "Impossible de vous inscrire à ce cours."
        );
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSaving(false);
      }
    }
  }

  if (isLoading) {
    return (
      <p role="status">
        Vérification de votre inscription...
      </p>
    );
  }

  if (loadError !== "") {
    return (
      <div>
        <p role="alert">{loadError}</p>

        <button type="button" onClick={onReload}>
          Réessayer
        </button>
      </div>
    );
  }

  if (enrollment) {
    if (
      enrollment.status === "active" ||
      enrollment.status === "completed"
    ) {
      return (
        <div>
          <p role="status">Vous êtes inscrit à ce cours.</p>
          <Link className="primary" to={"/learn/" + courseId}>Continuer la formation</Link>
          <Link to="/dashboard">Voir mes cours</Link>
        </div>
      );
    }

    return (
      <p role="alert">
        Votre inscription n'est pas active.
        Contactez votre formateur.
      </p>
    );
  }

  if (actionError !== "") {
    return (
      <div>
        <p role="alert">{actionError}</p>

        <button type="button" onClick={onReload}>
          Vérifier mon inscription
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleEnroll}
      disabled={isSaving}
    >
      {isSaving ? "Inscription en cours..." : "S'inscrire au cours"}
    </button>
  );
}

function CourseEnrollment({ courseId }) {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    expireSession,
  } = useAuth();

  const [attempt, setAttempt] = useState(0);

  function handleReload() {
    setAttempt(function (currentAttempt) {
      return currentAttempt + 1;
    });
  }

  if (isLoading) {
    return <p role="status">Vérification de la session...</p>;
  }

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        state={{
          from: "/courses/" + courseId,
        }}
      >
        Se connecter pour s'inscrire
      </Link>
    );
  }

  if (user.role !== "learner") {
    return (
      <p>L'inscription aux cours est réservée aux apprenants.</p>
    );
  }

  return (
    <LearnerEnrollment
      key={courseId + "-" + token + "-" + attempt}
      courseId={courseId}
      token={token}
      expireSession={expireSession}
      onReload={handleReload}
    />
  );
}

export default CourseEnrollment;