import { Alert, Box, Button } from "@mui/material";

type OlderButtonProps = {
  children: string;
  error: string;
  pending: boolean;
  onClick: () => void;
};

/** Loads the next page at the end of a list. */
export default function OlderButton(props: OlderButtonProps) {
  return (
    <Box sx={{ paddingInline: { xs: 2, sm: 0 }, textAlign: "center" }}>
      {props.error && (
        <Alert severity={"error"} sx={{ marginBottom: 1, textAlign: "start" }}>
          {props.error}
        </Alert>
      )}
      <Button variant={"outlined"} loading={props.pending} onClick={props.onClick}>
        {props.children}
      </Button>
    </Box>
  );
}
