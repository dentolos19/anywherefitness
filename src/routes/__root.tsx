import latinFont from "@fontsource-variable/roboto/files/roboto-latin-wdth-normal.woff2?url";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import AppProvider from "#/components/app-provider";
import ConceptNotice from "#/components/concept-notice";
import { BRAND_COLOR, COLOR_SCHEME_ATTRIBUTE } from "#/lib/theme";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, interactive-widget=resizes-content" },
      { name: "theme-color", content: BRAND_COLOR },
      { title: "Anywhere Fitness" },
      {
        name: "description",
        content:
          "Share your fitness journey, plan gym workouts, and set personal goals with the Anywhere Fitness community.",
      },
    ],
    links: [
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "manifest", href: "/site.webmanifest" },
      { rel: "preload", as: "font", type: "font/woff2", href: latinFont, crossOrigin: "anonymous" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: ({ children }) => (
    // The script below sets the color scheme on this element before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <InitColorSchemeScript attribute={COLOR_SCHEME_ATTRIBUTE} />
        <AppProvider>{children}</AppProvider>
        <ConceptNotice />
        <Scripts />
      </body>
    </html>
  ),
});
