import { ExpandMore, FitnessCenter, MonitorHeart, MusicNote, PlayArrow } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import ActivityIcon from "#/components/activity-icon";
import { useApp } from "#/components/app-context";
import MapView from "#/components/map-view";
import activities from "#/data/activities.json";
import ActivitiesDialog from "#/dialogs/activities-dialog";
import { createHead } from "#/lib/head";

type TrackSearch = { activity?: string };

export const Route = createFileRoute("/track/")({
  component: Track,
  head: createHead("Track"),
  // Kept in the address, so the choice survives a reload and a visit to the gym page.
  validateSearch: ({ activity }: Record<string, unknown>): TrackSearch =>
    activities.some(({ name }) => name === activity && name !== "None") ? { activity: activity as string } : {},
});

const secondaryStyle = {
  "& .MuiButton-startIcon": { margin: 0 },
  flex: 1,
  flexDirection: "column",
  gap: 0.25,
  lineHeight: 1.2,
  minHeight: 64,
  paddingInline: 1,
};

function Track() {
  const { notify } = useApp();
  const { activity } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [open, setOpen] = useState(false);

  const handleClose = (value: string | undefined) => {
    setOpen(false);
    if (value) void navigate({ replace: true, search: value === "None" ? {} : { activity: value } });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "calc(100dvh - var(--header-height) - var(--bottom-inset))",
        position: "relative",
      }}
    >
      <ActivitiesDialog open={open} selected={activity} onClose={handleClose} />
      <Box sx={{ flex: 1, minHeight: 140, position: "relative" }}>
        <Box sx={{ inset: 0, position: "absolute" }}>
          <MapView />
        </Box>
      </Box>
      <Box
        component={"section"}
        aria-labelledby={"track-title"}
        sx={{
          bgcolor: "background.paper",
          borderRadius: { sm: 1 },
          boxShadow: { sm: 6 },
          left: { sm: 16 },
          padding: 2,
          position: { sm: "absolute" },
          top: { sm: 16 },
          width: { sm: 340 },
        }}
      >
        <Typography variant={"h1"} id={"track-title"} sx={{ marginBottom: 1.5 }}>
          Track
        </Typography>
        <Button
          variant={activity ? "outlined" : "contained"}
          size={"large"}
          fullWidth
          aria-haspopup={"dialog"}
          aria-label={activity && `Activity: ${activity}. Change`}
          startIcon={activity ? <ActivityIcon name={activity} /> : <PlayArrow />}
          endIcon={activity && <ExpandMore />}
          onClick={() => setOpen(true)}
          sx={{
            fontSize: "1.125rem",
            minHeight: 60,
            ...(activity && { "& .MuiButton-endIcon": { marginLeft: "auto" }, justifyContent: "flex-start" }),
          }}
        >
          {activity ?? "Choose an Activity"}
        </Button>
        {activity && (
          <Typography color={"textSecondary"} sx={{ marginTop: 1 }} role={"status"}>
            Your route and time are not recorded yet.
          </Typography>
        )}
        <Box sx={{ display: "flex", gap: 1, marginTop: 1.5 }}>
          <Button component={Link} to={"/track/gym"} startIcon={<FitnessCenter />} sx={secondaryStyle}>
            Gym
          </Button>
          <Button
            color={"inherit"}
            startIcon={<MonitorHeart />}
            sx={{ ...secondaryStyle, color: "text.secondary" }}
            onClick={() => notify("Heart rate monitoring is not available yet.")}
          >
            Heart Rate
          </Button>
          <Button
            color={"inherit"}
            startIcon={<MusicNote />}
            sx={{ ...secondaryStyle, color: "text.secondary" }}
            onClick={() => notify("Music is not available yet.")}
          >
            Music
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
