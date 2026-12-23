import { useEffect, useState } from "react";

/** Loads data when a view opens. `data` stays undefined until it arrives. */
export function useResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);

  const reload = () => {
    setFailed(false);
    load().then(setData, () => setFailed(true));
  };
  // Callers pass a new function on every render, so only a retry loads again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reload, []);

  return { data, failed, reload, setData };
}

/** Tracks a write: whether it is pending, and the message to show when it fails. */
export function useAction() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    setPending(true);
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong. Try again.");
    }
    setPending(false);
  };

  return { error, pending, run, setError };
}
