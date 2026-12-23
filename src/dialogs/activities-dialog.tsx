import { Dialog, DialogTitle, List, ListItem, ListItemButton, ListItemText } from "@mui/material";

import activities from "#/data/activities.json";

type ActivitiesDialogProps = {
  open: boolean;
  onClose: (value: string | undefined) => void;
};

export default function ActivitiesDialog(props: ActivitiesDialogProps) {
  return (
    <Dialog
      open={props.open}
      onClose={() => props.onClose(undefined)}
      maxWidth={"xs"}
      aria-labelledby={"activities-title"}
      fullWidth
    >
      <DialogTitle id={"activities-title"}>Select An Activity</DialogTitle>
      <List sx={{ pt: 0 }}>
        {activities.map((activity) => (
          <ListItem key={activity.name} disablePadding>
            <ListItemButton onClick={() => props.onClose(activity.name)}>
              <ListItemText primary={activity.name} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Dialog>
  );
}
