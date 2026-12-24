import { TextField } from "@mui/material";
import { useState } from "react";

import FormDialog from "#/components/ui/form-dialog";
import { TEXT_LIMITS } from "#/lib/limits";
import { type Goal } from "#/lib/types";

type GoalDialogProps = {
  open: boolean;
  data?: Goal;
  onDelete: () => void;
  onSave: (value: Goal) => Promise<unknown>;
  onClose: () => void;
};

export default function GoalDialog(props: GoalDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");

  const handleOpen = () => {
    setDate(props.data?.due || "");
    setDescription(props.data?.description || "");
    setTitle(props.data?.title || "");
  };

  return (
    <FormDialog
      open={props.open}
      title={props.data ? "Edit Goal" : "New Goal"}
      action={props.data ? "Save Changes" : "Add Goal"}
      remove={props.data && { label: "Delete Goal", onClick: props.onDelete }}
      onOpen={handleOpen}
      onSubmit={() => props.onSave({ ...props.data, title, description, due: date })}
      onClose={props.onClose}
    >
      <TextField
        type={"text"}
        label={"Goal"}
        placeholder={"Run 5 km without stopping"}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
        required
      />
      <TextField
        type={"text"}
        label={"Notes"}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.description } }}
        minRows={2}
        multiline
      />
      <TextField
        type={"date"}
        label={"Target Date"}
        value={date}
        onChange={(e) => setDate(e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
    </FormDialog>
  );
}
