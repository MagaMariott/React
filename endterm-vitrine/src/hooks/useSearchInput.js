import { useEffect, useRef, useState } from "react";
import { useDebounce } from "./useDebounce.js";

/**
 * A search box whose committed value lives somewhere else (here: the URL).
 * Typing updates `draft` at once; `commit` is called only after the typing pauses.
 * If the committed value changes from outside (Back button, "Clear filters"), the box follows.
 *
 * @param {string} committed the value currently in the URL
 * @param {(text: string) => void} commit writes a new value to the URL
 * @returns {[string, (text: string) => void]} draft and its setter
 */
export function useSearchInput(committed, commit, delay = 350) {
  const [draft, setDraft] = useState(committed);
  const debounced = useDebounce(draft, delay);
  // The last value this hook knows to be in the URL. It stops the two effects from
  // answering each other, and stops a commit when nothing actually changed.
  const known = useRef(committed);
  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    const text = debounced.trim();
    if (text === known.current) return;
    known.current = text;
    commitRef.current(text);
  }, [debounced]);

  useEffect(() => {
    if (committed === known.current) return;
    known.current = committed;
    setDraft(committed);
  }, [committed]);

  return [draft, setDraft];
}
