import { Box, CircularProgress } from "@mui/material";

export default function Loading() {
  return (
    <Box sx={{ display: "grid", minHeight: "50dvh", placeItems: "center" }}>
      <CircularProgress aria-label={"Loading"} />
    </Box>
  );
}
