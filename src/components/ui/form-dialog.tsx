import { DeleteOutlined } from "@mui/icons-material";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from "@mui/material";
import { type FormEvent, type ReactNode, useId } from "react";

import { useAction } from "#/hooks/use-action";

type FormDialogProps = {
  open: boolean;
  title: string;
  description?: string;
  action: string;
  /** Holds the submission while something it needs is still being made. */
  busy?: boolean;
  children: ReactNode;
  maxWidth?: "sm" | "xs";
  /** Removes what the form edits. The label names it, such as "Delete Goal". */
  remove?: { label: string; onClick: () => void };
  onOpen: () => void;
  onSubmit: () => Promise<unknown>;
  onClose: () => void;
};

/** A dialog with a form that stays open, with its values, until the submission succeeds. */
export default function FormDialog(props: FormDialogProps) {
  const titleId = useId();
  const { error, pending, run, setError } = useAction();

  const handleOpen = () => {
    setError("");
    props.onOpen();
  };

  const handleClose = () => {
    if (!pending) props.onClose();
  };

  // A tap beside the dialog is easy to make by accident, and would throw away what was typed.
  const handleDismiss = (_: unknown, reason: string) => {
    if (reason !== "backdropClick") handleClose();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await props.onSubmit();
      props.onClose();
    });
  };

  return (
    <Dialog
      component={"form"}
      open={props.open}
      onSubmit={handleSubmit}
      onClose={handleDismiss}
      maxWidth={props.maxWidth ?? "xs"}
      aria-labelledby={titleId}
      slotProps={{ transition: { onEnter: handleOpen } }}
      fullWidth
    >
      <DialogTitle id={titleId}>{props.title}</DialogTitle>
      <DialogContent>
        {/* Leaves room for the label of the first field, which sits on its outline. */}
        <Stack spacing={2} sx={{ paddingTop: 1 }}>
          {props.description && <Typography color={"textSecondary"}>{props.description}</Typography>}
          {props.children}
          {props.remove && (
            <Button
              type={"button"}
              color={"error"}
              startIcon={<DeleteOutlined />}
              disabled={pending}
              onClick={props.remove.onClick}
              sx={{ alignSelf: "flex-start" }}
            >
              {props.remove.label}
            </Button>
          )}
        </Stack>
      </DialogContent>
      {error && (
        <Alert severity={"error"} sx={{ marginInline: { xs: 2, sm: 3 } }}>
          {error}
        </Alert>
      )}
      <DialogActions>
        <Button type={"button"} variant={"outlined"} onClick={handleClose} disabled={pending}>
          Cancel
        </Button>
        <Button type={"submit"} variant={"contained"} loading={pending} disabled={props.busy}>
          {props.action}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
