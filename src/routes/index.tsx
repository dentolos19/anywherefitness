import { Add } from "@mui/icons-material";
import { Alert, Box, Container, Fab, Stack } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import PageTitle from "#/components/page-title";
import PostItem from "#/components/post-item";
import PostDialog from "#/dialogs/post-dialog";
import { createPost, deletePost, getPosts, type Post } from "#/lib/database";
import { useResource } from "#/lib/hooks";

export const Route = createFileRoute("/")({ component: Page });

function Page() {
  const { data: posts, failed, reload, setData: setPosts } = useResource<Post[]>(async () => (await getPosts()).items);
  const [open, setOpen] = useState(false);

  const handlePost = async (value: { cover?: File; message: string }) => {
    const post = await createPost(value);
    setPosts((posts = []) => [post, ...posts]);
  };

  const handleDelete = async (id: string) => {
    await deletePost(id);
    setPosts((posts) => posts?.filter((post) => post.id !== id));
  };

  return (
    <>
      <PageTitle>Community Feed</PageTitle>
      <PostDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
      <Container sx={{ my: 2 }}>
        <Box sx={{ maxWidth: 500, mx: "auto" }}>
          <Alert severity={"warning"} sx={{ marginBottom: 2 }}>
            This app is just a mock and it is not fully-featured! Please be warned that some functions may not work as
            expected.
          </Alert>
          {posts ? (
            posts.length > 0 ? (
              <Stack spacing={1}>
                {posts.map((post) => (
                  <PostItem key={post.id} post={post} onDelete={() => handleDelete(post.id)} />
                ))}
              </Stack>
            ) : (
              <EmptyState title={"No posts yet."}>Use the add button to share the first one.</EmptyState>
            )
          ) : failed ? (
            <LoadError onRetry={reload}>Posts could not be loaded.</LoadError>
          ) : (
            <ListSkeleton height={184} label={"Loading Posts"} />
          )}
        </Box>
      </Container>
      {posts && (
        <Fab
          aria-label={"Create A Post"}
          color={"primary"}
          sx={{ position: "fixed", bottom: { xs: 108, sm: 58 }, right: 30 }}
          onClick={() => setOpen(true)}
        >
          <Add />
        </Fab>
      )}
    </>
  );
}
