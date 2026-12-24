import { NavLink } from "react-router-dom";

const labels = {
  completed: "✓ Terminé",
  accessible: "○ Accessible",
  in_progress: "◐ En cours",
};

export default function ModuleSidebar({ modules, base }) {
  return (
    <nav className="syllabus" aria-label="Programme du cours">
      {modules.map(item => item.state === "locked" ? (
        <div key={item._id} aria-disabled="true" title="Terminez les modules précédents">
          {item.title}
          <small>🔒 Verrouillé · Terminez les modules précédents</small>
        </div>
      ) : (
        <NavLink key={item._id} to={base + item._id}>
          {item.title}
          <small>{labels[item.state]}</small>
        </NavLink>
      ))}
    </nav>
  );
}
