import { Box, Container, Paper, Stack, Typography } from "@mui/material";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({ component: Page });

function Page() {
  return (
    <Container sx={{ my: 2 }}>
      <Stack spacing={1} sx={{ maxWidth: 600, mx: "auto" }}>
        <Paper sx={{ padding: 2 }}>
          <Typography variant={"h5"} component={"h1"} gutterBottom>
            About Us
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Anywhere Fitness is a fitness company dedicated to tackling the issue of healthy living around the world
            with the use of technology. Anywhere Fitness aims to give individuals the ability to track their progress
            and connect with others to work towards a healthier lifestyle.
          </Typography>
          <Typography variant={"h6"} component={"h2"} gutterBottom>
            Our History
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Anywhere Fitness was founded back in 2018, started by our founder, Mr. Ong Lai Huat together with his
            friends, Kok Eng Song and Kin Lian Tan. The company was funded by the Aiwolres Pontomorow Association with
            generous resources used to develop the web app. Anywhere Fitness was greatly impacted back in the COVID-19
            period where people went out less which led to a steep decrease in usage. Currently Anywhere Fitness is one
            of the most used apps.
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Anywhere Fitness is a fitness company launched back in 2018 with a mission to use technology to promote a
            healthy lifestyle worldwide. The company was founded by Mr. Ong Lai Huat and his friends Kok Eng Song and
            Kin Lian Tan. Funding was obtained from the Aivolres Pontomoro Association, which provided a generous amount
            of resources for the development of this web application.
          </Typography>
          <Typography variant={"h6"} component={"h2"} gutterBottom>
            Our Mission
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            The primary mission of Anywhere Fitness is to empower individuals with the ability to track their own
            progress and find like-minded people to help one another reach towards a common fitness goal.
          </Typography>
          <Typography variant={"h6"} component={"h2"} gutterBottom>
            Our Challenges
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Back in 2019, the company faced an early block to its development due to the COVID-19 pandemic. The company
            noticed a steep decline in its users due to tighter restrictions from going out. However, with strong
            perseverance, the company was able to overcome its first major obstacle and continue its mission to ensure
            individuals pursue a healthy lifestyle.
          </Typography>
          <Typography variant={"h6"} component={"h2"} gutterBottom>
            Now
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Currently, Anywhere Fitness stands as one of the most used and preferred fitness apps in the industry.
            Various users praise its success in helping them achieve their fitness goals and reach a healthier
            lifestyle. Anywhere Fitness with this, is inspired to continue and work towards a future where many more
            individuals can achieve their fitness goals and lead a healthier lifestyle.
          </Typography>
        </Paper>
        <Paper sx={{ padding: 2 }}>
          <Typography variant={"h5"} component={"h2"} gutterBottom>
            Frequently Asked Questions
          </Typography>
          <Box
            sx={{
              marginBottom: "16px",
            }}
          >
            <Typography
              variant={"h6"}
              component={"h3"}
              sx={{
                marginBottom: "16px",
              }}
            >
              1. Is our app free?
            </Typography>
            <Typography
              sx={{
                marginBottom: "16px",
              }}
            >
              Yes, our app is free to use!
            </Typography>
            <Typography
              variant={"h6"}
              component={"h3"}
              sx={{
                marginBottom: "16px",
              }}
            >
              2. Does this app access my home Wi-Fi?
            </Typography>
            <Typography
              sx={{
                marginBottom: "16px",
              }}
            >
              Only if the users turn on the Wi-Fi... Sorry I didn&apos;t understand your question. (ref. Shou Zi Chew)
            </Typography>
            <Typography
              variant={"h6"}
              component={"h3"}
              sx={{
                marginBottom: "16px",
              }}
            >
              3. Does this app access other devices on the home Wi-Fi network?
            </Typography>
            <Typography
              sx={{
                marginBottom: "16px",
              }}
            >
              We don&apos;t do anything that is beyond industry norms.
            </Typography>
          </Box>
        </Paper>
        <Paper sx={{ padding: 2 }}>
          <Typography variant={"h5"} component={"h2"} gutterBottom>
            Contact Us
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Buangkok Green Medical Park <br />
            10 Buangkok View <br />
            Singapore 539747
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Tel: 6389 2000
          </Typography>
          <Typography
            sx={{
              marginBottom: "16px",
            }}
          >
            Email: imh_appt@imh.com.sg
          </Typography>
        </Paper>
      </Stack>
    </Container>
  );
}
