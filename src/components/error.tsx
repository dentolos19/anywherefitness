import { Button, Container, Stack, Typography } from "@mui/material";
import { type ErrorComponentProps, Link, useRouter } from "@tanstack/react-router";

export default function ErrorOccurred(props: ErrorComponentProps) {
  const router = useRouter();

  const handleRetry = async () => {
    await router.invalidate();
    props.reset();
  };

  return (
    <Container sx={{ marginTop: 4, textAlign: "center" }}>
      <Typography variant={"h5"} component={"h1"} gutterBottom>
        Something Went Wrong
      </Typography>
      <Typography gutterBottom>
        {import.meta.env.DEV ? String(props.error) : "This page could not be shown. Try again in a moment."}
      </Typography>
      <Stack direction={"row"} spacing={1} sx={{ justifyContent: "center", marginTop: 2 }}>
        <Button variant={"contained"} onClick={handleRetry}>
          Try Again
        </Button>
        <Button component={Link} to={"/"} variant={"outlined"}>
          Home
        </Button>
      </Stack>
    </Container>
  );
}
