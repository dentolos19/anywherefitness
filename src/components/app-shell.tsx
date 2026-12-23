import {
  AccountCircle,
  ChevronLeft,
  EmojiPeople,
  Home,
  Info,
  Menu,
  Notifications,
  Timeline,
} from "@mui/icons-material";
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
} from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { Link, useCanGoBack, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import React, { useState } from "react";

import { useApp } from "#/components/app-context";
import AuthenticationView from "#/components/authentication-view";
import { LoadError } from "#/components/data-states";
import Loading from "#/components/loading";
import { getUser } from "#/lib/database";

const navigations = [
  {
    label: "Home",
    icon: <Home />,
    url: "/",
  },
  {
    label: "Track",
    icon: <Timeline />,
    url: "/track",
  },
  {
    label: "Ads",
    icon: <EmojiPeople />,
    url: "/advertisements",
  },
] as const;

export default function AppShell(props: { children?: React.ReactNode }) {
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const pathname = useLocation({ select: (location) => location.pathname });

  const { user, setUser } = useApp();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  const section = navigations.find(({ url }) => pathname === url || (url !== "/" && pathname.startsWith(`${url}/`)));

  const restoreSession = () => {
    setFailed(false);
    setLoading(true);
    getUser()
      .then(setUser, () => setFailed(true))
      .finally(() => setLoading(false));
  };
  useEnhancedEffect(restoreSession, []);

  const handleBack = () => {
    if (canGoBack) router.history.back();
    else void navigate({ to: "/" });
  };

  return (
    <Box
      sx={{
        height: "100%",
      }}
    >
      <AppBar>
        <Toolbar>
          <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}>
            <IconButton aria-label={"Open Menu"} onClick={() => setOpen(true)}>
              <Menu />
            </IconButton>
            <Box sx={{ height: 50 }}>
              <img src={"/assets/title.png"} alt={"Anywhere Fitness"} />
            </Box>
          </Box>
          <Box sx={{ display: { xs: "block", sm: "none" } }}>
            <IconButton aria-label={"Back"} onClick={handleBack}>
              <ChevronLeft />
            </IconButton>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <Box>
            <Tooltip title={"Notifications"}>
              <IconButton component={Link} to={"/notifications"}>
                <Notifications />
              </IconButton>
            </Tooltip>
            <Tooltip title={"Profile"}>
              <IconButton component={Link} to={"/profile"}>
                <AccountCircle />
              </IconButton>
            </Tooltip>
            <Tooltip title={"About"}>
              <IconButton component={Link} to={"/about"}>
                <Info />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
        <Drawer open={open} onClose={() => setOpen(false)} slotProps={{ paper: { "aria-label": "Menu" } }}>
          <Toolbar>
            <IconButton aria-label={"Close Menu"} onClick={() => setOpen(false)}>
              <ChevronLeft />
            </IconButton>
          </Toolbar>
          <Divider />
          <List>
            {navigations.map((navigation) => (
              <ListItem
                key={navigation.url}
                disablePadding
                sx={{
                  width: 300,
                }}
              >
                <ListItemButton
                  component={Link}
                  to={navigation.url}
                  selected={navigation === section}
                  onClick={() => setOpen(false)}
                >
                  <ListItemIcon>{navigation.icon}</ListItemIcon>
                  <ListItemText>{navigation.label}</ListItemText>
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Drawer>
      </AppBar>
      <BottomNavigation
        component={"nav"}
        aria-label={"Main"}
        showLabels
        value={section?.url ?? null}
        sx={{
          display: { xs: "flex", sm: "none" },
          width: "100vw",
          position: "fixed",
          bottom: "var(--concept-notice-height)",
        }}
      >
        {navigations.map((navigation) => (
          <BottomNavigationAction
            key={navigation.url}
            label={navigation.label}
            icon={navigation.icon}
            component={Link}
            to={navigation.url}
            value={navigation.url}
          />
        ))}
      </BottomNavigation>
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Toolbar />
        <Box component={"main"} sx={{ flex: "1", overflow: "hidden auto", position: "relative" }}>
          {loading ? (
            <Loading />
          ) : failed ? (
            <Container sx={{ my: 2, maxWidth: 500 }}>
              <LoadError onRetry={restoreSession}>Your session could not be restored.</LoadError>
            </Container>
          ) : user ? (
            props.children
          ) : (
            <AuthenticationView />
          )}
        </Box>
        <BottomNavigation sx={{ display: { xs: "flex", sm: "none" } }} />
      </Box>
    </Box>
  );
}
