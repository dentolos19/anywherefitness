import { Box, Container, Paper, Stack, Tooltip, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import PageTitle from "#/components/page-title";

const sections = [
  {
    title: "Calories",
    achievements: [
      {
        name: "Burn 69,420 Calories",
        unlocked: true,
        iconUrl: "/assets/fire.png",
      },
      {
        name: "Burn 69,696,969 Calories",
        unlocked: false,
        iconUrl: "/assets/rock.png",
      },
    ],
  },
  {
    title: "Sports",
    achievements: [
      {
        name: "Played 10 games of soccer",
        unlocked: true,
        iconUrl: "/assets/goal.png",
      },
      {
        name: "Run 1,000 Kilometers",
        unlocked: false,
        iconUrl: "/assets/finish.png",
      },
    ],
  },
  {
    title: "Activities",
    achievements: [
      {
        name: "Walk 100,000 steps",
        unlocked: true,
        iconUrl: "/assets/100.png",
      },
      {
        name: "Complete 100 Reps In Under 10 Seconds",
        unlocked: false,
        iconUrl: "/assets/time.png",
      },
      {
        name: "Run Over 20 Kilometers Per Hour",
        unlocked: true,
        iconUrl: "/assets/boots.png",
      },
      {
        name: "Slay A Dinosaur",
        unlocked: true,
        iconUrl: "/assets/dinosaur.png",
      },
    ],
  },
];

export const Route = createFileRoute("/profile/achievements")({ component: Page });

function Page() {
  return (
    <Container sx={{ my: 2 }}>
      <PageTitle>Achievements</PageTitle>
      <Stack
        spacing={1}
        sx={{
          maxWidth: 600,
          mx: "auto",
        }}
      >
        {sections.map((section) => (
          <Paper key={section.title} sx={{ p: 2 }}>
            <Typography variant={"h5"} component={"h2"} gutterBottom>
              {section.title}
            </Typography>
            <Stack direction={"row"} sx={{ flexWrap: "wrap", justifyContent: "space-evenly" }}>
              {section.achievements.map((item) => {
                const label = item.unlocked ? item.name : `${item.name} (Locked)`;
                return (
                  <Tooltip key={item.name} title={label}>
                    <Box
                      sx={{
                        width: 100,
                        height: 100,
                        opacity: item.unlocked ? 1 : 0.5,
                      }}
                    >
                      <img src={item.iconUrl} alt={label} />
                    </Box>
                  </Tooltip>
                );
              })}
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}
