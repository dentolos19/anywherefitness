import { ArrowBack } from "@mui/icons-material";
import { Box, Button, Container, Fab, IconButton, Typography } from "@mui/material";
import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { type ReactNode } from "react";

export type PageAction = { icon: ReactNode; label: string; onClick: () => void };

const COLUMN_WIDTH = 672;
const ASIDE_WIDTH = 304;

type PageProps = {
  title: string;
  /** The page above this one. The back button goes there when the visitor did not come from inside the app. */
  parent?: "/" | "/profile" | "/track";
  /** What the page is for. It floats within reach of a thumb on phones and sits beside the title elsewhere. */
  action?: PageAction;
  /** What stands beside the column on wide screens, such as a summary. It must be reachable from another page too. */
  aside?: ReactNode;
  /** Where the page offers its action in the content on larger screens, the button beside the title is left out. */
  floatingOnly?: boolean;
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
        display: { lg: props.aside ? "grid" : undefined },
        columnGap: 3,
        gridTemplateColumns: `minmax(0, 1fr) ${ASIDE_WIDTH}px`,
        maxWidth: { xs: 640, sm: COLUMN_WIDTH, lg: props.aside ? COLUMN_WIDTH + ASIDE_WIDTH + 24 : undefined },
        paddingBottom: { xs: action ? 12 : 3, sm: 5 },
        paddingInline: { sm: 2 },
        paddingTop: { xs: 2, sm: 4 },
      }}
    >
      <Box
        sx={{
          alignItems: "center",
          display: "flex",
          gap: 0.5,
          gridColumn: "1 / -1",
          marginBottom: 2,
          minHeight: 48,
          paddingInline: 2,
        }}
      >
        {parent && (
          <IconButton aria-label={"Back"} edge={"start"} onClick={handleBack}>
            <ArrowBack />
          </IconButton>
        )}
        <Typography variant={"h1"} sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>
          {props.title}
        </Typography>
        {action && !props.floatingOnly && (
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
      <Box sx={{ minWidth: 0 }}>{props.children}</Box>
      {props.aside && (
        <Box component={"aside"} sx={{ display: { xs: "none", lg: "block" } }}>
          {props.aside}
        </Box>
      )}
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
