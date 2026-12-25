import { createTheme } from "@mui/material/styles";

/** The deep blue of the sign-in panel and the avatars, the same in both color schemes. */
export const BRAND_COLOR = "#0B4660";
/** The map pin from the logo. It only marks where the visitor is. */
export const PIN_COLOR = "#ED1C24";

/** The page behind everything, which the browser also takes for its own bars. */
export const BACKGROUND_COLORS = { dark: "#121416", light: "#F1F3F5" };

/** Holds the color scheme on the root element: `light` or `dark`. */
export const COLOR_SCHEME_ATTRIBUTE = "data-color-scheme";

/** Where the browser keeps the visitor's choice. The script that runs before React needs the same names. */
export const THEME_STORAGE = {
  colorSchemeStorageKey: "anywherefitness.colorScheme",
  modeStorageKey: "anywherefitness.theme",
};

const fontFamily = '"Roboto Variable", Arial, sans-serif';
const heading = { fontStretch: "75%", fontWeight: 800, letterSpacing: "-0.005em", lineHeight: 1.1 };

const theme = createTheme({
  colorSchemes: {
    dark: {
      palette: {
        background: { default: BACKGROUND_COLORS.dark, paper: "#1C1F22" },
        divider: "#30353A",
        error: { contrastText: "#410002", main: "#FFB4A9" },
        info: { contrastText: "#06202D", main: "#A5D3DC" },
        primary: { contrastText: "#06202D", main: "#86CDF0" },
        success: { contrastText: "#06281B", main: "#8ADFA6" },
        text: { primary: "#F3F5F6", secondary: "#B4BCC3" },
        warning: { contrastText: "#2B1700", main: "#FFC46B" },
      },
    },
    light: {
      palette: {
        background: { default: BACKGROUND_COLORS.light, paper: "#FFFFFF" },
        divider: "#D5DADF",
        error: { contrastText: "#FFFFFF", main: "#B3261E" },
        info: { contrastText: "#FFFFFF", main: "#245D69" },
        primary: { contrastText: "#FFFFFF", main: "#0A5F85" },
        success: { contrastText: "#FFFFFF", main: "#0E5C4A" },
        text: { primary: "#14181C", secondary: "#4A545C" },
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
        root: ({ theme }) => ({
          "&:active": { transform: "scale(0.98)" },
          minHeight: 48,
          paddingInline: 20,
          transition: theme.transitions.create(["background-color", "border-color", "color", "transform"], {
            duration: 150,
          }),
        }),
        sizeLarge: { fontSize: "1.0625rem" },
        text: { paddingInline: 12 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        // The concept notice stays visible under every dialog. On phones, dialogs open at the bottom, within reach.
        container: ({ theme }) => ({
          paddingBottom: "var(--concept-notice-height)",
          [theme.breakpoints.down("sm")]: { alignItems: "flex-end" },
        }),
        paper: ({ theme }) => ({
          "@keyframes rise": { from: { opacity: 0, transform: "translateY(12px)" } },
          animation: "rise 220ms var(--ease)",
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
          "&:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: "#717C85" },
          ...theme.applyStyles("dark", {
            "&:not(.Mui-focused, .Mui-error) .MuiOutlinedInput-notchedOutline": { borderColor: "#87929B" },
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
            backgroundColor: "rgba(10, 95, 133, 0.12)",
            borderColor: theme.vars.palette.primary.main,
            color: theme.vars.palette.primary.main,
            fontWeight: 800,
          },
          fontWeight: 600,
          minHeight: 48,
          textTransform: "none",
          ...theme.applyStyles("dark", {
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: "rgba(134, 205, 240, 0.18)",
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
