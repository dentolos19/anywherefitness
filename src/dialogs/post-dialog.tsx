import { Alert, Button, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";

import ImagePicker from "#/components/image-picker";
import { TEXT_LIMITS } from "#/lib/limits";

import FormDialog from "./form-dialog";

type PostDialogProps = {
  open: boolean;
  onPost: (value: { cover?: File; message: string }) => Promise<unknown>;
  onClose: () => void;
};

export default function PostDialog(props: PostDialogProps) {
  const [message, setMessage] = useState("");
  const [cover, setCover] = useState<File>();
  const [coverError, setCoverError] = useState("");
  const [coverUrl, setCoverUrl] = useState("");

  useEffect(() => {
    if (!cover) return;
    const url = URL.createObjectURL(cover);
    setCoverUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setCoverUrl("");
    };
  }, [cover]);

  const handleOpen = () => {
    setMessage("");
    setCover(undefined);
    setCoverError("");
  };

  const handlePick = (file: File) => {
    setCover(file);
    setCoverError("");
  };

  return (
    <FormDialog
      open={props.open}
      title={"Create A Post"}
      description={"What's on your mind? Share it with the world!"}
      action={"Post"}
      onOpen={handleOpen}
      onSubmit={() => props.onPost({ cover, message })}
      onClose={props.onClose}
    >
      {cover && coverUrl && (
        <>
          <img src={coverUrl} alt="Post cover preview" />
          <Typography align={"center"} sx={{ overflowWrap: "anywhere" }}>
            {cover.name}
          </Typography>
        </>
      )}
      <TextField
        type={"text"}
        label={"Message"}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.message } }}
        required
        multiline
      />
      <ImagePicker onError={setCoverError} onPick={handlePick}>
        {(open) => (
          <Button color={"info"} variant={"outlined"} onClick={open}>
            {cover ? "Change Cover" : "Upload Cover"}
          </Button>
        )}
      </ImagePicker>
      {cover && (
        <Button color={"info"} onClick={() => setCover(undefined)}>
          Remove Cover
        </Button>
      )}
      {coverError && <Alert severity={"error"}>{coverError}</Alert>}
    </FormDialog>
  );
}
