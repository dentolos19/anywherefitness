import { PlayCircleOutlined } from "@mui/icons-material";
import {
  Box,
  Dialog,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListSubheader,
} from "@mui/material";

import workouts from "#/data/workouts.json";

type WorkoutSelectorDialogProps = {
  open: boolean;
  onClose: (value: { name: string; category: string } | undefined) => void;
};

export default function WorkoutSelectorDialog(props: WorkoutSelectorDialogProps) {
  return (
    <Dialog
      open={props.open}
      onClose={() => props.onClose(undefined)}
      maxWidth={"xs"}
      aria-labelledby={"exercises-title"}
      fullWidth
    >
      <DialogTitle id={"exercises-title"}>Choose an Exercise</DialogTitle>
      <Box sx={{ overflow: "auto", paddingBottom: 1 }}>
        {workouts.map((workout) => (
          <List
            key={workout.name}
            disablePadding
            aria-label={workout.name}
            subheader={
              <ListSubheader
                component={"div"}
                aria-hidden
                sx={{ color: "text.secondary", fontSize: "0.9375rem", fontWeight: 700 }}
              >
                {workout.name}
              </ListSubheader>
            }
          >
            {workout.exercises.map((exercise) => (
              <ListItem
                key={exercise.name}
                secondaryAction={
                  <IconButton
                    aria-label={`Watch ${exercise.name}`}
                    edge={"end"}
                    href={exercise.url}
                    rel={"noopener"}
                    target={"_blank"}
                  >
                    <PlayCircleOutlined />
                  </IconButton>
                }
                disablePadding
              >
                <ListItemButton onClick={() => props.onClose({ name: exercise.name, category: workout.name })}>
                  <ListItemText primary={exercise.name} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        ))}
      </Box>
    </Dialog>
  );
}
