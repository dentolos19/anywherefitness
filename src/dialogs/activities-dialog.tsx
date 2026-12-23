import { Check } from "@mui/icons-material";
import { Dialog, DialogTitle, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from "@mui/material";

import ActivityIcon from "#/components/activity-icon";
import activities from "#/data/activities.json";

type ActivitiesDialogProps = {
  open: boolean;
  selected: string | undefined;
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
      <DialogTitle id={"activities-title"}>Choose an Activity</DialogTitle>
      <List sx={{ overflow: "auto", paddingTop: 0 }}>
        {activities.map(({ name }) => {
          const selected = name === props.selected;
          return (
            <ListItem key={name} disablePadding>
              <ListItemButton
                aria-current={selected || undefined}
                selected={selected}
                onClick={() => props.onClose(name)}
              >
                <ListItemIcon sx={{ color: "primary.main", minWidth: 44 }}>
                  <ActivityIcon name={name} />
                </ListItemIcon>
                <ListItemText
                  primary={name}
                  slotProps={{ primary: { sx: { fontSize: "1.0625rem", fontWeight: selected ? 700 : 400 } } }}
                />
                {selected && <Check color={"primary"} />}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Dialog>
  );
}
