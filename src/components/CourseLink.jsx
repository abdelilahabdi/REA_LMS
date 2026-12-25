import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { detailQuery } from "../services/queries";

export default function CourseLink({ courseId, children }) {
  const client = useQueryClient();
  const prefetch = () => client.prefetchQuery(detailQuery(courseId));
  return (
    <Link to={"/courses/" + courseId} onMouseEnter={prefetch} onFocus={prefetch}>
      {children}
    </Link>
  );
}
