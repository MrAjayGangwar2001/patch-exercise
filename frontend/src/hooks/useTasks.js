import { useState, useEffect } from 'react';
import { fetchTasks } from '../api';

const SEARCH_DEBOUNCE_MS = 300;

export function useTasks(query, status, page, pageSize) {
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debounce the raw query so we don't fire a request on every keystroke.
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeoutId);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchTasks({ query: debouncedQuery, status, page, pageSize })
      .then((data) => {
        if (cancelled) return;
        setTasks(data.items);
        setTotal(data.total);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    // Guard against out-of-order responses: if a newer request starts
    // before an older one resolves, ignore the older one's result.
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, status, page, pageSize]);

  return { tasks, total, loading, error };
}
