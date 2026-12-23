import { Add, Check } from "@mui/icons-material";
import {
  Alert,
  Container,
  Fab,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Typography,
} from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { useApp } from "#/components/app-context";
import Loading from "#/components/loading";
import GoalDialog from "#/dialogs/goal-dialog";
import { getProfile, type Profile, updateProfile } from "#/lib/database";
import { type Goal } from "#/lib/types";

export const Route = createFileRoute("/profile/goals")({ component: Page });

function Page() {
  const { user } = useApp();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<Profile>();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState<Goal | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    getProfile(user.id)
      .then((profile) => {
        setProfile(profile);
        setGoals(profile.goals || []);
      })
      .catch(() => setError("Unable to load your profile."))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <Loading />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const updateChanges = (value: Goal[]) => {
    if (!profile) return;
    setLoading(true);
    updateProfile(profile.id, { goals: value })
      .then((newProfile) => {
        setGoals(value);
        setProfile(newProfile);
      })
      .catch(() => alert("Unable to update goals."))
      .finally(() => setLoading(false));
  };

  const handleDialogClose = (value: Goal | undefined) => {
    setDialogOpen(false);
    if (!value) return;
    let newGoals: Goal[] = [];
    if (dialogData) {
      const index = goals.indexOf(dialogData);
      if (index !== -1) {
        newGoals = [...goals];
        newGoals[index] = value;
      }
    } else {
      newGoals = [...goals, value];
    }
    updateChanges(newGoals);
  };

  const handleDelete = (index: number) => {
    const newGoals = [...goals];
    newGoals.splice(index, 1);
    updateChanges(newGoals);
  };

  return (
    <>
      <GoalDialog open={dialogOpen} onClose={handleDialogClose} data={dialogData} />
      <Container sx={{ my: 2 }}>
        <List sx={{ maxWidth: 600, mx: "auto" }}>
          {goals.length > 0 ? (
            goals.map((item, index) => (
              <ListItem
                key={index}
                secondaryAction={
                  <IconButton onClick={() => handleDelete(index)}>
                    <Check />
                  </IconButton>
                }
                disablePadding
              >
                <Paper sx={{ width: "100%" }}>
                  <ListItemButton
                    onClick={() => {
                      setDialogData(item);
                      setDialogOpen(true);
                    }}
                  >
                    <ListItemText primary={item.title} secondary={item.due && `Due ${item.due}`} />
                  </ListItemButton>
                </Paper>
              </ListItem>
            ))
          ) : (
            <Typography align={"center"}>No goals yet.</Typography>
          )}
        </List>
        <Fab
          color={"primary"}
          sx={{ position: "fixed", bottom: { xs: 80, sm: 30 }, right: 30 }}
          onClick={() => {
            setDialogData(undefined);
            setDialogOpen(true);
          }}
        >
          <Add />
        </Fab>
      </Container>
    </>
  );
}
