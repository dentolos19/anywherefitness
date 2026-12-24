import { Lock } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import Page, { Section } from "#/components/ui/page";
import { pageHead } from "#/lib/seo";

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
        name: "Play 10 Games of Soccer",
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
        name: "Walk 100,000 Steps",
        unlocked: true,
        iconUrl: "/assets/100.png",
      },
      {
        name: "Complete 100 Reps in Under 10 Seconds",
        unlocked: false,
        iconUrl: "/assets/time.png",
      },
      {
        name: "Run Over 20 Kilometers Per Hour",
        unlocked: true,
        iconUrl: "/assets/boots.png",
      },
      {
        name: "Slay a Dinosaur",
        unlocked: true,
        iconUrl: "/assets/dinosaur.png",
      },
    ],
  },
];

export const Route = createFileRoute("/profile/achievements")({
  component: Achievements,
  head: () => pageHead("Achievements"),
});

function Achievements() {
  return (
    <Page title={"Achievements"} parent={"/profile"}>
      <Typography color={"textSecondary"} sx={{ marginBottom: 2, paddingInline: 2 }}>
        These are samples. Your activity does not unlock them yet.
      </Typography>
      {sections.map((section) => (
        <Section key={section.title} label={section.title} padded>
          <Typography variant={"h2"} sx={{ marginBottom: 2 }}>
            {section.title}
          </Typography>
          <Box
            component={"ul"}
            sx={{
              columnGap: 2,
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(auto-fit, minmax(136px, 1fr))" },
              listStyle: "none",
              margin: 0,
              padding: 0,
              rowGap: 3,
            }}
          >
            {section.achievements.map((item) => (
              <Box component={"li"} key={item.name} sx={{ textAlign: "center" }}>
                <Box
                  sx={{
                    aspectRatio: "1",
                    bgcolor: item.unlocked ? "#fff" : "background.default",
                    border: item.unlocked ? 0 : 1,
                    borderColor: "divider",
                    borderRadius: "50%",
                    marginBottom: 1,
                    marginInline: "auto",
                    overflow: "hidden",
                    width: 88,
                  }}
                >
                  <Box
                    component={"img"}
                    src={item.iconUrl}
                    alt={""}
                    sx={{
                      display: "block",
                      filter: item.unlocked ? undefined : "grayscale(1)",
                      height: "100%",
                      objectFit: "cover",
                      opacity: item.unlocked ? 1 : 0.6,
                      width: "100%",
                    }}
                  />
                </Box>
                <Typography sx={{ fontWeight: 700, lineHeight: 1.3 }}>{item.name}</Typography>
                <Typography
                  variant={"body2"}
                  color={"textSecondary"}
                  sx={{ alignItems: "center", display: "inline-flex", gap: 0.5, marginTop: 0.5 }}
                >
                  {!item.unlocked && <Lock sx={{ fontSize: 16 }} />}
                  {item.unlocked ? "Unlocked" : "Locked"}
                </Typography>
              </Box>
            ))}
          </Box>
        </Section>
      ))}
    </Page>
  );
}
