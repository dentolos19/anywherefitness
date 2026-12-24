import { Button, Typography } from "@mui/material";
import { Link } from "@tanstack/react-router";

import Page from "#/components/ui/page";

export default function NotFound() {
  return (
    <Page title={"Page Not Found"}>
      <Typography sx={{ marginBottom: 3, paddingInline: 2 }}>
        This address does not lead anywhere. The page may have moved, or the link may be mistyped.
      </Typography>
      <Button component={Link} to={"/"} variant={"contained"} sx={{ marginInline: 2 }}>
        Go to Home
      </Button>
    </Page>
  );
}
