import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  components: {
    MuiButton: {
      styleOverrides: {
        root: { "@media (pointer: coarse)": { minHeight: 40 } },
      },
    },
  },
  palette: {
    mode: "dark",
  },
  typography: {
    fontFamily: '"Roboto Variable", Arial, sans-serif',
  },
});

export default theme;
