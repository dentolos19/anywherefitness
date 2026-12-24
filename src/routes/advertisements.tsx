import { Add, Campaign } from "@mui/icons-material";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { EmptyState, ListSkeleton, LoadError } from "#/components/ui/data-states";
import OlderButton from "#/components/ui/older-button";
import Page from "#/components/ui/page";
import { useApp } from "#/hooks/use-app";
import { useFeed } from "#/hooks/use-feed";
import { createAdvertisement, deleteAdvertisement, getAdvertisements } from "#/lib/client";
import { pageHead } from "#/lib/seo";

import AdvertisementDialog from "./-components/advertisement-dialog";
import AdvertisementItem from "./-components/advertisement-item";

export const Route = createFileRoute("/advertisements")({
  component: Advertisements,
  head: () => pageHead("Advertisements"),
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
      <AdvertisementDialog open={open} onPost={handlePost} onClose={() => setOpen(false)} />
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
