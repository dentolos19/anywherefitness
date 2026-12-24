import { Add, FitnessCenter, PlayCircleOutlined, Timer } from "@mui/icons-material";
import { Box, Button, IconButton, List, ListItem, ListItemButton, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import Page, { Section } from "#/components/page";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import WorkoutDialog from "#/dialogs/workout-dialog";
import { getProfile, updateProfile } from "#/lib/database";
import { getExerciseUrl } from "#/lib/exercises";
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
  const [selected, setSelected] = useState<{ index: number; workout: Workout }>();

  const workouts = profile?.workouts ?? [];
  const empty = workouts.length === 0;

  const save = async (value: Workout[]) => {
    if (profile) setProfile(await updateProfile(profile.id, { workouts: value }));
  };

  const handleSave = async (value: Workout) => {
    await save(
      selected ? workouts.map((item, index) => (index === selected.index ? value : item)) : [...workouts, value],
    );
    notify(selected ? "Changes saved." : "Workout added.", "success");
  };

  const handleDelete = async () => {
    await save(workouts.filter((_, index) => index !== selected?.index));
    setDialogOpen(false);
    notify("Workout deleted.", "success");
  };

  const openDialog = (value?: { index: number; workout: Workout }) => {
    setSelected(value);
    setDialogOpen(true);
  };

  const action = { icon: <Add />, label: "New Workout", onClick: () => openDialog() };

  return (
    <Page title={"Gym Workouts"} parent={"/track"} action={profile && !empty ? action : undefined}>
      <WorkoutDialog
        open={dialogOpen}
        data={selected?.workout}
        onDelete={() => setConfirming(true)}
        onSave={handleSave}
        onClose={() => setDialogOpen(false)}
      />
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
        empty ? (
          <EmptyState action={action} icon={<FitnessCenter />} title={"No Workouts Yet"}>
            Add an exercise with its sets and reps. Only you can see your workouts.
          </EmptyState>
        ) : (
          <>
            <Section>
              <List disablePadding>
                {workouts.map((workout, index) => {
                  const url = getExerciseUrl(workout.name);
                  return (
                    <ListItem
                      key={index}
                      divider={index < workouts.length - 1}
                      secondaryAction={
                        url && (
                          <Tooltip title={"Watch Video"}>
                            <IconButton
                              aria-label={`Watch ${workout.name}`}
                              color={"primary"}
                              edge={"end"}
                              href={url}
                              rel={"noopener"}
                              target={"_blank"}
                            >
                              <PlayCircleOutlined sx={{ fontSize: 28 }} />
                            </IconButton>
                          </Tooltip>
                        )
                      }
                      disablePadding
                      // The same room with and without a video keeps the counts in one column.
                      sx={{ "& > .MuiListItemButton-root": { paddingRight: 9 } }}
                    >
                      <ListItemButton sx={{ gap: 2, minHeight: 80 }} onClick={() => openDialog({ index, workout })}>
                        <WorkoutText item={workout} />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            </Section>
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
        )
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
        {item.notes && (
          <Typography
            sx={{ display: "-webkit-box", overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}
          >
            {item.notes}
          </Typography>
        )}
      </Box>
      {count && (
        <Typography sx={{ fontSize: "1.375rem", fontStretch: "75%", fontWeight: 800, whiteSpace: "nowrap" }}>
          {count}
        </Typography>
      )}
    </>
  );
}
