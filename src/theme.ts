import { createTheme } from "@mui/material/styles";

/** The deep green of the app bar and the sign-in panel, the same in both color schemes. */
export const BRAND_COLOR = "#0B4A3B";
/** The map pin from the logo. It only marks where the visitor is. */
export const PIN_COLOR = "#ED1C24";

/** Holds the color scheme on the root element: `light` or `dark`. */
export const COLOR_SCHEME_ATTRIBUTE = "data-color-scheme";

const fontFamily = '"Roboto Variable", Arial, sans-serif';
const heading = { fontStretch: "75%", fontWeight: 800, letterSpacing: "-0.005em", lineHeight: 1.1 };

const theme = createTheme({
  colorSchemes: {
    dark: {
      palette: {
        background: { default: "#101C18", paper: "#1A2A24" },
        divider: "#33473F",
        error: { contrastText: "#410002", main: "#FFB4A9" },
        info: { contrastText: "#06281B", main: "#A5D3DC" },
        primary: { contrastText: "#06281B", main: "#8ADFA6" },
        success: { contrastText: "#06281B", main: "#8ADFA6" },
        text: { primary: "#F1F7F4", secondary: "#B7C9C0" },
        warning: { contrastText: "#2B1700", main: "#FFC46B" },
      },
    },
    light: {
      palette: {
        background: { default: "#EAF0ED", paper: "#FFFFFF" },
        divider: "#C9D6CF",
        error: { contrastText: "#FFFFFF", main: "#B3261E" },
        info: { contrastText: "#FFFFFF", main: "#245D69" },
        primary: { contrastText: "#FFFFFF", main: "#0E5C4A" },
        success: { contrastText: "#FFFFFF", main: "#0E5C4A" },
        text: { primary: "#10231D", secondary: "#41554D" },
        warning: { contrastText: "#FFFFFF", main: "#8A4B00" },
      },
    },
  },
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE },
  shape: { borderRadius: 12 },
  typography: {
    body2: { fontSize: "0.9375rem" },
    button: { fontSize: "1rem", fontWeight: 700, letterSpacing: 0, textTransform: "none" },
    fontFamily,
    h1: { ...heading, fontSize: "2.25rem" },
    h2: { ...heading, fontSize: "1.5rem", fontWeight: 700 },
    h3: { fontSize: "1.0625rem", fontWeight: 700, lineHeight: 1.35 },
  },
  components: {
    MuiAlert: {
      styleOverrides: {
        action: { alignItems: "center", paddingBlock: 0 },
        root: { alignItems: "center", fontSize: "1rem" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 48, paddingInline: 20 },
        sizeLarge: { fontSize: "1.0625rem" },
        text: { paddingInline: 12 },
      },
    },
    MuiDialog: {
      defaultProps: { scroll: "paper" },
      styleOverrides: {
        // The concept notice stays visible under every dialog. On phones, dialogs open at the bottom, within reach.
        container: ({ theme }) => ({
          paddingBottom: "var(--concept-notice-height)",
          [theme.breakpoints.down("sm")]: { alignItems: "flex-end" },
        }),
        paper: ({ theme }) => ({
          [theme.breakpoints.down("sm")]: {
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            margin: 0,
            maxHeight: "calc(100% - 24px)",
            maxWidth: "100%",
            width: "100%",
          },
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: "12px 24px 20px",
          [theme.breakpoints.down("sm")]: { "& > *": { flex: 1 }, padding: "12px 16px 16px" },
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: { root: ({ theme }) => ({ [theme.breakpoints.down("sm")]: { paddingInline: 16 } }) },
    },
    MuiDialogTitle: {
      defaultProps: { variant: "h2" },
      styleOverrides: {
        root: ({ theme }) => ({ paddingTop: 20, [theme.breakpoints.down("sm")]: { paddingInline: 16 } }),
      },
    },
    MuiFab: { styleOverrides: { root: { textTransform: "none" } } },
    MuiFormHelperText: { styleOverrides: { root: { fontSize: "0.875rem" } } },
    MuiIconButton: { styleOverrides: { root: { minHeight: 48, minWidth: 48 } } },
    MuiListItemButton: { styleOverrides: { root: { minHeight: 56 } } },
    MuiMenuItem: { styleOverrides: { root: { minHeight: 48 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        // The default outline is too faint to find in sunlight.
        root: ({ theme }) => ({
          "&:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: "#6B8077" },
          ...theme.applyStyles("dark", {
            "&:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: "#82988E" },
          }),
        }),
      },
    },
    MuiPaper: { styleOverrides: { elevation1: { boxShadow: "none" }, root: { backgroundImage: "none" } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          "&.Mui-selected, &.Mui-selected:hover": {
            backgroundColor: "rgba(14, 92, 74, 0.14)",
            borderColor: theme.vars.palette.primary.main,
            color: theme.vars.palette.primary.main,
            fontWeight: 800,
          },
          fontWeight: 600,
          minHeight: 48,
          textTransform: "none",
          ...theme.applyStyles("dark", {
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: "rgba(138, 223, 166, 0.2)",
              borderColor: theme.vars.palette.primary.main,
              color: theme.vars.palette.primary.main,
            },
          }),
        }),
      },
    },
  },
});

export default theme;
