import { createContext, useContext } from "react";

import { type User } from "#/lib/client";

export type Severity = "error" | "info" | "success";

type AppContextProps = {
  user: User | undefined;
  setUser: (user: User | undefined) => void;
  notify: (message: string, severity?: Severity) => void;
};

export const AppContext = createContext<AppContextProps | null>(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside <SessionProvider>.");
  return context;
}
