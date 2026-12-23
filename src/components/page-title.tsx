import { Typography } from "@mui/material";

/** The page's heading for screen readers, where the design shows none. */
export default function PageTitle(props: { children: string }) {
  return (
    <Typography
      component={"h1"}
      sx={{
        clipPath: "inset(50%)",
        height: "1px",
        overflow: "hidden",
        position: "absolute",
        whiteSpace: "nowrap",
        width: "1px",
      }}
    >
      {props.children}
    </Typography>
  );
}
