import { useEffect, useState } from "react";
import { matchApi } from "../api/client";

/** Match list, refreshed every few seconds so scores stay current. */
export function useMatches(intervalMs = 5000) {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = () =>
      matchApi
        .list()
        .then((data) => active && (setMatches(data), setError("")))
        .catch((err) => active && setError(err.userMessage || "Failed to load matches."))
        .finally(() => active && setLoading(false));
    load();
    const timer = setInterval(() => !document.hidden && load(), intervalMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [intervalMs]);

  return { matches, loading, error };
}
