import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { sessionExpired } from "../store/authSlice";

export function createQueryClient(store) {
  const session = store.getState().auth;

  function handleError(error) {
    // Une réponse tardive ne doit jamais fermer la session suivante.
    if (error.status === 401 && error.authenticated && store.getState().auth === session) {
      store.dispatch(sessionExpired());
    }
  }

  return new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: (count, error) => count < 1 && error.status >= 500,
      },
      mutations: { retry: false, gcTime: 0 },
    },
  });
}
