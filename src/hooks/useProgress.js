import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector, useStore } from "react-redux";
import { request } from "../services/api";
import { keys, playerQuery, refreshQueries } from "../services/queries";
import { previewConsultation } from "../utils/progress";

export default function useProgress(courseId, moduleId) {
  const client = useQueryClient();
  const store = useStore();
  const auth = useSelector(state => state.auth);
  const options = playerQuery(auth, courseId);
  const { queryKey } = options;
  const mutationKey = [...queryKey, "progress"];
  const saving = useIsMutating({ mutationKey }) > 0;

  const mutation = useMutation({
    mutationKey,
    mutationFn: resourceId => {
      const path = resourceId ? resourceId + "/consult" : moduleId + "/complete";
      return request("/modules/" + path, { method: "POST", token: auth.token });
    },
    onMutate: async resourceId => {
      await client.cancelQueries({ queryKey });
      if (!resourceId) return;
      const previous = client.getQueryData(queryKey);
      const preview = client.setQueryData(queryKey, program =>
        previewConsultation(program, moduleId, resourceId));
      return { previous, preview };
    },
    onError: (error, resourceId, snapshot) => {
      if (snapshot && snapshot.preview && client.getQueryData(queryKey) === snapshot.preview) {
        client.setQueryData(queryKey, snapshot.previous);
      }
    },
    onSettled: async () => {
      if (store.getState().auth !== auth) return;
      // Le backend recalcule aussi le taux de l'inscription à la lecture du programme.
      await client.invalidateQueries({ queryKey, refetchType: "all" });
      await refreshQueries(client, keys.enrollments(auth.user.id));
    },
  });

  return { saving, error: mutation.error, validate: mutation.mutate };
}
