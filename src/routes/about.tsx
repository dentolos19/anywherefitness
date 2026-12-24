import { Box, Link, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

import Page, { Section } from "#/components/ui/page";
import { publicHead } from "#/lib/seo";

const questions = [
  {
    question: "Is the app free?",
    answer: "Yes. There is nothing to buy.",
  },
  {
    question: "What can other people see?",
    answer:
      "Everyone with an account can see your posts and ads, with your name, username, and photo. Your email, goals, and workouts are visible only to you.",
  },
  {
    question: "Does the app know where I am?",
    answer:
      "No. It never asks for your location, and the map opens at the same place for everyone. If you upload a photo that has a location saved in it, the app removes it.",
  },
  {
    question: "Does the app access my home Wi-Fi or other devices on it?",
    answer: "No. It is a website, and it only talks to its own server and to the map provider.",
  },
];

export const Route = createFileRoute("/about")({
  component: About,
  head: () =>
    publicHead(
      "/about",
      "About",
      "How Anywhere Fitness brings a fitness community and simple workout tracking together.",
    ),
});

function About() {
  return (
    <Page title={"About"} parent={"/"}>
      <Section padded>
        <Box
          component={"img"}
          src={"/assets/title.png"}
          alt={"Anywhere Fitness"}
          width={915}
          height={272}
          sx={{ display: "block", height: "auto", marginBottom: 2, marginInline: "auto", maxWidth: 400, width: "100%" }}
        />
        <Typography sx={{ marginBottom: 2 }}>
          Anywhere Fitness brings a fitness community and simple workout tracking together. Share how your training
          went, find people to train with, plan your gym workouts, and keep your goals in one place.
        </Typography>
        <Typography>
          It was built for Code Overflow 2023, a hackathon that asked how technology could encourage healthy living, and
          it placed third.
        </Typography>
      </Section>
      <Section padded>
        <Typography variant={"h2"} gutterBottom>
          What Is Missing
        </Typography>
        <Typography>
          This app is a concept, so some of it is only for show. Activity tracking, the heart rate monitor, music, the
          rest timer, likes, comments, sharing, and joining an ad do not work yet, and the statistics and achievements
          are samples.
        </Typography>
      </Section>
      <Section padded>
        <Typography variant={"h2"} sx={{ marginBottom: 2 }}>
          Frequently Asked Questions
        </Typography>
        <Box component={"dl"} sx={{ display: "grid", gap: 2.5, margin: 0 }}>
          {questions.map(({ answer, question }) => (
            <div key={question}>
              <Typography component={"dt"} variant={"h3"} gutterBottom>
                {question}
              </Typography>
              <Typography component={"dd"} sx={{ margin: 0 }}>
                {answer}
              </Typography>
            </div>
          ))}
        </Box>
      </Section>
      <Section padded>
        <Typography variant={"h2"} gutterBottom>
          Contact Us
        </Typography>
        <Typography>
          Found a problem or have an idea? Open an issue on{" "}
          <Link href={"https://github.com/dentolos19/anywherefitness/issues"} rel={"noopener"} target={"_blank"}>
            GitHub
          </Link>
          , or email <Link href={"mailto:dennise@dennise.me"}>dennise@dennise.me</Link>.
        </Typography>
      </Section>
      <Section padded>
        <Typography variant={"h2"} gutterBottom>
          Privacy and Terms
        </Typography>
        <Typography>
          Read the <Link href={"https://dennise.me/privacy"}>Privacy Policy</Link> and the{" "}
          <Link href={"https://dennise.me/terms"}>Terms of Service</Link>, which cover every app by Dennise.
        </Typography>
      </Section>
    </Page>
  );
}
