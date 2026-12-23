import { Add, Check } from "@mui/icons-material";
import { Box, Container, Fab, IconButton, List, ListItem, ListItemButton, ListItemText, Paper } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import PageTitle from "#/components/page-title";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import GoalDialog from "#/dialogs/goal-dialog";
import { getProfile, updateProfile } from "#/lib/database";
import { formatDate } from "#/lib/format";
import { useResource } from "#/lib/hooks";
import { type Goal } from "#/lib/types";

export const Route = createFileRoute("/profile/goals")({ component: Page });

function Page() {
  const { user } = useApp();
  const { data: profile, failed, reload, setData: setProfile } = useResource(() => getProfile(user?.id ?? ""));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // The goal the open dialog works on, or undefined for a new one.
  const [selected, setSelected] = useState<number>();

  const goals = profile?.goals ?? [];
  const goal = selected === undefined ? undefined : goals[selected];

  const save = async (value: Goal[]) => {
    if (profile) setProfile(await updateProfile(profile.id, { goals: value }));
  };

  const handleSave = (value: Goal) =>
    save(goal ? goals.map((item, index) => (index === selected ? value : item)) : [...goals, value]);

  const handleComplete = () => save(goals.filter((_, index) => index !== selected));

  return (
    <>
      <PageTitle>Goals</PageTitle>
      <GoalDialog open={dialogOpen} data={goal} onSave={handleSave} onClose={() => setDialogOpen(false)} />
      <ConfirmDialog
        open={confirming}
        title={"Complete Goal?"}
        description={"A completed goal is removed from your list. This cannot be undone."}
        action={"Complete"}
        onConfirm={handleComplete}
        onClose={() => setConfirming(false)}
      />
      <Container sx={{ my: 2 }}>
        <Box sx={{ maxWidth: 600, mx: "auto" }}>
          {profile ? (
            goals.length > 0 ? (
              <List>
                {goals.map((item, index) => (
                  <ListItem
                    key={index}
                    secondaryAction={
                      <IconButton
                        aria-label={`Complete ${item.title}`}
                        onClick={() => {
                          setSelected(index);
                          setConfirming(true);
                        }}
                      >
                        <Check />
                      </IconButton>
                    }
                    disablePadding
                  >
                    <Paper sx={{ width: "100%" }}>
                      <ListItemButton
                        onClick={() => {
                          setSelected(index);
                          setDialogOpen(true);
                        }}
                      >
                        <ListItemText
                          primary={item.title}
                          secondary={item.due && `Due ${formatDate(item.due)}`}
                          sx={{ overflowWrap: "anywhere", paddingRight: 4 }}
                        />
                      </ListItemButton>
                    </Paper>
                  </ListItem>
                ))}
              </List>
            ) : (
              <EmptyState title={"No goals yet."}>Use the add button to set your first one.</EmptyState>
            )
          ) : failed ? (
            <LoadError onRetry={reload}>Your goals could not be loaded.</LoadError>
          ) : (
            <ListSkeleton height={64} label={"Loading Goals"} />
          )}
        </Box>
        {profile && (
          <Fab
            aria-label={"Add A Goal"}
            color={"primary"}
            sx={{ position: "fixed", bottom: { xs: 108, sm: 58 }, right: 30 }}
            onClick={() => {
              setSelected(undefined);
              setDialogOpen(true);
            }}
          >
            <Add />
          </Fab>
        )}
      </Container>
    </>
  );
}
