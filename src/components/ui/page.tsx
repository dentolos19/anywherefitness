import { ArrowBack } from "@mui/icons-material";
import { Box, Button, Container, Fab, IconButton, Typography } from "@mui/material";
import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { type ReactNode } from "react";

export type PageAction = { icon: ReactNode; label: string; onClick: () => void };

type PageProps = {
  title: string;
  /** The page above this one. The back button goes there when the visitor did not come from inside the app. */
  parent?: "/" | "/profile" | "/track";
  /** What the page is for. It floats within reach of a thumb on phones and sits beside the title elsewhere. */
  action?: PageAction;
  children: ReactNode;
};

/** A titled column of content, which every page but the map uses. */
export default function Page(props: PageProps) {
  const { action, parent } = props;
  const navigate = useNavigate();
  const router = useRouter();
  const canGoBack = useCanGoBack();

  const handleBack = () => {
    if (canGoBack) router.history.back();
    else if (parent) void navigate({ to: parent });
  };

  return (
    <Container
      disableGutters
      maxWidth={false}
      sx={{
        maxWidth: { xs: 640, sm: 672 },
        paddingBottom: { xs: action ? 12 : 3, sm: 5 },
        paddingInline: { sm: 2 },
        paddingTop: { xs: 2, sm: 4 },
      }}
    >
      <Box sx={{ alignItems: "center", display: "flex", gap: 0.5, marginBottom: 2, minHeight: 48, paddingInline: 2 }}>
        {parent && (
          <IconButton aria-label={"Back"} edge={"start"} onClick={handleBack}>
            <ArrowBack />
          </IconButton>
        )}
        <Typography variant={"h1"} sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
          {props.title}
        </Typography>
        {action && (
          <Button
            variant={"contained"}
            startIcon={action.icon}
            onClick={action.onClick}
            sx={{ display: { xs: "none", sm: "inline-flex" } }}
          >
            {action.label}
          </Button>
        )}
      </Box>
      {props.children}
      {action && (
        <Fab
          variant={"extended"}
          color={"primary"}
          onClick={action.onClick}
          sx={{
            bottom: "calc(var(--bottom-inset) + 20px)",
            display: { xs: "inline-flex", sm: "none" },
            fontSize: "1.0625rem",
            gap: 1,
            height: 56,
            position: "fixed",
            right: 16,
          }}
        >
          {action.icon}
          {action.label}
        </Fab>
      )}
    </Container>
  );
}

/** A surface that spans the screen on phones, where margins waste space, and is a rounded card elsewhere. */
export function Section(props: { children: ReactNode; label?: string; padded?: boolean }) {
  return (
    <Box
      component={props.label ? "section" : "div"}
      aria-label={props.label}
      sx={{
        bgcolor: "background.paper",
        borderRadius: { xs: 0, sm: 1 },
        marginBottom: { xs: 1, sm: 2 },
        padding: props.padded ? 2 : 0,
      }}
    >
      {props.children}
    </Box>
  );
}
