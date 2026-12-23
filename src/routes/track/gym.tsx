import { Add, Delete, FitnessCenter, MonitorHeart } from "@mui/icons-material";
import {
  Box,
  Container,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  SpeedDial,
  SpeedDialAction,
} from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import PageTitle from "#/components/page-title";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import WorkoutDialog from "#/dialogs/workout-dialog";
import { getProfile, updateProfile } from "#/lib/database";
import { useResource } from "#/lib/hooks";
import { type Workout } from "#/lib/types";

export const Route = createFileRoute("/track/gym")({ component: Page });

function Page() {
  const { notify, user } = useApp();
  const { data: profile, failed, reload, setData: setProfile } = useResource(() => getProfile(user?.id ?? ""));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  // The workout the open dialog works on, or undefined for a new one.
  const [selected, setSelected] = useState<number>();

  const workouts = profile?.workouts ?? [];
  const workout = selected === undefined ? undefined : workouts[selected];

  const save = async (value: Workout[]) => {
    if (profile) setProfile(await updateProfile(profile.id, { workouts: value }));
  };

  const handleSave = (value: Workout) =>
    save(workout ? workouts.map((item, index) => (index === selected ? value : item)) : [...workouts, value]);

  const handleDelete = () => save(workouts.filter((_, index) => index !== selected));

  return (
    <>
      <PageTitle>Gym Workouts</PageTitle>
      <WorkoutDialog open={dialogOpen} data={workout} onSave={handleSave} onClose={() => setDialogOpen(false)} />
      <ConfirmDialog
        open={confirming}
        title={"Delete Workout?"}
        description={"The workout and its notes will be removed from your list. This cannot be undone."}
        action={"Delete"}
        onConfirm={handleDelete}
        onClose={() => setConfirming(false)}
      />
      <Container sx={{ my: 2 }}>
        <Box sx={{ maxWidth: 500, mx: "auto" }}>
          {profile ? (
            workouts.length > 0 ? (
              <List>
                {workouts.map((item, index) => (
                  <ListItem
                    key={index}
                    secondaryAction={
                      <IconButton
                        aria-label={`Delete ${item.name}`}
                        onClick={() => {
                          setSelected(index);
                          setConfirming(true);
                        }}
                      >
                        <Delete />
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
                          primary={item.name}
                          secondary={item.category}
                          sx={{ overflowWrap: "anywhere", paddingRight: 4 }}
                        />
                      </ListItemButton>
                    </Paper>
                  </ListItem>
                ))}
              </List>
            ) : (
              <EmptyState title={"No workouts yet."}>Use the add button to record your first one.</EmptyState>
            )
          ) : failed ? (
            <LoadError onRetry={reload}>Your workouts could not be loaded.</LoadError>
          ) : (
            <ListSkeleton height={64} label={"Loading Workouts"} />
          )}
        </Box>
        {profile && (
          <SpeedDial
            ariaLabel={"Workout Actions"}
            icon={<Add />}
            sx={{ position: "fixed", bottom: { xs: 108, sm: 58 }, right: 30 }}
          >
            <SpeedDialAction
              icon={<MonitorHeart />}
              onClick={() => notify("The rest timer is not available yet.")}
              slotProps={{
                tooltip: {
                  title: "Rest",
                  open: true,
                },
              }}
            />
            <SpeedDialAction
              icon={<FitnessCenter />}
              onClick={() => {
                setSelected(undefined);
                setDialogOpen(true);
              }}
              slotProps={{
                tooltip: {
                  title: "Workout",
                  open: true,
                },
              }}
            />
          </SpeedDial>
        )}
      </Container>
    </>
  );
}
