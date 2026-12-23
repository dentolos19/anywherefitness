import { TextField } from "@mui/material";
import { useState } from "react";

import { TEXT_LIMITS } from "#/lib/limits";
import { type Goal } from "#/lib/types";

import FormDialog from "./form-dialog";

type GoalDialogProps = {
  open: boolean;
  data?: Goal;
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
      title={"Goal Setting"}
      description={"Describe what you are going to achieve."}
      action={"Save Changes"}
      onOpen={handleOpen}
      onSubmit={() => props.onSave({ title, description, due: date })}
      onClose={props.onClose}
    >
      <TextField
        type={"text"}
        label={"Title"}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
        required
      />
      <TextField
        type={"text"}
        label={"Description"}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.description } }}
        multiline
      />
      <TextField
        type={"date"}
        label={"Date"}
        value={date}
        onChange={(e) => setDate(e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
    </FormDialog>
  );
}
