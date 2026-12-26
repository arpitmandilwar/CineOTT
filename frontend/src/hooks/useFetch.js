import { useEffect, useState } from "react";
import { apiGet } from "../services/api.js";

export default function useFetch(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });

    apiGet(path, controller.signal)
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setState({ data: null, error: error.message, loading: false });
        }
      });

    return () => controller.abort();
  }, [path, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}