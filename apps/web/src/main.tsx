import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import NotFoundPage from './features/general/NotFoundPage.tsx'
import HomePage from './features/general/HomePage.tsx'
import PrivacyPage from './features/general/PrivacyPage.tsx'
import TermsPage from './features/general/TermsPage.tsx'
import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import GuestEventPage from './features/guest-event/pages/GuestEventPage.tsx'
import { AuthProvider } from 'react-oidc-context'
import { oidcConfig } from './features/auth/authConfig.ts'
import AuthCallbackPage from './features/auth/pages/AuthCallbackPage.tsx'
import MyEventsPage from './features/my-events/pages/MyEventsPage.tsx'
import MyEventPage from './features/my-events/pages/MyEventPage.tsx'
import ReviewPage from './features/my-events/pages/ReviewPage.tsx'
import GalleryPage from './features/my-events/pages/GalleryPage.tsx'
import EventModeratorsPage from './features/my-events/pages/EventModeratorsPage.tsx'
import EventSharePage from './features/my-events/pages/EventSharePage.tsx'
import EventSettingsPage from './features/my-events/pages/EventSettingsPage.tsx'
import RequireAuth from './features/auth/components/RequireAuth.tsx'
import RequireAdmin from './features/auth/components/RequireAdmin.tsx'
import AppLayout from './app/AppLayout.tsx'
import CreateEventPage from './features/admin/pages/CreateEventPage.tsx'
import DeletedEventsPage from './features/admin/pages/DeletedEventsPage.tsx'
import AdminEventsPage from './features/admin/pages/AdminEventsPage.tsx'
import ManageEventPage from './features/admin/pages/ManageEventPage.tsx'
import AdminUsersPage from './features/admin/pages/AdminUsersPage.tsx'

const queryClient = new QueryClient()

const router = createBrowserRouter([
  // Design reference (#375): the prototype the user picked, dev only; never in a production build.
  ...(import.meta.env.DEV
    ? [{ path: "/design", lazy: () => import("./features/design-reference/DesignReferencePage.tsx").then((m) => ({ Component: m.default })) }]
    : []),
  // The gallery (#226): full screen, to show at the event, so outside the app layout.
  {
    element: <RequireAuth />,
    children: [{ path: "/my-events/:id/gallery", element: <GalleryPage /> }],
  },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/terms", element: <TermsPage /> },
      { path: "/events/:publicCode", element: <GuestEventPage /> },
      { path: "/auth/callback", element: <AuthCallbackPage /> },

      {
        element: <RequireAuth />,
        children: [
          { path: "/my-events", element: <MyEventsPage /> },
          { path: "/my-events/:id", element: <MyEventPage /> },
          { path: "/my-events/:id/review", element: <ReviewPage /> },
          { path: "/my-events/:id/moderators", element: <EventModeratorsPage /> },
          { path: "/my-events/:id/share", element: <EventSharePage /> },
          { path: "/my-events/:id/settings", element: <EventSettingsPage /> },

          {
            element: <RequireAdmin />,
            children: [
              { path: "/admin/events", element: <AdminEventsPage /> },
              { path: "/admin/events/new", element: <CreateEventPage /> },
              { path: "/admin/events/deleted", element: <DeletedEventsPage /> },
              { path: "/admin/events/:eventId", element: <ManageEventPage /> },
              { path: "/admin/users", element: <AdminUsersPage /> },
              // Any other /admin path: refused for non-admins, 404 for admins.
              { path: "/admin/*", element: <NotFoundPage /> },
            ],
          },
        ],
      },

      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider {...oidcConfig}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </AuthProvider>
  </StrictMode>,
)
