# Shared UI (#375)

Visual reference: style A "Crema cálida" from the #375 prototype, kept in `src/features/design-reference/` and shown on `/design` with `npm run dev`. It holds a copy of every screen, built only from these components with fake data. When a screen and the reference disagree, the reference wins; a change that alters a screen's layout updates its copy there too. Screens use these components and the tokens in `src/index.css`; they do not style buttons, fields, cards or dialogs themselves.

## Rules

| Rule | How |
|---|---|
| Mobile first, from 360 px | Design for the phone; wider screens add columns (`md:grid-cols-2 lg:grid-cols-3`). |
| Guest page | `PageLayout tone="guest"`: white, narrow centered column, wrapped in `AccentScope color={event.color}`. |
| Organizer and admin | `PageLayout tone="app"` (default): cream background, wide column, the app's own accent (rose). |
| One accent | Use `bg-accent`, `text-accent`, `bg-accent-soft`; never a hard-coded color. |
| Data | Cards or `List`/`ListItem`, never wide tables. |
| Main action | `bottomAction` of `PageLayout`: sticks to the bottom while scrolling and rests above the footer. A page that shows it elsewhere on wide screens adds `bottomActionMobileOnly`. |
| Navigation | `src/app/AppLayout.tsx` holds the navigation, sign out and footer for every screen; screens never add their own. |
| Radius | Cards and dialogs `rounded-3xl`, fields `rounded-2xl`, buttons pill. |

## Components

| Component | Use |
|---|---|
| `PageLayout` | Header (back, title, actions), content and fixed bottom action. |
| `AccentScope` | Replaces the accent inside it (event color). |
| `Button`, `buttonClasses` | Pill buttons: `primary`, `secondary`, `danger`, `light` (on an accent surface). `buttonClasses` styles a `Link` or a file-input `label` as a button. `big` (prop or flag) is for the bottom action. |
| `Field`, `Checkbox` | Labelled input with hint and error. |
| `ColorPicker` | Named color swatches as a radio group, plus a free color input (event color). |
| `Card`, `Stat`, `List`, `ListItem` | Surfaces, figures and rows. `List outlined`: bordered tiles on the guest page. |
| `HeroCard`, `HeroStat` | Accent-filled card that opens the guest page, with a big figure. |
| `Badge` | Status: `success`, `warning`, `danger`, `neutral`. |
| `IconButton` | Round button with only an icon (close, actions over a photo); `aria-label` required. |
| `NavItem` | Link of the app navigation (`AppLayout`), marked on the current screen. |
| `Tabs` | Segmented pill tabs between views. |
| `ErrorText` | A failed action or load (`role="alert"`). |
| `Dialog` | Centered modal; mark the page behind `inert`. |
| `FullScreenDialog` | Whole screen over a dark backdrop, to look at one thing (the event QR); closes by button, Escape or a tap outside. |
| `EmptyState` | Empty lists. |
| `gallery/GalleryScreen` | The gallery's full-screen stage: photos in one of `GALLERY_STYLES` (Mosaico, Carrusel, Polaroids, Presentación, Flotante), the style picker, full screen and exit. A new style is a component taking `GalleryStyleProps`, added to `gallery/styles.ts`. |
| `StatusScreen` | Whole screen while signing in or out (spinner), or an error that stops the page. |
| `Icon`, `IconBadge` | Line icons; add a path to `Icon.tsx` when one is missing. |
