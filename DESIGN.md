# Design System

Anywhere Fitness is used on a phone, outdoors, often mid-workout. Contrast, large controls, and reach of the thumb come before density and decoration.

## Framework

- The UI uses MUI (`@mui/material`) with `@mui/icons-material` for icons.
- [`src/components/app-provider.tsx`](src/components/app-provider.tsx) wraps the app in the MUI style provider with CSS layers enabled, the theme provider, and `CssBaseline`.
- Maps use MapLibre GL in [`src/routes/track/-components/map-view.tsx`](src/routes/track/-components/map-view.tsx) with the OpenFreeMap `liberty` style. The attribution stays open and readable at every size.

## Styling

- Style components with the MUI `sx` prop and component props.
- Set what applies to every instance of a component in [`src/lib/theme.ts`](src/lib/theme.ts), not where it is used.
- [`src/styles.css`](src/styles.css) imports Tailwind CSS theme, preflight, and utility layers below the `mui` layer, but no component other than the concept notice uses Tailwind classes. It also holds the focus ring, the map controls, and the reduced motion rule.

## Tokens

- **Color**: [`src/lib/theme.ts`](src/lib/theme.ts) defines a light and a dark palette in greens from the logo. The app follows the device until the user picks one in Settings. Use palette names, such as `text.secondary`, so both work.
- **Brand Green**: `BRAND_COLOR` fills the header and the sign-in panel in both palettes.
- **Pin Red**: `PIN_COLOR` belongs to the map pin from the logo, which marks the current section in the navigation. Use it for nothing else.
- **Typography**: Roboto, self-hosted from `@fontsource-variable/roboto` with its width axis. `h1` and `h2` are condensed and heavy; everything else keeps the normal width. Text is at least 14 px, except the concept notice, the map attribution, and the labels MUI shrinks above filled fields.
- **Shape**: Corners are 12 px. Surfaces are flat, and only what floats has a shadow.
- **Size**: Buttons, icon buttons, menu items, and map controls are at least 48 px tall, and list rows 56 px.

## Layout

- [`src/components/app-shell.tsx`](src/components/app-shell.tsx) renders a sticky header with the brand, notifications, and about, and the navigation: Home, Track, Ads, and Profile. The navigation sits at the bottom on phones and in the header from the `sm` breakpoint.
- The document scrolls, not a container inside it.
- Every page except the map uses [`Page`](src/components/ui/page.tsx), which renders its only `h1`, the back button of a page below a section, and its main action. The action floats within reach on phones and sits beside the title elsewhere.
- Group content in `Section`, which spans the screen on phones and is a rounded card elsewhere.
- Name each page in the browser tab with [`createHead`](src/lib/utils.ts).
- The shell shows the authentication view until a session is restored, except on About.
- Every page ends with a slim notice that the app is a concept, not for use in real situations. [`src/components/concept-notice.tsx`](src/components/concept-notice.tsx) stays fixed at the bottom of the screen and above dialogs. Anything pinned to the bottom uses `--bottom-inset`, or `--concept-notice-height` where there is no navigation.

## Components

- Build modal forms on [`FormDialog`](src/components/ui/form-dialog.tsx), which stays open with its values until the submission succeeds and shows the failure inline. Dialogs open from the bottom on phones.
- Give `EmptyState` the page's main action. It takes the place of the action in `Page` while there is nothing to list.
- Delete a record from the dialog that edits it, through `remove`. The end of a row is for what is done during a workout, such as completing a goal or watching a video.
- Confirm anything that deletes data with [`DeleteDialog`](src/components/ui/delete-dialog.tsx). Never use `alert` or `confirm`.
- Report other results with `notify` from [`useApp`](src/hooks/use-app.ts).
- Load data with `useResource`, or `useFeed` for a list with older pages, and show its loading, empty, and error states with [`src/components/ui/data-states.tsx`](src/components/ui/data-states.tsx).
- Put shared components in `src/components/`, with the building blocks in `ui/`. A component that one route uses stays in `-components/` beside it.
- Static images live in `public/assets/`.

## Copy

- Buttons and headings use Title Case. Sentences are short and end with a period.
- A button names what it does, and the message after it uses the same word.
- Say who can see something where the user enters it.
- Label sample content as a sample.
