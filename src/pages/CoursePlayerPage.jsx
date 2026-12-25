import { Link, Navigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { playerQuery } from "../services/queries";
import LoadState from "../components/LoadState";
import ModuleSidebar from "../components/player/ModuleSidebar";
import ModuleContent from "../components/player/ModuleContent";

export default function CoursePlayerPage() {
  const { courseId, moduleId } = useParams();
  const auth = useSelector(state => state.auth);
  const program = useQuery(playerQuery(auth, courseId));
  if (!program.data || program.error) {
    return (
      <section>
        <Link to="/dashboard">Mes cours</Link>
        <LoadState {...program} />
        {program.error?.status === 403 && <Link to={"/courses/" + courseId}>Voir les inscriptions</Link>}
      </section>
    );
  }

  const { course, progress, modules } = program.data;
  const current = modules.find(item => item.state === "accessible" || item.state === "in_progress");
  const resume = current || modules[0];
  const base = "/learn/" + course._id + "/modules/";
  if (!moduleId && resume) return <Navigate replace to={base + resume._id} />;
  const selected = modules.find(item => item._id === moduleId);

  return (
    <>
      <Link to="/dashboard">Mes cours</Link>
      <h2>{course.title}</h2>
      <label htmlFor="progress">Progression du cours · {progress.percentage} %</label>
      <progress id="progress" max="100" value={progress.percentage} />
      {modules.length === 0 ? <p>Aucun module publié.</p> : (
        <div className="player">
          <ModuleSidebar modules={modules} base={base} />
          {!selected ? <p role="alert">Module introuvable.</p> :
            selected.state === "locked" ? (
              <section>
                <p role="alert">Module verrouillé. Terminez les modules précédents pour y accéder.</p>
                <Link to={base + resume._id}>Reprendre la formation</Link>
              </section>
            ) : (
              <ModuleContent key={selected._id} item={selected} courseId={course._id}
                next={current && base + current._id} />
            )}
        </div>
      )}
    </>
  );
}
