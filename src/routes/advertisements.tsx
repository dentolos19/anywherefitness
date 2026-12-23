import { Add } from "@mui/icons-material";
import { Box, Container, Fab, Stack } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import AdvertisementItem from "#/components/advertisement-item";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import PageTitle from "#/components/page-title";
import PostAdvertisementDialog from "#/dialogs/post-advertisement-dialog";
import { type Advertisement, createAdvertisement, deleteAdvertisement, getAdvertisements } from "#/lib/database";
import { useResource } from "#/lib/hooks";

export const Route = createFileRoute("/advertisements")({ component: Page });

function Page() {
  const {
    data: advertisements,
    failed,
    reload,
    setData: setAdvertisements,
  } = useResource<Advertisement[]>(async () => (await getAdvertisements()).items);
  const [open, setOpen] = useState(false);

  const handlePost = async (value: { title: string; description: string }) => {
    const advertisement = await createAdvertisement(value);
    setAdvertisements((advertisements = []) => [advertisement, ...advertisements]);
  };

  const handleDelete = async (id: string) => {
    await deleteAdvertisement(id);
    setAdvertisements((advertisements) => advertisements?.filter((advertisement) => advertisement.id !== id));
  };

  return (
    <>
      <PageTitle>Advertisements</PageTitle>
      <PostAdvertisementDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
      <Container sx={{ my: 2 }}>
        <Box sx={{ maxWidth: 500, mx: "auto" }}>
          {advertisements ? (
            advertisements.length > 0 ? (
              <Stack spacing={1}>
                {advertisements.map((advertisement) => (
                  <AdvertisementItem
                    key={advertisement.id}
                    advertisement={advertisement}
                    onDelete={() => handleDelete(advertisement.id)}
                  />
                ))}
              </Stack>
            ) : (
              <EmptyState title={"No advertisements yet."}>
                Use the add button to invite others to train with you.
              </EmptyState>
            )
          ) : failed ? (
            <LoadError onRetry={reload}>Advertisements could not be loaded.</LoadError>
          ) : (
            <ListSkeleton height={216} label={"Loading Advertisements"} />
          )}
        </Box>
        {advertisements && (
          <Fab
            aria-label={"Create An Advertisement"}
            color={"primary"}
            sx={{ position: "fixed", bottom: { xs: 108, sm: 58 }, right: 30 }}
            onClick={() => setOpen(true)}
          >
            <Add />
          </Fab>
        )}
      </Container>
    </>
  );
}
