import { Box } from "@mui/material";

import { PIN_COLOR } from "#/lib/theme";

/** The map pin from the logo, dropped above the section the visitor is in. */
export default function Pin() {
  return (
    <Box
      component={"svg"}
      viewBox={"0 0 12 17"}
      aria-hidden
      sx={{
        "@keyframes drop": { from: { opacity: 0, transform: "translate(-50%, -8px)" } },
        animation: "drop 180ms ease-out",
        height: { xs: 18, sm: 15 },
        left: "50%",
        position: "absolute",
        // On the edge of the bar on phones, and above the label in the header.
        top: { xs: -8, sm: 5 },
        transform: "translateX(-50%)",
        width: { xs: 13, sm: 11 },
      }}
    >
      <path fill={PIN_COLOR} d={"M6 0a6 6 0 0 0-6 6c0 4 4 11 6 11s6-7 6-11a6 6 0 0 0-6-6Z"} />
      <circle cx={6} cy={6} r={3} fill={"#fff"} />
    </Box>
  );
}
