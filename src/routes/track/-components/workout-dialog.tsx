import { FormatListBulleted } from "@mui/icons-material";
import { Box, Button, Stack, TextField } from "@mui/material";
import { useState } from "react";

import FormDialog from "#/components/ui/form-dialog";
import { TEXT_LIMITS } from "#/lib/limits";
import { type Workout } from "#/lib/types";

import NumberField from "./number-field";
import WorkoutSelectorDialog from "./workout-selector-dialog";

type WorkoutDialogProps = {
  open: boolean;
  data?: Workout;
  onDelete: () => void;
  onSave: (value: Workout) => Promise<unknown>;
  onClose: () => void;
};

export default function WorkoutDialog(props: WorkoutDialogProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [reps, setReps] = useState(0);
  const [sets, setSets] = useState(0);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpen = () => {
    setCategory(props.data?.category || "");
    setEndTime(props.data?.endTime || "");
    setName(props.data?.name || "");
    setNotes(props.data?.notes || "");
    setReps(props.data?.reps || 0);
    setSets(props.data?.sets || 0);
    setStartTime(props.data?.startTime || "");
  };

  return (
    <>
      <WorkoutSelectorDialog
        open={dialogOpen}
        onClose={(value) => {
          setDialogOpen(false);
          if (!value) return;
          setName(value.name);
          setCategory(value.category);
        }}
      />
      <FormDialog
        open={props.open}
        title={props.data ? "Edit Workout" : "New Workout"}
        action={props.data ? "Save Changes" : "Add Workout"}
        maxWidth={"sm"}
        remove={props.data && { label: "Delete Workout", onClick: props.onDelete }}
        onOpen={handleOpen}
        onSubmit={() => props.onSave({ name, category, notes, reps, sets, startTime, endTime })}
        onClose={props.onClose}
      >
        <Button variant={"outlined"} startIcon={<FormatListBulleted />} onClick={() => setDialogOpen(true)}>
          Choose an Exercise
        </Button>
        <TextField
          type={"text"}
          label={"Name"}
          value={name}
          onChange={(e) => setName(e.target.value)}
          slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
          required
        />
        <TextField
          type={"text"}
          label={"Category"}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
        />
        <Box sx={{ columnGap: 2, display: "flex", flexWrap: "wrap", rowGap: 2 }}>
          <NumberField label={"Sets"} value={sets} onChange={setSets} />
          <NumberField label={"Reps"} value={reps} onChange={setReps} />
        </Box>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            type={"time"}
            label={"Start Time"}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type={"time"}
            label={"End Time"}
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
        <TextField
          type={"text"}
          label={"Notes"}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.description } }}
          minRows={2}
          multiline
        />
      </FormDialog>
    </>
  );
}
