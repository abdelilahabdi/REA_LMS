import { useEffect, useRef, useState } from "react";
import useAuth from "./useAuth";
import { request } from "../services/api";

export default function useAction() {
  const { token, expireSession } = useAuth();
  const pending = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => pending.current?.abort(), []);

  async function run(path, options, onSuccess) {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setSaving(true);
    setError("");
    try {
      const result = await request(path, { method: "POST", ...options, token, signal: controller.signal });
      if (!controller.signal.aborted) onSuccess(result);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error.status === 401) expireSession();
      else setError(error.message);
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setSaving(false);
    }
  }

  return { run, saving, error };
}
