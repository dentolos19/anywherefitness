import { Alert, Box, Button, Skeleton, Stack, Typography } from "@mui/material";

export function ListSkeleton(props: { height: number; label: string }) {
  return (
    <Stack role={"status"} aria-label={props.label} spacing={1}>
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} variant={"rounded"} height={props.height} />
      ))}
    </Stack>
  );
}

export function LoadError(props: { children: string; onRetry: () => void }) {
  return (
    <Alert
      severity={"error"}
      action={
        <Button color={"inherit"} size={"small"} sx={{ whiteSpace: "nowrap" }} onClick={props.onRetry}>
          Try Again
        </Button>
      }
    >
      {props.children}
    </Alert>
  );
}

export function EmptyState(props: { children: string; title: string }) {
  return (
    <Box sx={{ padding: 4, textAlign: "center" }}>
      <Typography>{props.title}</Typography>
      <Typography color={"textSecondary"}>{props.children}</Typography>
    </Box>
  );
}
