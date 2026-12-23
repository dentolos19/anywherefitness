import { Button, Container, Typography } from "@mui/material";
import { Link } from "@tanstack/react-router";

export default function NotFound() {
  return (
    <Container sx={{ marginTop: 4, textAlign: "center" }}>
      <Typography variant={"h5"} component={"h1"} gutterBottom>
        Page Not Found
      </Typography>
      <Typography gutterBottom>The page you are looking for does not exist.</Typography>
      <Button component={Link} to={"/"} variant={"contained"} sx={{ marginTop: 2 }}>
        Home
      </Button>
    </Container>
  );
}
