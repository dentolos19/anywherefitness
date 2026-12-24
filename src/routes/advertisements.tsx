import { Add, Campaign } from "@mui/icons-material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import AdvertisementItem from "#/components/advertisement-item";
import { useApp } from "#/components/app-context";
import { EmptyState, ListSkeleton, LoadError } from "#/components/data-states";
import OlderButton from "#/components/older-button";
import Page from "#/components/page";
import PostAdvertisementDialog from "#/dialogs/post-advertisement-dialog";
import { createAdvertisement, deleteAdvertisement, getAdvertisements } from "#/lib/database";
import { createHead } from "#/lib/head";
import { useFeed } from "#/lib/hooks";

export const Route = createFileRoute("/advertisements")({
  component: Advertisements,
  head: createHead("Advertisements"),
});

function Advertisements() {
  const { notify } = useApp();
  const feed = useFeed(getAdvertisements);
  const [open, setOpen] = useState(false);

  const handlePost = async (value: { title: string; description: string }) => {
    feed.add(await createAdvertisement(value));
    notify("Posted.", "success");
    window.scrollTo({ top: 0 });
  };

  const handleDelete = async (id: string) => {
    await deleteAdvertisement(id);
    feed.remove(id);
  };

  // Deleting everything loaded leaves older ones to show.
  const empty = feed.items?.length === 0 && !feed.more;
  const action = { icon: <Add />, label: "New Ad", onClick: () => setOpen(true) };

  return (
    <Page title={"Advertisements"} action={feed.items && !empty ? action : undefined}>
      <PostAdvertisementDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
      {feed.items ? (
        !empty ? (
          <>
            {feed.items.map((advertisement) => (
              <AdvertisementItem
                key={advertisement.id}
                advertisement={advertisement}
                onDelete={() => handleDelete(advertisement.id)}
              />
            ))}
            {feed.more && (
              <OlderButton error={feed.older.error} pending={feed.older.pending} onClick={feed.loadOlder}>
                Show Older Ads
              </OlderButton>
            )}
          </>
        ) : (
          <EmptyState action={action} icon={<Campaign />} title={"No Advertisements Yet"}>
            Looking for company on a run or a partner for a match? Post an ad to invite others.
          </EmptyState>
        )
      ) : feed.failed ? (
        <LoadError onRetry={feed.reload}>Advertisements could not be loaded.</LoadError>
      ) : (
        <ListSkeleton height={184} label={"Loading Advertisements"} />
      )}
    </Page>
  );
}
