import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Layout from "./components/Layout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import Payouts from "./pages/Payouts";
import Referrals from "./pages/Referrals";
import Tasks from "./pages/Tasks";

export type PageId = "dashboard" | "tasks" | "referrals" | "payouts";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const [activePage, setActivePage] = useState<PageId>("dashboard");

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
          <p className="text-muted-foreground text-sm">Loading EarnHub...</p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LoginPage />
        <Toaster />
      </>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "tasks":
        return <Tasks />;
      case "referrals":
        return <Referrals />;
      case "payouts":
        return <Payouts />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activePage={activePage} onNavigate={setActivePage}>
      {renderPage()}
      <Toaster />
    </Layout>
  );
}
