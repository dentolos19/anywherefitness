import { Add, Forum } from "@mui/icons-material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import OlderButton from "#/components/older-button";
import Page from "#/components/page";
import PostItem from "#/components/post-item";
import PostDialog from "#/dialogs/post-dialog";
import { createPost, deletePost, getPosts } from "#/lib/database";
import { useFeed } from "#/lib/hooks";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const { notify } = useApp();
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
    <Page title={"Community Feed"} action={feed.items && !empty ? action : undefined}>
      <PostDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
      {feed.items ? (
        !empty ? (
          <>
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
