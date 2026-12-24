import { AccountCircle, Campaign, Home, Info, Map, Notifications } from "@mui/icons-material";
import { Box, Container, IconButton, Link as TextLink, Tooltip } from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { type CSSProperties, type ReactNode, useState } from "react";

import AuthenticationView from "#/components/authentication-view";
import Brand from "#/components/brand";
import Loading from "#/components/loading";
import Pin from "#/components/pin";
import { LoadError } from "#/components/ui/data-states";
import { useApp } from "#/hooks/use-app";
import { getUser } from "#/lib/client";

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
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: user ? "row" : "column" },
        minHeight: "100dvh",
        paddingBottom: "var(--bottom-inset)",
      }}
      // Without an account there is no navigation at the bottom to keep clear of, and the header stays at the top.
      style={
        user
          ? undefined
          : ({ "--bottom-inset": "var(--concept-notice-height)", "--header-height": "4rem" } as CSSProperties)
      }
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
      <Header pathname={pathname} signedIn={user !== undefined} />
      <Box
        component={"main"}
        id={MAIN_ID}
        tabIndex={-1}
        sx={{
          "&&:focus-visible": { boxShadow: "none !important", outline: "none !important" },
          flex: 1,
          minWidth: 0,
          viewTransitionName: "content",
        }}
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

/** The brand and the navigation: a bar on phones and without an account, and a sidebar elsewhere. */
function Header(props: { pathname: string; signedIn: boolean }) {
  return (
    <Box
      component={"header"}
      sx={{
        bgcolor: "background.default",
        display: "flex",
        height: "var(--header-height)",
        position: "sticky",
        top: 0,
        zIndex: "appBar",
        ...(!props.signedIn && { alignItems: "center", paddingInline: 2 }),
        ...(props.signedIn && {
          alignItems: { xs: "center", sm: "stretch" },
          borderRight: { sm: "1px solid var(--mui-palette-divider)" },
          flex: "none",
          flexDirection: { sm: "column" },
          gap: { sm: 0.5 },
          height: { xs: "var(--header-height)", sm: "calc(100dvh - var(--concept-notice-height))" },
          paddingBlock: { sm: 2 },
          paddingInline: { xs: 2, sm: 1, md: 1.5 },
          width: { sm: 96, md: 256 },
        }),
      }}
    >
      <Box
        component={Link}
        to={"/"}
        sx={{
          alignItems: "center",
          borderRadius: 1,
          color: "inherit",
          display: "inline-flex",
          justifyContent: { sm: "center", md: "flex-start" },
          marginBottom: { sm: props.signedIn ? 2 : 0 },
          minHeight: 48,
          minWidth: 48,
          paddingInline: { md: 1 },
          textDecoration: "none",
        }}
      >
        <Brand compact={props.signedIn} />
      </Box>
      {props.signedIn && <Navigation pathname={props.pathname} />}
      <Box
        sx={{
          display: "flex",
          marginLeft: { xs: "auto", sm: props.signedIn ? 0 : "auto" },
          marginRight: { xs: -1, sm: 0 },
          ...(props.signedIn && {
            flexDirection: { sm: "column", md: "row" },
            alignItems: { sm: "center" },
            marginTop: { sm: "auto" },
          }),
        }}
      >
        {props.signedIn && (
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
    </Box>
  );
}

/** The main sections: a bar at the bottom of a phone, within reach of a thumb, and a list in the sidebar elsewhere. */
function Navigation(props: { pathname: string }) {
  return (
    <Box
      component={"nav"}
      aria-label={"Main"}
      sx={{
        display: "flex",
        flexDirection: { sm: "column" },
        gap: { sm: 0.5 },
        "@media (max-width: 599.95px)": {
          bgcolor: "background.paper",
          borderTop: 1,
          borderColor: "divider",
          bottom: "var(--concept-notice-height)",
          height: "var(--navigation-height)",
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
              "& svg:not([viewBox='0 0 12 17'])": { fontSize: 26 },
              "&:hover": { bgcolor: { sm: "action.hover" }, color: "text.primary" },
              alignItems: "center",
              bgcolor: { sm: selected ? "background.paper" : undefined },
              borderRadius: { sm: 1 },
              color: selected ? { xs: "primary.main", sm: "text.primary" } : "text.secondary",
              display: "flex",
              flex: { xs: 1, sm: "none" },
              flexDirection: { xs: "column", md: "row" },
              fontSize: { xs: "0.875rem", md: "1.0625rem" },
              fontWeight: selected ? 700 : 500,
              gap: { xs: "2px", md: 1.5 },
              justifyContent: { xs: "flex-end", sm: "center", md: "flex-start" },
              lineHeight: 1.2,
              minHeight: { sm: 64, md: 52 },
              paddingBottom: { xs: "7px", sm: 0 },
              paddingInline: { md: 1.5 },
              position: "relative",
              textDecoration: "none",
              transition: "background-color 150ms, color 150ms",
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
