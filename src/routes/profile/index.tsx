import { Edit } from "@mui/icons-material";
import { Avatar, Box, Button, Container, Divider, Fab, Paper, Stack, Tab, Tabs, Typography } from "@mui/material";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "#/components/app-context";
import { getFileUrl } from "#/lib/database";

export const Route = createFileRoute("/profile/")({ component: Page });

function Page() {
  const { user } = useApp();
  const [range, setRange] = useState<"weekly" | "monthly" | "yearly">("weekly");

  return (
    <Container sx={{ my: 2 }}>
      <Stack spacing={1} sx={{ maxWidth: 600, mx: "auto" }}>
        <Paper sx={{ display: "flex", padding: 2, flexDirection: "column", gap: 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
            }}
          >
            <Avatar alt={""} src={user?.avatar && getFileUrl(user.avatar)} sx={{ width: 100, height: 100 }} />
            <Box>
              <Typography variant={"h5"} component={"h1"} sx={{ overflowWrap: "anywhere" }}>
                {user?.name}
              </Typography>
              <Typography color={"text.secondary"}>Rookie</Typography>
            </Box>
          </Box>
        </Paper>
        <Paper>
          <Tabs aria-label={"Statistics Range"} value={range} centered onChange={(_, value) => setRange(value)}>
            <Tab label={"Weekly"} value={"weekly"} />
            <Tab label={"Monthly"} value={"monthly"} />
            <Tab label={"Yearly"} value={"yearly"} />
          </Tabs>
          <Box
            sx={{
              display: "flex",
              height: 100,
              alignItems: "center",
              justifyContent: "space-evenly",
            }}
          >
            <Box sx={{ textAlign: "center" }}>
              <Typography>Avg. Distance</Typography>
              <Typography variant={"h5"} component={"p"}>
                0
              </Typography>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography>Avg. Time</Typography>
              <Typography variant={"h5"} component={"p"}>
                0
              </Typography>
            </Box>
          </Box>
        </Paper>
        <Paper>
          <Box sx={{ display: "grid", height: 100, placeItems: "center" }}>
            <Button component={Link} to={"/profile/achievements"}>
              Achievements
            </Button>
          </Box>
          <Divider />
          <Box sx={{ display: "grid", height: 100, placeItems: "center" }}>
            <Button component={Link} to={"/profile/goals"}>
              Goals
            </Button>
          </Box>
        </Paper>
      </Stack>
      <Fab
        aria-label={"Edit Account"}
        component={Link}
        to={"/settings"}
        sx={{ position: "fixed", bottom: { xs: 108, sm: 58 }, right: 30 }}
      >
        <Edit />
      </Fab>
    </Container>
  );
}
