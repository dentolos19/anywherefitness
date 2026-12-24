import { AddPhotoAlternate, Close } from "@mui/icons-material";
import { Alert, Box, Button, IconButton, TextField } from "@mui/material";
import { useEffect, useState } from "react";

import FormDialog from "#/components/ui/form-dialog";
import ImagePicker from "#/components/ui/image-picker";
import { TEXT_LIMITS } from "#/lib/limits";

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
  const [preparing, setPreparing] = useState(false);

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
      title={"New Post"}
      description={"Everyone with an account can see your post. The location saved in a photo is removed."}
      action={"Post"}
      busy={preparing}
      onOpen={handleOpen}
      onSubmit={() => props.onPost({ cover, message })}
      onClose={props.onClose}
    >
      <TextField
        type={"text"}
        label={"Message"}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.message } }}
        minRows={3}
        required
        multiline
      />
      {cover && coverUrl && (
        <Box sx={{ position: "relative" }}>
          <Box
            component={"img"}
            src={coverUrl}
            alt={"Your photo"}
            sx={{ borderRadius: 1, display: "block", maxHeight: "40dvh", objectFit: "cover", width: "100%" }}
          />
          <IconButton
            aria-label={"Remove Photo"}
            onClick={() => setCover(undefined)}
            sx={{
              "&, &:hover": { bgcolor: "rgb(0 0 0 / 75%)", color: "#fff" },
              position: "absolute",
              right: 8,
              top: 8,
            }}
          >
            <Close />
          </IconButton>
        </Box>
      )}
      <ImagePicker onError={setCoverError} onPick={handlePick} onPreparingChange={setPreparing}>
        {(open, preparing) => (
          <Button variant={"outlined"} startIcon={<AddPhotoAlternate />} loading={preparing} onClick={open}>
            {cover ? "Change Photo" : "Add Photo"}
          </Button>
        )}
      </ImagePicker>
      {coverError && <Alert severity={"error"}>{coverError}</Alert>}
    </FormDialog>
  );
}
