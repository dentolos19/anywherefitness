import { useState } from "react";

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
