import { Add } from "@mui/icons-material";
import { Alert, Box, Container, Fab, Stack } from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import Loading from "#/components/loading";
import PostItem from "#/components/post-item";
import PostDialog, { type PostDialogData } from "#/dialogs/post-dialog";
import { createPost, deletePost, getPosts, type Post } from "#/lib/database";

export const Route = createFileRoute("/")({ component: Page });

function Page() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [open, setOpen] = useState(false);

  useEnhancedEffect(() => {
    getPosts()
      .then((posts) => setPosts(posts.items))
      .catch(() => setError("Unable to load posts."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const handlePost = (value: PostDialogData | undefined) => {
    setOpen(false);
    if (!value) return;
    setLoading(true);
    createPost({ message: value.message, cover: value.cover }).then(
      (post) => {
        setPosts([post, ...posts]);
        setLoading(false);
      },
      () => {
        alert("Unable to create post!");
        setLoading(false);
      },
    );
  };

  const handleDelete = (id: string) => {
    setLoading(true);
    deletePost(id).then(
      () => {
        setPosts(posts.filter((post) => post.id !== id));
        setLoading(false);
      },
      () => {
        alert("Unable to delete post!");
        setLoading(false);
      },
    );
  };

  return (
    <>
      <PostDialog open={open} onClose={handlePost} />
      <Container sx={{ my: 2 }}>
        <Box sx={{ maxWidth: 500, mx: "auto" }}>
          <Alert severity={"warning"} sx={{ marginBottom: 2 }}>
            This app is just a mock and it is not fully-featured! Please be warned that some functions may not work as
            expected.
          </Alert>
          <Stack spacing={1}>
            {posts.map((post, index) => (
              <PostItem key={index} post={post} onDelete={handleDelete} />
            ))}
          </Stack>
        </Box>
      </Container>
      <Fab
        color={"primary"}
        sx={{ position: "fixed", bottom: { xs: 80, sm: 30 }, right: 30 }}
        onClick={() => setOpen(true)}
      >
        <Add />
      </Fab>
    </>
  );
}
