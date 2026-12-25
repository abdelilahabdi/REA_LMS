import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { enrollInCourse } from "../services/api";
import { enrollmentsQuery, keys, refreshQueries } from "../services/queries";
import { selectRole } from "../store/authSlice";
import { showNotification } from "../store/uiSlice";
import LoadState from "./LoadState";

function LearnerEnrollment({ courseId }) {
  const auth = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const client = useQueryClient();
  const enrollments = useQuery(enrollmentsQuery(auth));
  const enrollmentKey = keys.enrollments(auth.user.id);
  const enroll = useMutation({
    mutationFn: () => enrollInCourse(auth.token, courseId),
    onSuccess: () => refreshQueries(client, enrollmentKey, keys.catalog),
    onError: error => {
      if (error.status === 409) return refreshQueries(client, enrollmentKey);
    },
  });

  if (enrollments.isPending || enrollments.error) return <LoadState {...enrollments} />;
  const existing = enrollments.data.find(item => (item.course?._id || item.course) === courseId);
  if (existing) {
    if (existing.status !== "active" && existing.status !== "completed") {
      return <p role="alert">Votre inscription n'est pas active. Contactez votre formateur.</p>;
    }
    return (
      <div>
        <p role="status">Vous êtes inscrit à ce cours.</p>
        <Link className="primary" to={"/learn/" + courseId}>Continuer la formation</Link>
        <Link to="/dashboard">Voir mes cours</Link>
      </div>
    );
  }

  if (enroll.error || enroll.isSuccess) {
    return (
      <div>
        <p role="alert">{enroll.error?.message || "Vérifiez votre inscription avant de réessayer."}</p>
        <button disabled={enrollments.isFetching} onClick={async () => {
          await enrollments.refetch();
          enroll.reset();
        }}>Vérifier mon inscription</button>
      </div>
    );
  }

  return (
    <button type="button" disabled={enroll.isPending || enrollments.isFetching}
      onClick={() => enroll.mutate(undefined, {
        onSuccess: () => dispatch(showNotification("Inscription confirmée.")),
      })}>
      {enroll.isPending ? "Inscription en cours..." : "S'inscrire au cours"}
    </button>
  );
}

export default function CourseEnrollment({ courseId }) {
  const role = useSelector(selectRole);
  if (!role) {
    return <Link to="/login" state={{ from: "/courses/" + courseId }}>Se connecter pour s'inscrire</Link>;
  }
  if (role !== "learner") return <p>L'inscription aux cours est réservée aux apprenants.</p>;
  return <LearnerEnrollment key={courseId} courseId={courseId} />;
}
