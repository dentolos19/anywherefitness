# Design System

Anywhere Fitness is used on a phone, outdoors, often mid-workout. Contrast, large controls, and reach of the thumb come before density and decoration.

## Styling

- Style components with the MUI `sx` prop and component props, not Tailwind CSS classes. Only the concept notice uses those.
- Set what applies to every instance of a component in [`src/lib/theme.ts`](src/lib/theme.ts), not where it is used.
- The map's attribution stays open and readable at every size.

## Tokens

- **Color**: The theme has a light and a dark palette of neutral grays with the blue from the logo as the accent. Surfaces stay gray. Use palette names, such as `text.secondary`, so both work.
- **Brand Blue**: `BRAND_COLOR` fills the sign-in panel and avatars in both palettes. The lines on the panel are the lanes of a running track.
- **Pin Red**: `PIN_COLOR` belongs to the map pin from the logo, which marks the current section in the navigation and slides between sections. Use it for nothing else.
- **Typography**: `h1` and `h2` are condensed and heavy; everything else keeps the normal width. Text is at least 14 px, except the concept notice, the map attribution, and the labels MUI shrinks above filled fields.
- **Shape**: Surfaces are flat, and only what floats has a shadow.
- **Size**: Buttons, icon buttons, menu items, and map controls are at least 48 px tall, and list rows 56 px.

## Layout

- The navigation sits at the bottom on phones, in a narrow sidebar from the `sm` breakpoint, and in a wide one from `md`. The document scrolls, not a container inside it.
- Every page except the map uses [`Page`](src/components/ui/page.tsx), which renders its only `h1`, the back button of a page below a section, and its main action. The action floats within reach on phones and sits beside the title elsewhere.
- Group content in `Section`, which spans the screen on phones and is a rounded card elsewhere.
- Name each page in the browser tab with [`pageHead` or `publicHead`](src/lib/seo.ts).
- Every page ends with a slim notice that the app is a concept, not for use in real situations. It stays fixed at the bottom of the screen and above dialogs. Anything pinned to the bottom uses `--bottom-inset`, or `--concept-notice-height` where there is no navigation.
- `aside` in `Page` fills the space beside a column on wide screens with something the visitor can also reach elsewhere.
- Pages fade into each other with a view transition, set in [`styles.css`](src/styles.css).

## Components

- Build modal forms on [`FormDialog`](src/components/ui/form-dialog.tsx), which stays open with its values until the submission succeeds and shows the failure inline.
- Give `EmptyState` the page's main action. It takes the place of the action in `Page` while there is nothing to list.
- Delete a record from the dialog that edits it, through `remove`. The end of a row is for what is done during a workout, such as completing a goal or watching a video.
- Confirm anything that deletes data with [`DeleteDialog`](src/components/ui/delete-dialog.tsx). Never use `alert` or `confirm`.
- Report other results with `notify` from [`useApp`](src/hooks/use-app.ts).
- Load data with `useResource`, or `useFeed` for a list with older pages, and show its loading, empty, and error states with [`data-states.tsx`](src/components/ui/data-states.tsx).

## Wording

- Use Title Case for headings, buttons, and labels, and short full sentences with periods for messages.
- A button names what it does, and the message after it uses the same word.
- Say who can see something where the user enters it.
- Label sample content as a sample.
