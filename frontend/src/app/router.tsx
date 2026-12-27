import { createBrowserRouter } from "react-router";
import { RequireAuth } from "./layouts/RequireAuth";
import { NotFound } from "./layouts/NotFound";
import { RouteError } from "./layouts/RouteError";
import { RouteLoading } from "./layouts/RouteLoading";
export const router = createBrowserRouter([
  {
    path: "/login",
    HydrateFallback: RouteLoading,
    lazy: async () => ({
      Component: (await import("@/features/auth/LoginPage")).LoginPage,
    }),
  },
  {
    path: "/forgot-password",
    HydrateFallback: RouteLoading,
    lazy: async () => ({
      Component: (await import("@/features/auth/ForgotPasswordPage"))
        .ForgotPasswordPage,
    }),
  },
  {
    path: "/reset-password",
    HydrateFallback: RouteLoading,
    lazy: async () => ({
      Component: (await import("@/features/auth/ResetPasswordPage"))
        .ResetPasswordPage,
    }),
  },
  {
    path: "/auth/callback",
    HydrateFallback: RouteLoading,
    lazy: async () => ({
      Component: (await import("@/features/auth/AuthCallbackPage"))
        .AuthCallbackPage,
    }),
  },
  {
    Component: RequireAuth,
    HydrateFallback: RouteLoading,
    ErrorBoundary: RouteError,
    children: [
      {
        lazy: async () => ({
          Component: (await import("./layouts/WorkspaceLayout"))
            .WorkspaceLayout,
        }),
        children: [
          {
            index: true,
            handle: "Overview",
            lazy: async () => ({
              Component: (await import("@/features/dashboard/DashboardPage"))
                .DashboardPage,
            }),
          },
          {
            path: "leads/:recordId?",
            handle: "Leads",
            lazy: async () => ({
              Component: (await import("@/features/leads/LeadsPage")).LeadsPage,
            }),
          },
          {
            path: "companies/:recordId?",
            handle: "Companies",
            lazy: async () => ({
              Component: (await import("@/features/companies/CompaniesPage"))
                .CompaniesPage,
            }),
          },
          {
            path: "contacts/:recordId?",
            handle: "Contacts",
            lazy: async () => ({
              Component: (await import("@/features/contacts/ContactsPage"))
                .ContactsPage,
            }),
          },
          {
            path: "messages/:recordId?",
            handle: "Correspondence",
            lazy: async () => ({
              Component: (await import("@/features/messages/MessagesPage"))
                .MessagesPage,
            }),
          },
          {
            path: "follow-ups/:recordId?",
            handle: "Follow-ups",
            lazy: async () => ({
              Component: (await import("@/features/follow-ups/FollowUpsPage"))
                .FollowUpsPage,
            }),
          },
          {
            path: "lead-notes/:recordId?",
            handle: "Lead notes",
            lazy: async () => ({
              Component: (await import("@/features/lead-notes/LeadNotesPage"))
                .LeadNotesPage,
            }),
          },
          {
            path: "activities/:recordId?",
            handle: "Activity",
            lazy: async () => ({
              Component: (await import("@/features/activities/ActivitiesPage"))
                .ActivitiesPage,
            }),
          },
          {
            path: "automation-runs/:recordId?",
            handle: "Automation runs",
            lazy: async () => ({
              Component: (
                await import("@/features/automation-runs/AutomationRunsPage")
              ).AutomationRunsPage,
            }),
          },
          {
            path: "suppression-list/:recordId?",
            handle: "Suppression",
            lazy: async () => ({
              Component: (
                await import("@/features/suppression-list/SuppressionsPage")
              ).SuppressionsPage,
            }),
          },
          {
            path: "settings/:recordId?",
            handle: "Settings",
            lazy: async () => ({
              Component: (await import("@/features/settings/SettingsPage"))
                .SettingsPage,
            }),
          },
          {
            path: "profile",
            handle: "Profile",
            lazy: async () => ({
              Component: (await import("@/features/profile/ProfilePage"))
                .ProfilePage,
            }),
          },
          { path: "*", Component: NotFound },
        ],
      },
    ],
  },
]);
