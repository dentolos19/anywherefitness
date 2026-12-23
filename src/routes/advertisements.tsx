import { Add } from "@mui/icons-material";
import { Alert, Container, Fab, Stack } from "@mui/material";
import { unstable_useEnhancedEffect as useEnhancedEffect } from "@mui/material/utils";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import AdvertisementItem from "#/components/advertisement-item";
import Loading from "#/components/loading";
import PostAdvertisementDialog, { type PostAdvertisementDialogData } from "#/dialogs/post-advertisement-dialog";
import { type Advertisement, createAdvertisement, deleteAdvertisement, getAdvertisements } from "#/lib/database";

export const Route = createFileRoute("/advertisements")({ component: Page });

function Page() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [open, setOpen] = useState(false);

  useEnhancedEffect(() => {
    getAdvertisements()
      .then((advertisements) => setAdvertisements(advertisements.items))
      .catch(() => setError("Unable to load advertisements."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  if (error) return <Alert severity="error">{error}</Alert>;

  const handlePost = (value: PostAdvertisementDialogData | undefined) => {
    setOpen(false);
    if (!value) return;
    setLoading(true);
    createAdvertisement({
      title: value.title,
      description: value.description,
    }).then(
      (advertisement) => {
        setAdvertisements([advertisement, ...advertisements]);
        setLoading(false);
      },
      () => {
        alert("Unable to create advertisement!");
        setLoading(false);
      },
    );
  };

  const handleDelete = (id: string) => {
    setLoading(true);
    deleteAdvertisement(id).then(
      () => {
        setAdvertisements(advertisements.filter((advertisement) => advertisement.id !== id));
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
      <PostAdvertisementDialog open={open} onClose={handlePost} />
      <Container sx={{ my: 2 }}>
        <Stack spacing={1} sx={{ maxWidth: 500, mx: "auto" }}>
          {advertisements.map((advertisement, index) => (
            <AdvertisementItem key={index} advertisement={advertisement} onDelete={handleDelete} />
          ))}
        </Stack>
        <Fab
          color={"primary"}
          sx={{ position: "fixed", bottom: { xs: 80, sm: 30 }, right: 30 }}
          onClick={() => setOpen(true)}
        >
          <Add />
        </Fab>
      </Container>
    </>
  );
}
