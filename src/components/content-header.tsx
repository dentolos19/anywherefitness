import { Delete, Edit, MoreVert } from "@mui/icons-material";
import { Avatar, CardHeader, IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import ConfirmDialog from "#/dialogs/confirm-dialog";
import { getFileUrl, type Post } from "#/lib/database";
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

  return (
    <>
      <CardHeader
        avatar={<Avatar alt={""} src={author.avatar && getFileUrl(author.avatar)} />}
        title={author.name}
        subheader={<time dateTime={props.record.created}>{formatDateTime(props.record.created)}</time>}
        action={
          props.record.author === user?.id && (
            <>
              <IconButton
                aria-label={`${props.kind} Options`}
                aria-haspopup={"menu"}
                aria-expanded={anchor !== undefined}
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
          )
        }
      />
      <ConfirmDialog
        open={confirming}
        title={`Delete ${props.kind}?`}
        description={"It will be removed for everyone. This cannot be undone."}
        action={"Delete"}
        onConfirm={props.onDelete}
        onClose={() => setConfirming(false)}
      />
    </>
  );
}
