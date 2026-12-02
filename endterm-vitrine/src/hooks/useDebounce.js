import { useEffect, useState } from "react";

// Returns `value`, but only after it has stopped changing for `delay` milliseconds.
// Each change restarts the timer, so typing "bowl" sends one search, not four.
export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
