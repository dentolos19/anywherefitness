# Design System

## Framework

- The UI uses MUI (`@mui/material`) with `@mui/icons-material` for icons.
- [`src/components/app-provider.tsx`](src/components/app-provider.tsx) wraps the app in the MUI style provider with CSS layers enabled, the theme provider, and `CssBaseline`.
- Maps use MapLibre GL in [`src/components/map-view.tsx`](src/components/map-view.tsx) with the OpenFreeMap `liberty` style.

## Styling

- Style components with the MUI `sx` prop and component props.
- [`src/styles.css`](src/styles.css) imports Tailwind CSS theme, preflight, and utility layers below the `mui` layer, but components do not use Tailwind classes.
- The global stylesheet sizes `body` to the dynamic viewport and hides page overflow, so scrolling happens inside the app shell.

## Tokens

- [`src/theme.ts`](src/theme.ts) defines a dark MUI palette with default MUI colors and radius.
- Typography uses Roboto, self-hosted from `@fontsource-variable/roboto`.

## Layout

- [`src/components/app-shell.tsx`](src/components/app-shell.tsx) renders a top app bar with notifications, profile, and about actions.
- On small screens, a bottom navigation bar shows Home, Track, and Ads, and the app bar shows a back button.
- On larger screens, the app bar shows the title image and a menu button that opens a drawer with the same navigation. Both mark the current section.
- Pages render inside a `Container` with `Paper` sections, and floating actions use a fixed `Fab` or `SpeedDial` offset above the bottom navigation.
- The shell shows the authentication view until a session is restored.
- Every page has one `h1`. Use [`PageTitle`](src/components/page-title.tsx) where the design shows no heading.
- Every page ends with a slim notice that the app is a concept, not for use in real situations. [`src/components/concept-notice.tsx`](src/components/concept-notice.tsx) stays fixed at the bottom of the screen, so anything pinned there or sized to the screen subtracts `--concept-notice-height`.

## Components

- Put modal forms in `src/dialogs/` on top of [`FormDialog`](src/dialogs/form-dialog.tsx), which stays open with its values until the submission succeeds and shows the failure inline.
- Confirm anything that deletes data with [`ConfirmDialog`](src/dialogs/confirm-dialog.tsx). Never use `alert` or `confirm`.
- Report other results with `notify` from [`useApp`](src/components/app-context.tsx).
- Load data with `useResource`, and show its loading, empty, and error states with [`src/components/data-states.tsx`](src/components/data-states.tsx).
- Put views and shared components in `src/components/`.
- Static images live in `public/assets/`.
