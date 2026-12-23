import { FavoriteBorder, ModeCommentOutlined, Share } from "@mui/icons-material";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import ContentHeader from "#/components/content-header";
import { Section } from "#/components/page";
import { getFileUrl, type Post } from "#/lib/database";

type PostItemProps = {
  post: Post;
  onDelete: () => Promise<unknown>;
};

export default function PostItem(props: PostItemProps) {
  const { notify } = useApp();
  const [coverFailed, setCoverFailed] = useState(false);

  return (
    <Section>
      <article>
        <ContentHeader kind={"Post"} record={props.post} onDelete={props.onDelete} />
        <Typography sx={{ fontSize: "1.0625rem", overflowWrap: "anywhere", paddingInline: 2, whiteSpace: "pre-wrap" }}>
          {props.post.message}
        </Typography>
        {props.post.cover &&
          (coverFailed ? (
            <Typography color={"textSecondary"} sx={{ padding: 2, paddingBottom: 0 }}>
              The photo could not be loaded.
            </Typography>
          ) : (
            <Box
              component={"img"}
              alt={`Photo shared by ${props.post.expand.author.name}`}
              loading={"lazy"}
              src={getFileUrl(props.post.cover)}
              onError={() => setCoverFailed(true)}
              // The first ratio holds the space until the photo brings its own.
              sx={{
                aspectRatio: "auto 3 / 2",
                bgcolor: "background.default",
                display: "block",
                marginTop: 1.5,
                maxHeight: "min(75dvh, 640px)",
                objectFit: "cover",
                width: "100%",
              }}
            />
          ))}
        <Box sx={{ color: "text.secondary", display: "flex", padding: 0.5 }}>
          <Tooltip title={"Like"}>
            <IconButton color={"inherit"} onClick={() => notify("Likes are not available yet.")}>
              <FavoriteBorder />
            </IconButton>
          </Tooltip>
          <Tooltip title={"Comment"}>
            <IconButton color={"inherit"} onClick={() => notify("Comments are not available yet.")}>
              <ModeCommentOutlined />
            </IconButton>
          </Tooltip>
          <Tooltip title={"Share"}>
            <IconButton color={"inherit"} onClick={() => notify("Sharing is not available yet.")}>
              <Share />
            </IconButton>
          </Tooltip>
        </Box>
      </article>
    </Section>
  );
}
