import { ChevronRight, EmojiEvents, FitnessCenter, Flag, Info, Settings } from "@mui/icons-material";
import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Tab, Tabs, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";

import { useApp } from "#/components/app-context";
import Page, { Section } from "#/components/page";
import UserAvatar from "#/components/user-avatar";
import { getProfile, type Profile as ProfileRecord } from "#/lib/database";
import { formatGoals } from "#/lib/format";
import { createHead } from "#/lib/head";
import { useResource } from "#/lib/hooks";

type ProfileLink = {
  icon: ReactNode;
  label: string;
  /** What the page holds right now. */
  getSummary?: (profile: ProfileRecord) => string;
  url: "/about" | "/profile/achievements" | "/profile/goals" | "/settings" | "/track/gym";
};

const getWorkoutSummary = ({ workouts = [] }: ProfileRecord) =>
  workouts.length === 0 ? "None yet" : `${workouts.length} ${workouts.length === 1 ? "exercise" : "exercises"}`;

const links: ProfileLink[] = [
  { icon: <Flag />, label: "Goals", getSummary: ({ goals = [] }) => formatGoals(goals), url: "/profile/goals" },
  { icon: <FitnessCenter />, label: "Gym Workouts", getSummary: getWorkoutSummary, url: "/track/gym" },
  { icon: <EmojiEvents />, label: "Achievements", url: "/profile/achievements" },
  { icon: <Settings />, label: "Settings", url: "/settings" },
  { icon: <Info />, label: "About", url: "/about" },
];

export const Route = createFileRoute("/profile/")({ component: Profile, head: createHead("Profile") });

function Profile() {
  const { user } = useApp();
  // Only adds a summary to two links, so the page works without it.
  const { data: profile } = useResource(() => getProfile(user?.id ?? ""));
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
          </Box>
        </Box>
      </Section>
      <Section>
        <List disablePadding>
          {links.map((link, index) => (
            <ListItem key={link.url} disablePadding divider={index < links.length - 1}>
              <ListItemButton component={Link} to={link.url} sx={{ minHeight: 72 }}>
                <ListItemIcon sx={{ color: "primary.main", minWidth: 44 }}>{link.icon}</ListItemIcon>
                <ListItemText
                  primary={link.label}
                  secondary={profile && link.getSummary?.(profile)}
                  slotProps={{
                    primary: { sx: { fontSize: "1.0625rem", fontWeight: 700 } },
                    secondary: { sx: { fontSize: "1rem" } },
                  }}
                />
                <ChevronRight color={"action"} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Section>
      <Section label={"Statistics"}>
        <Box sx={{ padding: 2, paddingBottom: 1 }}>
          <Typography variant={"h2"} gutterBottom>
            Statistics
          </Typography>
          <Typography color={"textSecondary"}>These are samples. Your activity is not recorded yet.</Typography>
        </Box>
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
          <Box component={"dl"} sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(3, 1fr)", margin: 0 }}>
            {Object.entries({ Level: "Rookie", "Average Distance": "0", "Average Time": "0" }).map(([label, value]) => (
              <Box key={label} sx={{ display: "flex", flexDirection: "column-reverse", justifyContent: "flex-end" }}>
                <Typography component={"dt"} color={"textSecondary"}>
                  {label}
                </Typography>
                <Typography component={"dd"} variant={"h1"} sx={{ fontSize: "1.75rem", margin: 0 }}>
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Section>
    </Page>
  );
}
