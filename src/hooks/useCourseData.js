import { useQuery } from "@tanstack/react-query";
import { catalogQuery } from "../services/queries";

export default function useCourseData(category, level, keyword, sortBy) {
  const query = useQuery(catalogQuery({ category, level, keyword, sortBy }));
  return {
    courses: query.data || [],
    isLoading: query.isPending,
    error: query.error?.message || "",
    reload: query.refetch,
  };
}
