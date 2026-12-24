import { Add, Forum, PhotoCamera } from "@mui/icons-material";
import { Box, ButtonBase } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyState, ListSkeleton, LoadError } from "#/components/ui/data-states";
import OlderButton from "#/components/ui/older-button";
import Page, { Section } from "#/components/ui/page";
import UserAvatar from "#/components/ui/user-avatar";
import { useApp } from "#/hooks/use-app";
import { useFeed } from "#/hooks/use-feed";
import { createPost, deletePost, getPosts } from "#/lib/client";
import { homeHead } from "#/lib/seo";

import GoalsCard from "./-components/goals-card";
import PostDialog from "./-components/post-dialog";
import PostItem from "./-components/post-item";

export const Route = createFileRoute("/")({ component: Home, head: homeHead });

function Home() {
  const { notify, user } = useApp();
  const feed = useFeed(getPosts);
  const [open, setOpen] = useState(false);

  const handlePost = async (value: { cover?: File; message: string }) => {
    feed.add(await createPost(value));
    notify("Posted.", "success");
    window.scrollTo({ top: 0 });
  };

  const handleDelete = async (id: string) => {
    await deletePost(id);
    feed.remove(id);
  };

  // Deleting everything loaded leaves older ones to show.
  const empty = feed.items?.length === 0 && !feed.more;
  const action = { icon: <Add />, label: "New Post", onClick: () => setOpen(true) };

  return (
    <Page
      title={"Community Feed"}
      action={feed.items && !empty ? action : undefined}
      aside={<GoalsCard />}
      floatingOnly
    >
      <PostDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
      {feed.items ? (
        !empty ? (
          <>
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Section>
                <ButtonBase
                  aria-label={"New Post"}
                  onClick={action.onClick}
                  sx={{
                    "&:hover": { bgcolor: "action.hover" },
                    borderRadius: 1,
                    color: "text.secondary",
                    fontSize: "1.0625rem",
                    gap: 1.5,
                    padding: 2,
                    transition: "background-color 150ms",
                    width: "100%",
                  }}
                >
                  <UserAvatar user={user} size={44} />
                  <Box component={"span"} sx={{ flex: 1, textAlign: "left" }}>
                    How did your training go?
                  </Box>
                  <PhotoCamera />
                </ButtonBase>
              </Section>
            </Box>
            {feed.items.map((post) => (
              <PostItem key={post.id} post={post} onDelete={() => handleDelete(post.id)} />
            ))}
            {feed.more && (
              <OlderButton error={feed.older.error} pending={feed.older.pending} onClick={feed.loadOlder}>
                Show Older Posts
              </OlderButton>
            )}
          </>
        ) : (
          <EmptyState action={action} icon={<Forum />} title={"No Posts Yet"}>
            Share how your training went, and the feed starts with you.
          </EmptyState>
        )
      ) : feed.failed ? (
        <LoadError onRetry={feed.reload}>Posts could not be loaded.</LoadError>
      ) : (
        <ListSkeleton height={184} label={"Loading Posts"} />
      )}
    </Page>
  );
}
