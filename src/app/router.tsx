/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { PageLoader } from "@/components/ui/Feedback";
import { ProtectedRoute } from "@/routes/ProtectedRoute";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage").then((module) => ({ default: module.RegisterPage })));
const VerifyEmailPage = lazy(() => import("@/features/auth/pages/VerifyEmailPage").then((module) => ({ default: module.VerifyEmailPage })));
const DashboardPage = lazy(() => import("@/features/dashboard/pages/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const GroupsPage = lazy(() => import("@/features/groups/pages/GroupsPage").then((module) => ({ default: module.GroupsPage })));
const GroupDetailsPage = lazy(() => import("@/features/groups/pages/GroupDetailsPage").then((module) => ({ default: module.GroupDetailsPage })));
const ProfilePage = lazy(() => import("@/features/profile/pages/ProfilePage").then((module) => ({ default: module.ProfilePage })));
const PersonalExpensesPage = lazy(() => import("@/features/personal/pages/PersonalExpensesPage").then((module) => ({ default: module.PersonalExpensesPage })));

const load = (page: ReactNode) => <Suspense fallback={<PageLoader />}>{page}</Suspense>;

export const router = createBrowserRouter([
  { element: <AuthLayout />, children: [{ path: "/login", element: load(<LoginPage />) }, { path: "/register", element: load(<RegisterPage />) }, { path: "/verify-email", element: load(<VerifyEmailPage />) }] },
  { element: <ProtectedRoute />, children: [{ element: <AppLayout />, children: [{ path: "/dashboard", element: load(<DashboardPage />) }, { path: "/expenses", element: load(<PersonalExpensesPage />) }, { path: "/groups", element: load(<GroupsPage />) }, { path: "/groups/:groupId", element: load(<GroupDetailsPage />) }, { path: "/profile", element: load(<ProfilePage />) }] }] },
  { path: "/", element: <Navigate to="/dashboard" replace /> },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);
