import { Add, Delete, FitnessCenter, MonitorHeart } from "@mui/icons-material";
import {
  Alert,
  Container,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  SpeedDial,
  SpeedDialAction,
  Typography,
} from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import Loading from "#/components/loading";
import WorkoutDialog from "#/dialogs/workout-dialog";
import { getProfile, type Profile, updateProfile } from "#/lib/database";
import { type Workout } from "#/lib/types";

export const Route = createFileRoute("/track/gym")({ component: Page });

function Page() {
  const { user } = useApp();
  const [profile, setProfile] = useState<Profile>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState<Workout | undefined>(undefined);

  useEnhancedEffect(() => {
    if (!user) return;
    getProfile(user.id)
      .then((profile) => {
        setProfile(profile);
        setWorkouts(profile.workouts || []);
      })
      .catch(() => setError("Unable to load your profile."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (loading) return <Loading />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const updateChanges = (value: Workout[]) => {
    if (!profile) return;
    setLoading(true);
    updateProfile(profile.id, { workouts: value })
      .then((newProfile) => {
        setWorkouts(value);
        setProfile(newProfile);
      })
      .catch(() => alert("Unable to update workouts."))
      .finally(() => setLoading(false));
  };

  const handleDialogClose = (value: Workout | undefined) => {
    setDialogOpen(false);
    if (!value) return;
    let newWorkouts: Workout[] = [];
    if (dialogData) {
      const index = workouts.indexOf(dialogData);
      if (index !== -1) {
        newWorkouts = [...workouts];
        newWorkouts[index] = value;
      }
    } else {
      newWorkouts = [...workouts, value];
    }
    updateChanges(newWorkouts);
  };

  const handleDelete = (index: number) => {
    const newWorkouts = [...workouts];
    newWorkouts.splice(index, 1);
    updateChanges(newWorkouts);
  };

  return (
    <>
      <WorkoutDialog open={dialogOpen} onClose={handleDialogClose} data={dialogData} />
      <Container sx={{ my: 2 }}>
        <List sx={{ maxWidth: 500, mx: "auto" }}>
          {workouts.length > 0 ? (
            workouts.map((workout, index) => (
              <ListItem
                key={index}
                secondaryAction={
                  <IconButton onClick={() => handleDelete(index)}>
                    <Delete />
                  </IconButton>
                }
                disablePadding
              >
                <Paper sx={{ width: "100%" }}>
                  <ListItemButton
                    onClick={() => {
                      setDialogData(workout);
                      setDialogOpen(true);
                    }}
                  >
                    <ListItemText primary={workout.name} secondary={workout.category} />
                  </ListItemButton>
                </Paper>
              </ListItem>
            ))
          ) : (
            <Typography align={"center"}>No workouts yet.</Typography>
          )}
        </List>
        <SpeedDial ariaLabel={""} icon={<Add />} sx={{ position: "fixed", bottom: { xs: 80, sm: 30 }, right: 30 }}>
          <SpeedDialAction
            icon={<MonitorHeart />}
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
              setDialogData(undefined);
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
      </Container>
    </>
  );
}
