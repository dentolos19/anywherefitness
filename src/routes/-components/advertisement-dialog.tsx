import { TextField } from "@mui/material";
import { useState } from "react";

import FormDialog from "#/components/ui/form-dialog";
import { TEXT_LIMITS } from "#/lib/limits";

type AdvertisementDialogProps = {
  open: boolean;
  onPost: (value: { title: string; description: string }) => Promise<unknown>;
  onClose: () => void;
};

export default function AdvertisementDialog(props: AdvertisementDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleOpen = () => {
    setTitle("");
    setDescription("");
  };

  return (
    <FormDialog
      open={props.open}
      title={"New Advertisement"}
      description={"Invite others to train with you. Everyone with an account can see it, along with your name."}
      action={"Post"}
      onOpen={handleOpen}
      onSubmit={() => props.onPost({ title, description })}
      onClose={props.onClose}
    >
      <TextField
        type={"text"}
        label={"Title"}
        placeholder={"Saturday easy run, 6 km"}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.title } }}
        required
      />
      <TextField
        type={"text"}
        label={"Description"}
        helperText={"Say what, when, and where. Leave out your home address and phone number."}
        value={description}
        minRows={3}
        multiline
        onChange={(event) => setDescription(event.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.description } }}
        required
      />
    </FormDialog>
  );
}
