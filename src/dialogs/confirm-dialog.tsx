import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

import { useAction } from "#/lib/hooks";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  action: string;
  /** Colors the action as one that deletes something. */
  destructive?: boolean;
  onConfirm: () => Promise<unknown>;
  onClose: () => void;
};

export default function ConfirmDialog(props: ConfirmDialogProps) {
  const { error, pending, run, setError } = useAction();

  const handleClose = () => {
    if (!pending) props.onClose();
  };

  const handleConfirm = () =>
    run(async () => {
      await props.onConfirm();
      props.onClose();
    });

  return (
    <Dialog
      open={props.open}
      onClose={handleClose}
      maxWidth={"xs"}
      aria-labelledby={"confirm-title"}
      aria-describedby={"confirm-description"}
      slotProps={{ transition: { onEnter: () => setError("") } }}
      fullWidth
    >
      <DialogTitle id={"confirm-title"}>{props.title}</DialogTitle>
      <DialogContent>
        <DialogContentText id={"confirm-description"}>{props.description}</DialogContentText>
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
        <Button
          color={props.destructive ? "error" : "primary"}
          variant={"contained"}
          onClick={handleConfirm}
          loading={pending}
        >
          {props.action}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
