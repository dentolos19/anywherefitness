import { Add, DeleteOutlined, FitnessCenter, Timer } from "@mui/icons-material";
import { Box, Button, IconButton, List, ListItem, ListItemButton, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import Page, { Section } from "#/components/page";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import WorkoutDialog from "#/dialogs/workout-dialog";
import { getProfile, updateProfile } from "#/lib/database";
import { formatCount, formatTimeRange } from "#/lib/format";
import { createHead } from "#/lib/head";
import { useResource } from "#/lib/hooks";
import { type Workout } from "#/lib/types";

export const Route = createFileRoute("/track/gym")({ component: Gym, head: createHead("Gym Workouts") });

function Gym() {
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

  const openDialog = (index?: number) => {
    setSelected(index);
    setDialogOpen(true);
  };

  return (
    <Page
      title={"Gym Workouts"}
      parent={"/track"}
      action={profile && { icon: <Add />, label: "New Workout", onClick: () => openDialog() }}
    >
      <WorkoutDialog open={dialogOpen} data={workout} onSave={handleSave} onClose={() => setDialogOpen(false)} />
      <ConfirmDialog
        open={confirming}
        title={"Delete Workout?"}
        description={"The workout and its notes will be removed from your list. This cannot be undone."}
        action={"Delete"}
        destructive
        onConfirm={handleDelete}
        onClose={() => setConfirming(false)}
      />
      {profile ? (
        <>
          {workouts.length > 0 ? (
            <Section>
              <List disablePadding>
                {workouts.map((item, index) => (
                  <ListItem
                    key={index}
                    divider={index < workouts.length - 1}
                    secondaryAction={
                      <Tooltip title={"Delete"}>
                        <IconButton
                          aria-label={`Delete ${item.name}`}
                          edge={"end"}
                          onClick={() => {
                            setSelected(index);
                            setConfirming(true);
                          }}
                        >
                          <DeleteOutlined />
                        </IconButton>
                      </Tooltip>
                    }
                    disablePadding
                  >
                    <ListItemButton sx={{ gap: 2, minHeight: 80 }} onClick={() => openDialog(index)}>
                      <WorkoutText item={item} />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Section>
          ) : (
            <EmptyState icon={<FitnessCenter />} title={"No Workouts Yet"}>
              Add an exercise with its sets and reps. Only you can see your workouts.
            </EmptyState>
          )}
          <Box sx={{ paddingInline: { xs: 1, sm: 0 } }}>
            <Button
              color={"inherit"}
              startIcon={<Timer />}
              sx={{ color: "text.secondary" }}
              onClick={() => notify("The rest timer is not available yet.")}
            >
              Rest Timer
            </Button>
          </Box>
        </>
      ) : failed ? (
        <LoadError onRetry={reload}>Your workouts could not be loaded.</LoadError>
      ) : (
        <ListSkeleton height={80} label={"Loading Workouts"} />
      )}
    </Page>
  );
}

function WorkoutText({ item }: { item: Workout }) {
  const details = [item.category, formatTimeRange(item.startTime, item.endTime)].filter(Boolean).join(", ");
  const count = formatCount(item.sets, item.reps);

  return (
    <>
      <Box sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
        <Typography sx={{ fontSize: "1.0625rem", fontWeight: 700 }}>{item.name}</Typography>
        {details && <Typography color={"textSecondary"}>{details}</Typography>}
      </Box>
      {count && (
        <Typography
          sx={{ fontSize: "1.375rem", fontStretch: "75%", fontWeight: 800, paddingRight: 1.5, whiteSpace: "nowrap" }}
        >
          {count}
        </Typography>
      )}
    </>
  );
}
