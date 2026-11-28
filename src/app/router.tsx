import { createBrowserRouter, Navigate } from "react-router";

import { privateRouteChildren } from "@/app/private-routes";
import { ProtectedRoute } from "@/components/routing/ProtectedRoute";
import { RouteErrorPage } from "@/components/routing/RouteErrorPage";
import { RootRedirect } from "@/components/routing/RootRedirect";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PublicAuthLayout } from "@/layouts/PublicAuthLayout";
import { AcceptInvitePage } from "@/pages/login/AcceptInvitePage";
import { LoginPage } from "@/pages/login/LoginPage";

export const router = createBrowserRouter(
  [
    { path: "/", element: <RootRedirect />, errorElement: <RouteErrorPage /> },
    {
      element: <PublicAuthLayout />,
      errorElement: <RouteErrorPage />,
      children: [
        { path: "/login", element: <LoginPage /> },
        { path: "/accept-invite", element: <AcceptInvitePage /> },
      ],
    },
    {
      element: <ProtectedRoute />,
      errorElement: <RouteErrorPage />,
      children: [
        {
          element: <AdminLayout />,
          errorElement: <RouteErrorPage />,
          children: privateRouteChildren,
        },
      ],
    },
    { path: "*", element: <Navigate to="/" replace />, errorElement: <RouteErrorPage /> },
  ],
  {
    future: {
      v7_startTransition: true,
    },
  },
);