import { CssBaseline } from "@mui/material";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";

import AppContextProvider from "#/components/app-context";
import AppShell from "#/components/app-shell";
import theme from "#/theme";

export default function AppProvider(props: { children: ReactNode }) {
  return (
    <StyledEngineProvider enableCssLayer>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <AppContextProvider>
          <AppShell>{props.children}</AppShell>
        </AppContextProvider>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
