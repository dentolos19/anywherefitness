import { Chat, Favorite, Share } from "@mui/icons-material";
import { Card, CardActions, CardContent, CardMedia, IconButton, Tooltip, Typography } from "@mui/material";

import { useApp } from "#/components/app-context";
import ContentHeader from "#/components/content-header";
import { getFileUrl, type Post } from "#/lib/database";

type PostItemProps = {
  post: Post;
  onDelete: () => Promise<unknown>;
};

export default function PostItem(props: PostItemProps) {
  const { notify } = useApp();

  return (
    <Card component={"article"}>
      <ContentHeader kind={"Post"} record={props.post} onDelete={props.onDelete} />
      {props.post.cover && (
        <CardMedia
          component={"img"}
          alt={`Cover shared by ${props.post.expand.author.name}`}
          src={getFileUrl(props.post.cover)}
        />
      )}
      <CardContent sx={{ overflowWrap: "anywhere" }}>
        <Typography>{props.post.message}</Typography>
      </CardContent>
      <CardActions>
        <Tooltip title={"Like"}>
          <IconButton onClick={() => notify("Likes are not available yet.")}>
            <Favorite />
          </IconButton>
        </Tooltip>
        <Tooltip title={"Comment"}>
          <IconButton onClick={() => notify("Comments are not available yet.")}>
            <Chat />
          </IconButton>
        </Tooltip>
        <Tooltip title={"Share"}>
          <IconButton onClick={() => notify("Sharing is not available yet.")}>
            <Share />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
}
