import { Delete, Edit, MoreVert } from "@mui/icons-material";
import { Box, IconButton, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from "@mui/material";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import UserAvatar from "#/components/user-avatar";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import { type Post } from "#/lib/database";
import { formatDateTime } from "#/lib/format";

type ContentHeaderProps = {
  /** What the menu acts on, such as "Post". */
  kind: string;
  record: Pick<Post, "author" | "created" | "expand">;
  onDelete: () => Promise<unknown>;
};

/** The author, time, and author-only menu shared by posts and advertisements. */
export default function ContentHeader(props: ContentHeaderProps) {
  const { notify, user } = useApp();
  const [anchor, setAnchor] = useState<HTMLElement | undefined>();
  const [confirming, setConfirming] = useState(false);
  const author = props.record.expand.author;

  const handleEdit = () => {
    setAnchor(undefined);
    notify("Editing is not available yet.");
  };

  const handleDelete = () => {
    setAnchor(undefined);
    setConfirming(true);
  };

  const handleConfirm = async () => {
    await props.onDelete();
    notify(`${props.kind} deleted.`, "success");
  };

  return (
    <Box sx={{ alignItems: "center", display: "flex", gap: 1.5, paddingBlock: 1.5, paddingInline: 2 }}>
      <UserAvatar user={author} size={44} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, lineHeight: 1.3, overflowWrap: "anywhere" }}>{author.name}</Typography>
        <Typography variant={"body2"} color={"textSecondary"}>
          <time dateTime={props.record.created}>{formatDateTime(props.record.created)}</time>
        </Typography>
      </Box>
      {props.record.author === user?.id && (
        <>
          <IconButton
            aria-label={`${props.kind} Options`}
            aria-haspopup={"menu"}
            aria-expanded={anchor !== undefined}
            edge={"end"}
            onClick={(event) => setAnchor(event.currentTarget)}
          >
            <MoreVert />
          </IconButton>
          <Menu open={anchor !== undefined} anchorEl={anchor} onClose={() => setAnchor(undefined)}>
            <MenuItem onClick={handleEdit}>
              <ListItemIcon>
                <Edit />
              </ListItemIcon>
              <ListItemText>Edit</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleDelete}>
              <ListItemIcon>
                <Delete />
              </ListItemIcon>
              <ListItemText>Delete</ListItemText>
            </MenuItem>
          </Menu>
        </>
      )}
      <ConfirmDialog
        open={confirming}
        title={`Delete ${props.kind}?`}
        description={"It will be removed for everyone. This cannot be undone."}
        action={"Delete"}
        destructive
        onConfirm={handleConfirm}
        onClose={() => setConfirming(false)}
      />
    </Box>
  );
}
