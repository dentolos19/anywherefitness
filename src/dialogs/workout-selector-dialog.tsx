import { PlayCircleOutlined, Search } from "@mui/icons-material";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListSubheader,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";

import { findExercises } from "#/lib/exercises";
import { TEXT_LIMITS } from "#/lib/limits";

type WorkoutSelectorDialogProps = {
  open: boolean;
  onClose: (value: { name: string; category: string } | undefined) => void;
};

export default function WorkoutSelectorDialog(props: WorkoutSelectorDialogProps) {
  const [query, setQuery] = useState("");
  const groups = findExercises(query);
  const name = query.trim();

  return (
    <Dialog
      open={props.open}
      onClose={() => props.onClose(undefined)}
      maxWidth={"xs"}
      aria-labelledby={"exercises-title"}
      // Keeps its height, so the search field stays in place while the list gets shorter.
      slotProps={{ paper: { sx: { height: 720 } }, transition: { onEnter: () => setQuery("") } }}
      fullWidth
    >
      <DialogTitle id={"exercises-title"}>Choose an Exercise</DialogTitle>
      <Box sx={{ paddingBottom: 1, paddingInline: { xs: 2, sm: 3 } }}>
        <TextField
          type={"search"}
          placeholder={"Name or muscle group"}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          slotProps={{
            htmlInput: { "aria-label": "Search Exercises", maxLength: TEXT_LIMITS.title },
            input: {
              startAdornment: (
                <InputAdornment position={"start"}>
                  <Search />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
      <Box sx={{ flex: 1, overflow: "auto", paddingBottom: 1 }}>
        <Typography
          role={"status"}
          color={"textSecondary"}
          sx={{ overflowWrap: "anywhere", padding: groups.length > 0 ? 0 : 3, textAlign: "center" }}
        >
          {groups.length === 0 && `The list has no exercise called “${name}”.`}
        </Typography>
        {groups.length === 0 && (
          <Box sx={{ textAlign: "center" }}>
            <Button variant={"outlined"} onClick={() => props.onClose({ category: "", name })}>
              Use This Name
            </Button>
          </Box>
        )}
        {groups.map((group) => (
          <List
            key={group.name}
            disablePadding
            aria-label={group.name}
            subheader={
              <ListSubheader
                component={"div"}
                aria-hidden
                sx={{
                  color: "text.secondary",
                  fontSize: "0.9375rem",
                  fontWeight: 700,
                  paddingInline: { xs: 2, sm: 3 },
                }}
              >
                {group.name}
              </ListSubheader>
            }
          >
            {group.exercises.map((exercise) => (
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
                <ListItemButton
                  onClick={() => props.onClose({ category: group.name, name: exercise.name })}
                  sx={{ paddingInlineStart: { sm: 3 } }}
                >
                  <ListItemText primary={exercise.name} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        ))}
      </Box>
      <DialogActions>
        <Button variant={"outlined"} onClick={() => props.onClose(undefined)}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
}
