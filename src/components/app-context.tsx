import { Alert, Snackbar } from "@mui/material";
import { createContext, type ReactNode, useContext, useState } from "react";

import { type User } from "#/lib/database";

type Severity = "error" | "info" | "success";

type AppContextProps = {
  user: User | undefined;
  setUser: (user: User | undefined) => void;
  notify: (message: string, severity?: Severity) => void;
};

const AppContext = createContext<AppContextProps>({
  user: undefined,
  setUser: () => {},
  notify: () => {},
});

export function useApp() {
  return useContext(AppContext);
}

export default function AppContextProvider(props: { children: ReactNode }) {
  const [user, setUser] = useState<User | undefined>(undefined);
  const [notice, setNotice] = useState<{ message: string; severity: Severity }>({ message: "", severity: "info" });
  const [noticeOpen, setNoticeOpen] = useState(false);

  const notify = (message: string, severity: Severity = "info") => {
    setNotice({ message, severity });
    setNoticeOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        notify,
      }}
    >
      {props.children}
      <Snackbar
        open={noticeOpen}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== "clickaway" && setNoticeOpen(false)}
        sx={{ bottom: { xs: 100, sm: 52 } }}
      >
        <Alert severity={notice.severity} variant={"filled"} onClose={() => setNoticeOpen(false)}>
          {notice.message}
        </Alert>
      </Snackbar>
    </AppContext.Provider>
  );
}
