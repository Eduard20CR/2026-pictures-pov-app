# Shared UI (#375)

Visual reference: style A "Crema cálida" from the #375 prototype. Screens use these components and the tokens in `src/index.css`; they do not style buttons, fields, cards or dialogs themselves.

## Rules

| Rule | How |
|---|---|
| Mobile first, from 360 px | Design for the phone; wider screens add columns (`md:grid-cols-2 lg:grid-cols-3`). |
| Guest page | `PageLayout tone="guest"`: white, narrow centered column, wrapped in `AccentScope color={event.color}`. |
| Organizer and admin | `PageLayout tone="app"` (default): cream background, wide column, the app's own accent (rose). |
| One accent | Use `bg-accent`, `text-accent`, `bg-accent-soft`; never a hard-coded color. |
| Data | Cards or `List`/`ListItem`, never wide tables. |
| Main action | `bottomAction` of `PageLayout`: fixed at the bottom. |
| Navigation | `src/app/AppLayout.tsx` holds the navigation, sign out and footer for every screen; screens never add their own. |
| Radius | Cards and dialogs `rounded-3xl`, fields `rounded-2xl`, buttons pill. |

## Components

| Component | Use |
|---|---|
| `PageLayout` | Header (back, title, actions), content and fixed bottom action. |
| `AccentScope` | Replaces the accent inside it (event color). |
| `Button`, `buttonClasses` | Pill buttons: `primary`, `secondary`, `danger`. `buttonClasses` styles a `Link` as a button. |
| `Field`, `Checkbox` | Labelled input with hint and error. |
| `Card`, `Stat`, `List`, `ListItem` | Surfaces, figures and rows. |
| `Badge` | Status: `success`, `warning`, `danger`, `neutral`. |
| `IconButton` | Round button with only an icon (close, actions over a photo); `aria-label` required. |
| `NavItem` | Link of the app navigation (`AppLayout`), marked on the current screen. |
| `Tabs` | Segmented pill tabs between views. |
| `ErrorText` | A failed action or load (`role="alert"`). |
| `Dialog` | Centered modal; mark the page behind `inert`. |
| `EmptyState` | Empty lists. |
| `Icon`, `IconBadge` | Line icons; add a path to `Icon.tsx` when one is missing. |
