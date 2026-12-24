import { Button, List, ListItem, ListItemText, Typography } from "@mui/material";
import { Link } from "@tanstack/react-router";

import { Section } from "#/components/ui/page";
import { useApp } from "#/hooks/use-app";
import { useResource } from "#/hooks/use-resource";
import { getProfile } from "#/lib/client";
import { formatDate, isPast } from "#/lib/format";

const LIMIT = 4;

/** The next goals beside the feed. The Goals page holds all of them, so nothing shows when they cannot load. */
export default function GoalsCard() {
  const { user } = useApp();
  const { data: profile } = useResource(() => getProfile(user?.id ?? ""));
  if (!profile) return;

  const goals = profile.goals
    .filter((goal) => !goal.completed)
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));

  return (
    <Section label={"Your Goals"} padded>
      <Typography variant={"h2"}>Your Goals</Typography>
      {goals.length > 0 ? (
        <List disablePadding sx={{ marginTop: 1 }}>
          {goals.slice(0, LIMIT).map((goal, index) => (
            <ListItem key={index} disableGutters>
              <ListItemText
                primary={goal.title}
                secondary={goal.due && `${isPast(goal.due) ? "Was due" : "Due"} ${formatDate(goal.due)}`}
                slotProps={{ primary: { sx: { fontWeight: 700, overflowWrap: "anywhere" } } }}
              />
            </ListItem>
          ))}
        </List>
      ) : (
        <Typography color={"textSecondary"} sx={{ marginBlock: 1 }}>
          {profile.goals.length > 0 ? "Every goal is completed." : "Set something to work toward. Only you can see it."}
        </Typography>
      )}
      <Button component={Link} to={"/profile/goals"} sx={{ marginLeft: -1.5 }}>
        {goals.length > 0 ? "All Goals" : "Add a Goal"}
      </Button>
    </Section>
  );
}
