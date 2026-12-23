import { Box, Typography } from "@mui/material";

/** The logo and name, as on the banner. The name hides where the header is too narrow for it. */
export default function Brand(props: { compact?: boolean }) {
  return (
    <Box sx={{ alignItems: "center", display: "flex", gap: 1.25 }}>
      <img src={"/android-chrome-192x192.png"} alt={""} width={40} height={40} />
      <Typography
        component={"span"}
        sx={{
          fontSize: "1.375rem",
          fontStretch: "75%",
          fontWeight: 800,
          lineHeight: 1,
          whiteSpace: "nowrap",
          ...(props.compact && {
            // Hidden from sight only, so the link that holds it keeps its name.
            "@media (min-width: 600px) and (max-width: 859.95px)": {
              clipPath: "inset(50%)",
              height: "1px",
              overflow: "hidden",
              position: "absolute",
              width: "1px",
            },
          }),
        }}
      >
        Anywhere Fitness
      </Typography>
    </Box>
  );
}
