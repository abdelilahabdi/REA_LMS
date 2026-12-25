import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSelector, useStore } from "react-redux";
import { request } from "../services/api";
import { refreshQueries } from "../services/queries";

export default function useAction(invalidate = []) {
  const store = useStore();
  const session = useSelector(state => state.auth);
  const client = useQueryClient();
  const action = useMutation({
    mutationFn: ({ path, options }) => request(path, { method: "POST", ...options, token: session.token }),
    onSuccess: (result, { afterSave }) => {
      if (store.getState().auth !== session) return;
      afterSave?.(result);
      return refreshQueries(client, ...invalidate);
    },
  });

  function run(path, options, onSuccess) {
    if (action.isPending) return;
    action.mutate({ path, options, afterSave: onSuccess });
  }

  return { run, saving: action.isPending, error: action.error?.message, reset: action.reset };
}
