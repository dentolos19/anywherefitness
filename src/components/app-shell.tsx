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
import { useNavigate, useRouter } from "@tanstack/react-router";
import React, { useState } from "react";

import { useApp } from "#/components/app-context";
import AuthenticationView from "#/components/authentication-view";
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
];

export default function AppShell(props: { children?: React.ReactNode }) {
  const navigate = useNavigate();
  const router = useRouter();

  const { user, setUser } = useApp();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEnhancedEffect(() => {
    if (user) {
      setLoading(false);
      return;
    }
    getUser()
      .then((authUser) => {
        if (authUser) setUser(authUser);
      })
      .catch((error) => console.error("Unable to restore the session.", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Box
      sx={{
        height: "100%",
      }}
    >
      <AppBar>
        <Toolbar>
          <Box sx={{ display: { xs: "none", sm: "flex" }, alignItems: "center" }}>
            <IconButton onClick={() => setOpen(true)}>
              <Menu />
            </IconButton>
            <Box sx={{ height: 50 }}>
              <img src={"/assets/title.png"} />
            </Box>
          </Box>
          <Box sx={{ display: { xs: "block", sm: "none" } }}>
            <IconButton onClick={() => router.history.back()}>
              <ChevronLeft />
            </IconButton>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <Box>
            <Tooltip title={"Notifications"}>
              <IconButton onClick={() => navigate({ to: "/notifications" })}>
                <Notifications />
              </IconButton>
            </Tooltip>
            <Tooltip title={"Profile"}>
              <IconButton onClick={() => navigate({ to: "/profile" })}>
                <AccountCircle />
              </IconButton>
            </Tooltip>
            <Tooltip title={"About"}>
              <IconButton onClick={() => navigate({ to: "/about" })}>
                <Info />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Toolbar>
            <IconButton onClick={() => setOpen(false)}>
              <ChevronLeft />
            </IconButton>
          </Toolbar>
          <Divider />
          <List>
            {navigations.map((navigation, index) => (
              <ListItem
                key={index}
                disablePadding
                sx={{
                  width: 300,
                }}
              >
                <ListItemButton
                  onClick={() => {
                    navigate({ to: navigation.url });
                    setOpen(false);
                  }}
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
        showLabels
        sx={{
          display: { xs: "flex", sm: "none" },
          width: "100vw",
          position: "fixed",
          bottom: 0,
        }}
      >
        {navigations.map((navigation, index) => (
          <BottomNavigationAction
            key={index}
            label={navigation.label}
            icon={navigation.icon}
            onClick={() => navigate({ to: navigation.url })}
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
        <Box sx={{ flex: "1", overflow: "hidden auto" }}>
          {loading ? <Loading /> : user ? props.children : <AuthenticationView />}
        </Box>
        <BottomNavigation sx={{ display: { xs: "flex", sm: "none" } }} />
      </Box>
    </Box>
  );
}
