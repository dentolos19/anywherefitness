import { TextField } from "@mui/material";
import { useState } from "react";

import { TEXT_LIMITS } from "#/lib/limits";

import FormDialog from "./form-dialog";

type PostAdvertisementDialogProps = {
  open: boolean;
  onPost: (value: { title: string; description: string }) => Promise<unknown>;
  onClose: () => void;
};

export default function PostAdvertisementDialog(props: PostAdvertisementDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleOpen = () => {
    setTitle("");
    setDescription("");
  };

  return (
    <FormDialog
      open={props.open}
      title={"Create An Advertisement"}
      description={"Describe what you are going to do together with other people."}
      action={"Post"}
      onOpen={handleOpen}
      onSubmit={() => props.onPost({ title, description })}
      onClose={props.onClose}
    >
      <TextField
        type={"text"}
        label={"Title"}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
        required
      />
      <TextField
        type={"text"}
        label={"Description"}
        value={description}
        multiline
        onChange={(event) => setDescription(event.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.description } }}
        required
      />
    </FormDialog>
  );
}
