import { AccountCircle, Campaign, Home, Info, Map, Notifications } from "@mui/icons-material";
import { AppBar, Box, Container, IconButton, Link as TextLink, Toolbar, Tooltip } from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useState } from "react";

import { useApp } from "#/components/app-context";
import AuthenticationView from "#/components/authentication-view";
import Brand from "#/components/brand";
import { LoadError } from "#/components/data-states";
import Loading from "#/components/loading";
import Pin from "#/components/pin";
import { getUser } from "#/lib/database";
import { BRAND_COLOR } from "#/theme";

const sections = [
  { icon: <Home />, label: "Home", paths: ["/"], url: "/" },
  { icon: <Map />, label: "Track", paths: ["/track", "/track/gym"], url: "/track" },
  { icon: <Campaign />, label: "Ads", paths: ["/advertisements"], url: "/advertisements" },
  {
    icon: <AccountCircle />,
    label: "Profile",
    paths: ["/profile", "/profile/goals", "/profile/achievements", "/settings"],
    url: "/profile",
  },
] as const;

/** Pages that show nothing personal, so they need no account. */
const PUBLIC_PATHS = ["/about"];

const MAIN_ID = "main";

export default function AppShell(props: { children?: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { user, setUser } = useApp();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const restoreSession = () => {
    setFailed(false);
    setLoading(true);
    getUser()
      .then(setUser, () => setFailed(true))
      .finally(() => setLoading(false));
  };
  useEnhancedEffect(restoreSession, []);

  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", minHeight: "100dvh", paddingBottom: "var(--bottom-inset)" }}
      // Without an account there is no navigation at the bottom to keep clear of.
      style={user ? undefined : ({ "--bottom-inset": "var(--concept-notice-height)" } as CSSProperties)}
    >
      <TextLink
        href={`#${MAIN_ID}`}
        sx={{
          "&:not(:focus)": { clipPath: "inset(50%)", height: "1px", overflow: "hidden", width: "1px" },
          bgcolor: "background.paper",
          borderRadius: 1,
          left: 8,
          padding: 1.5,
          position: "fixed",
          top: 8,
          zIndex: 1300,
        }}
      >
        Skip to Content
      </TextLink>
      <AppBar position={"sticky"} elevation={0} enableColorOnDark sx={{ bgcolor: BRAND_COLOR, color: "#fff" }}>
        <Toolbar sx={{ gap: 1, height: "var(--header-height)" }}>
          <Box
            component={Link}
            to={"/"}
            sx={{
              alignItems: "center",
              borderRadius: 1,
              color: "inherit",
              display: "inline-flex",
              justifyContent: "center",
              marginRight: 1,
              minHeight: 48,
              minWidth: 48,
              paddingBlock: 0.5,
            }}
          >
            <Brand compact />
          </Box>
          {user && <Navigation pathname={pathname} />}
          <Box sx={{ display: "flex", marginLeft: "auto", marginRight: { xs: -1, sm: 0 } }}>
            {user && (
              <Tooltip title={"Notifications"}>
                <IconButton color={"inherit"} component={Link} to={"/notifications"}>
                  <Notifications />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title={"About"}>
              <IconButton color={"inherit"} component={Link} to={"/about"}>
                <Info />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component={"main"}
        id={MAIN_ID}
        tabIndex={-1}
        sx={{ "&&:focus-visible": { boxShadow: "none !important", outline: "none !important" }, flex: 1 }}
      >
        {user || PUBLIC_PATHS.includes(pathname) ? (
          props.children
        ) : loading ? (
          <Loading />
        ) : failed ? (
          <Container maxWidth={"sm"} sx={{ paddingBlock: 3 }}>
            <LoadError onRetry={restoreSession}>Your session could not be restored.</LoadError>
          </Container>
        ) : (
          <AuthenticationView />
        )}
      </Box>
    </Box>
  );
}

/** The main sections: a bar at the bottom of a phone, within reach of a thumb, and links in the header elsewhere. */
function Navigation(props: { pathname: string }) {
  return (
    <Box
      component={"nav"}
      aria-label={"Main"}
      sx={{
        display: "flex",
        height: { xs: "var(--navigation-height)", sm: "100%" },
        "@media (max-width: 599.95px)": {
          bgcolor: "background.paper",
          borderTop: 1,
          borderColor: "divider",
          bottom: "var(--concept-notice-height)",
          insetInline: 0,
          position: "fixed",
        },
      }}
    >
      {sections.map(({ icon, label, paths, url }) => {
        const selected = (paths as readonly string[]).includes(props.pathname);
        return (
          <Box
            key={url}
            component={Link}
            to={url}
            aria-current={props.pathname === url ? "page" : selected ? "true" : undefined}
            sx={{
              "& svg:not([viewBox='0 0 12 17'])": { display: { sm: "none" }, fontSize: 26 },
              "&:hover": { color: { xs: "text.primary", sm: "#fff" } },
              alignItems: "center",
              color: selected
                ? { xs: "primary.main", sm: "#fff" }
                : { xs: "text.secondary", sm: "rgb(255 255 255 / 85%)" },
              display: "flex",
              flex: { xs: 1, sm: "none" },
              flexDirection: "column",
              fontSize: { xs: "0.875rem", sm: "1.0625rem" },
              fontWeight: selected ? 800 : 500,
              gap: "2px",
              justifyContent: { xs: "flex-end", sm: "center" },
              lineHeight: 1.2,
              paddingBottom: { xs: "7px", sm: 0 },
              paddingInline: { xs: 0, sm: 2 },
              position: "relative",
              textDecoration: "none",
            }}
          >
            {selected && <Pin />}
            {icon}
            {label}
          </Box>
        );
      })}
    </Box>
  );
}
