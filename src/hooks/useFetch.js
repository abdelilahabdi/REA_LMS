import { useEffect, useState } from "react";
import useAuth from "./useAuth";
import { request } from "../services/api";

export default function useFetch(path) {
  const { token, expireSession } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const { data } = await request(path, { token, signal });
        if (!signal.aborted) setResult({ path, token, attempt, data });
      } catch (error) {
        if (signal.aborted) return;
        if (error.status === 401) expireSession();
        else setResult({ path, token, attempt, error });
      }
    }
    load();
    return () => controller.abort();
  }, [path, token, attempt, expireSession]);

  const current = result?.path === path && result?.token === token && result?.attempt === attempt;
  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: Boolean(path) && !current,
    reload: () => setAttempt(previous => previous + 1),
  };
}
