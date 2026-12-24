import { Button, Stack, Typography } from "@mui/material";
import { type ErrorComponentProps, Link, useRouter } from "@tanstack/react-router";

import Page from "#/components/ui/page";

export default function ErrorOccurred(props: ErrorComponentProps) {
  const router = useRouter();

  const handleRetry = async () => {
    await router.invalidate();
    props.reset();
  };

  return (
    <Page title={"Something Went Wrong"}>
      <Typography sx={{ marginBottom: 3, overflowWrap: "anywhere", paddingInline: 2 }}>
        {import.meta.env.DEV ? String(props.error) : "This page could not be shown. Try again in a moment."}
      </Typography>
      <Stack direction={"row"} spacing={1} sx={{ paddingInline: 2 }}>
        <Button variant={"contained"} onClick={handleRetry}>
          Try Again
        </Button>
        <Button component={Link} to={"/"} variant={"outlined"}>
          Go to Home
        </Button>
      </Stack>
    </Page>
  );
}
