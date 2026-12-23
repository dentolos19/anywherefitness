import { Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import Page, { Section } from "#/components/page";
import { createHead } from "#/lib/head";

const notifications = [
  {
    title: "Welcome to Anywhere Fitness!",
    message:
      "Say hello in the community feed, post an ad to find someone to train with, or set your first goal from your profile.",
  },
];

export const Route = createFileRoute("/notifications")({ component: Notifications, head: createHead("Notifications") });

function Notifications() {
  return (
    <Page title={"Notifications"} parent={"/"}>
      {notifications.map((notification) => (
        <Section key={notification.title} padded>
          <Typography variant={"h2"} gutterBottom>
            {notification.title}
          </Typography>
          <Typography>{notification.message}</Typography>
        </Section>
      ))}
    </Page>
  );
}
