import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import React, { useEffect } from "react";
import AppShell from "./components/AppShell";
import { loadSavedTheme } from "./config/themes";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerProfile } from "./hooks/useQueries";
import AdminPage from "./pages/AdminPage";
import CustomerEntryPage from "./pages/CustomerEntryPage";
import LoginPage from "./pages/LoginPage";
import MyCustomerPage from "./pages/MyCustomerPage";

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { userMobile, isAdmin } = useAuth();
  const { isLoading: profileLoading, isFetched } = useCallerProfile();

  // Apply saved theme on mount
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const isAuthenticated = !!identity;

  // Admin logged in via mobile+password (no Internet Identity needed)
  const isAdminSession = isAdmin && !!userMobile;

  // Show loading state while initializing (skip for admin session)
  if (
    !isAdminSession &&
    (isInitializing || (isAuthenticated && profileLoading && !isFetched))
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10">
            <Skeleton className="w-8 h-8 rounded-xl" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-36 mx-auto" />
            <Skeleton className="h-3 w-24 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // Admin session: bypass Internet Identity check
  if (isAdminSession) {
    return (
      <AppShell isAdmin={true}>
        {(page) => {
          switch (page) {
            case "admin":
              return <AdminPage />;
            case "entry":
              return <CustomerEntryPage />;
            case "customers":
              return <MyCustomerPage />;
            default:
              return <AdminPage />;
          }
        }}
      </AppShell>
    );
  }

  // Not authenticated with ICP or no mobile set → show login
  if (!isAuthenticated || !userMobile) {
    return <LoginPage />;
  }

  return (
    <AppShell isAdmin={isAdmin}>
      {(page) => {
        switch (page) {
          case "entry":
            return <CustomerEntryPage />;
          case "customers":
            return <MyCustomerPage />;
          case "admin":
            return isAdmin ? <AdminPage /> : <CustomerEntryPage />;
          default:
            return <CustomerEntryPage />;
        }
      }}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster richColors position="top-right" />
    </AuthProvider>
  );
}
