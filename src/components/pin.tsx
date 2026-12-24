import { Box } from "@mui/material";

import { PIN_COLOR } from "#/lib/theme";

/** The map pin from the logo, dropped on the section the visitor is in. It slides between sections as a page changes. */
export default function Pin() {
  return (
    <Box
      component={"svg"}
      viewBox={"0 0 12 17"}
      aria-hidden
      sx={{
        height: { xs: 18, sm: 20 },
        left: { xs: "50%", sm: "auto" },
        position: "absolute",
        right: { sm: 6, md: 16 },
        // On the edge of the bar on phones, in the corner of the narrow sidebar, and at the end of the wide one.
        top: { xs: -8, sm: 6, md: "50%" },
        transform: { xs: "translateX(-50%)", sm: "none", md: "translateY(-50%)" },
        viewTransitionName: "pin",
        width: { xs: 13, sm: 14 },
      }}
    >
      <path fill={PIN_COLOR} d={"M6 0a6 6 0 0 0-6 6c0 4 4 11 6 11s6-7 6-11a6 6 0 0 0-6-6Z"} />
      <circle cx={6} cy={6} r={3} fill={"#fff"} />
    </Box>
  );
}
