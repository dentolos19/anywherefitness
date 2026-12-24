import { Alert, Box, Button, Skeleton, Stack, Typography } from "@mui/material";
import { type ReactNode } from "react";

import { type PageAction } from "#/components/ui/page";

export function ListSkeleton(props: { height: number; label: string }) {
  return (
    <Stack role={"status"} aria-label={props.label} spacing={{ xs: 1, sm: 2 }}>
      {[0, 1, 2].map((index) => (
        <Skeleton
          key={index}
          variant={"rectangular"}
          height={props.height}
          sx={{ borderRadius: { xs: 0, sm: 1 }, bgcolor: "background.paper" }}
        />
      ))}
    </Stack>
  );
}

export function LoadError(props: { children: string; onRetry: () => void }) {
  return (
    <Alert
      severity={"error"}
      variant={"outlined"}
      sx={{ bgcolor: "background.paper", color: "text.primary", marginInline: { xs: 2, sm: 0 } }}
      action={
        <Button color={"error"} sx={{ whiteSpace: "nowrap" }} onClick={props.onRetry}>
          Try Again
        </Button>
      }
    >
      {props.children}
    </Alert>
  );
}

/** Says what will be here and how to start. Its button takes the place of the page's own action. */
export function EmptyState(props: { action: PageAction; children: string; icon: ReactNode; title: string }) {
  return (
    <Box
      sx={{
        "& > svg": { color: "primary.main", fontSize: 48 },
        paddingBlock: 6,
        paddingInline: 3,
        textAlign: "center",
      }}
    >
      {props.icon}
      <Typography variant={"h2"} component={"p"} sx={{ marginBlock: 1 }}>
        {props.title}
      </Typography>
      <Typography color={"textSecondary"} sx={{ marginInline: "auto", maxWidth: 360 }}>
        {props.children}
      </Typography>
      <Button
        variant={"contained"}
        size={"large"}
        startIcon={props.action.icon}
        onClick={props.action.onClick}
        sx={{ marginTop: 3 }}
      >
        {props.action.label}
      </Button>
    </Box>
  );
}
