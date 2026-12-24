import { FitnessCenter, MonitorHeart, MusicNote } from "@mui/icons-material";
import { Box, Button, ToggleButton, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";

import ActivityIcon from "#/components/activity-icon";
import { useApp } from "#/components/app-context";
import MapView from "#/components/map-view";
import activities from "#/data/activities.json";
import { createHead } from "#/lib/head";

type TrackSearch = { activity?: string };

export const Route = createFileRoute("/track/")({
  component: Track,
  head: createHead("Track"),
  // Kept in the address, so the choice survives a reload and a visit to the gym page.
  validateSearch: ({ activity }: Record<string, unknown>): TrackSearch =>
    activities.some(({ name }) => name === activity) ? { activity: activity as string } : {},
});

function Track() {
  const { notify } = useApp();
  const { activity } = Route.useSearch();
  const navigate = Route.useNavigate();

  // Choosing the current activity again clears it.
  const handleChoose = (value: string) =>
    void navigate({ replace: true, search: value === activity ? {} : { activity: value } });

  return (
    <Box
      sx={{
        display: { xs: "flex", sm: "grid" },
        flexDirection: "column",
        minHeight: "calc(100dvh - var(--header-height) - var(--bottom-inset))",
      }}
    >
      <Box sx={{ flex: 1, gridArea: { sm: "1 / 1" }, minHeight: 200, position: "relative" }}>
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
          // Shares a grid cell with the map, so the map grows when the panel is taller than a sideways phone.
          alignSelf: { sm: "start" },
          gridArea: { sm: "1 / 1" },
          margin: { sm: 2 },
          padding: 2,
          position: "relative",
          width: { sm: 340 },
        }}
      >
        <Typography variant={"h1"} id={"track-title"}>
          Track
        </Typography>
        <Typography role={"status"} color={"textSecondary"} sx={{ marginBottom: 1.5, marginTop: 0.5 }}>
          {activity ? "Your route and time are not recorded yet." : "Choose an activity."}
        </Typography>
        <Box
          role={"group"}
          aria-label={"Activity"}
          sx={{ display: "grid", gap: 1, gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}
        >
          {activities.map(({ name }) => (
            <ToggleButton
              key={name}
              value={name}
              aria-label={name}
              selected={name === activity}
              onClick={() => handleChoose(name)}
              sx={{
                "& svg": { color: "primary.main", fontSize: 28 },
                color: "text.primary",
                flexDirection: "column",
                gap: 0.5,
                lineHeight: 1.15,
                minHeight: 76,
                paddingInline: 0.5,
              }}
            >
              <ActivityIcon name={name} />
              {/* The full name, with its example, is too long for a tile. */}
              {name.split(" (")[0]}
            </ToggleButton>
          ))}
        </Box>
        <Button
          component={Link}
          to={"/track/gym"}
          variant={"outlined"}
          fullWidth
          startIcon={<FitnessCenter />}
          sx={{ marginTop: 1.5 }}
        >
          Gym Workouts
        </Button>
        <Box sx={{ color: "text.secondary", display: "flex", gap: 1, marginBottom: -1, marginTop: 0.5 }}>
          <Button
            color={"inherit"}
            startIcon={<MonitorHeart />}
            sx={{ flex: 1 }}
            onClick={() => notify("Heart rate monitoring is not available yet.")}
          >
            Heart Rate
          </Button>
          <Button
            color={"inherit"}
            startIcon={<MusicNote />}
            sx={{ flex: 1 }}
            onClick={() => notify("Music is not available yet.")}
          >
            Music
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
