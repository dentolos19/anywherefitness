import { CssBaseline } from "@mui/material";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";

import AppShell from "#/components/app-shell";
import SessionProvider from "#/components/session-provider";
import theme, { THEME_STORAGE } from "#/lib/theme";

export default function AppProvider(props: { children: ReactNode }) {
  return (
    <StyledEngineProvider enableCssLayer>
      <ThemeProvider theme={theme} {...THEME_STORAGE}>
        <CssBaseline enableColorScheme />
        <SessionProvider>
          <AppShell>{props.children}</AppShell>
        </SessionProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
