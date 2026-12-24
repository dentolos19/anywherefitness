import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

import { useAction } from "#/hooks/use-action";

type DeleteDialogProps = {
  open: boolean;
  title: string;
  description: string;
  onDelete: () => Promise<unknown>;
  onClose: () => void;
};

/** Asks before something is deleted for good. */
export default function DeleteDialog(props: DeleteDialogProps) {
  const { error, pending, run, setError } = useAction();

  const handleClose = () => {
    if (!pending) props.onClose();
  };

  const handleDelete = () =>
    run(async () => {
      await props.onDelete();
      props.onClose();
    });

  return (
    <Dialog
      open={props.open}
      onClose={handleClose}
      maxWidth={"xs"}
      aria-labelledby={"delete-title"}
      aria-describedby={"delete-description"}
      slotProps={{ transition: { onEnter: () => setError("") } }}
      fullWidth
    >
      <DialogTitle id={"delete-title"}>{props.title}</DialogTitle>
      <DialogContent>
        <DialogContentText id={"delete-description"}>{props.description}</DialogContentText>
        {error && (
          <Alert severity={"error"} sx={{ marginTop: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button variant={"outlined"} onClick={handleClose} disabled={pending}>
          Cancel
        </Button>
        <Button color={"error"} variant={"contained"} onClick={handleDelete} loading={pending}>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}
