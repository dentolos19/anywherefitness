import { ChevronRight, EmojiEvents, FitnessCenter, Flag, Info, Settings } from "@mui/icons-material";
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Tab, Tabs, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import Page, { Section } from "#/components/page";
import UserAvatar from "#/components/user-avatar";
import { createHead } from "#/lib/head";

const links = [
  { icon: <Flag />, label: "Goals", url: "/profile/goals" },
  { icon: <FitnessCenter />, label: "Gym Workouts", url: "/track/gym" },
  { icon: <EmojiEvents />, label: "Achievements", url: "/profile/achievements" },
  { icon: <Settings />, label: "Settings", url: "/settings" },
  { icon: <Info />, label: "About", url: "/about" },
] as const;

export const Route = createFileRoute("/profile/")({ component: Profile, head: createHead("Profile") });

function Profile() {
  const { user } = useApp();
  const [range, setRange] = useState<"weekly" | "monthly" | "yearly">("weekly");

  return (
    <Page title={"Profile"}>
      <Section>
        <Box sx={{ alignItems: "center", display: "flex", gap: 2, padding: 2 }}>
          <UserAvatar user={user} size={88} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant={"h2"} sx={{ fontSize: "1.75rem", overflowWrap: "anywhere" }}>
              {user?.name}
            </Typography>
            <Typography color={"textSecondary"} sx={{ overflowWrap: "anywhere" }}>
              {user?.username}
            </Typography>
            <Typography color={"textSecondary"}>Rookie</Typography>
          </Box>
        </Box>
      </Section>
      <Section>
        <List disablePadding>
          {links.map((link, index) => (
            <ListItem key={link.url} disablePadding divider={index < links.length - 1}>
              <ListItemButton component={Link} to={link.url} sx={{ minHeight: 64 }}>
                <ListItemIcon sx={{ color: "primary.main", minWidth: 44 }}>{link.icon}</ListItemIcon>
                <ListItemText
                  primary={link.label}
                  slotProps={{ primary: { sx: { fontSize: "1.0625rem", fontWeight: 700 } } }}
                />
                <ChevronRight color={"action"} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Section>
      <Section label={"Statistics"}>
        <Tabs
          aria-label={"Statistics Range"}
          value={range}
          variant={"fullWidth"}
          onChange={(_, value) => setRange(value)}
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          {(["weekly", "monthly", "yearly"] as const).map((value) => (
            <Tab
              key={value}
              id={`statistics-${value}`}
              aria-controls={"statistics"}
              label={{ monthly: "Monthly", weekly: "Weekly", yearly: "Yearly" }[value]}
              value={value}
              sx={{ minHeight: 56 }}
            />
          ))}
        </Tabs>
        <Box role={"tabpanel"} id={"statistics"} aria-labelledby={`statistics-${range}`} sx={{ padding: 2 }}>
          <Box component={"dl"} sx={{ display: "grid", gap: 2, gridTemplateColumns: "1fr 1fr", margin: 0 }}>
            {["Average Distance", "Average Time"].map((label) => (
              <Box key={label} sx={{ display: "flex", flexDirection: "column-reverse" }}>
                <Typography component={"dt"} color={"textSecondary"}>
                  {label}
                </Typography>
                <Typography component={"dd"} variant={"h1"} sx={{ margin: 0 }}>
                  0
                </Typography>
              </Box>
            ))}
          </Box>
          <Typography color={"textSecondary"} sx={{ marginTop: 2 }}>
            Distance and time are not recorded yet.
          </Typography>
        </Box>
      </Section>
    </Page>
  );
}
