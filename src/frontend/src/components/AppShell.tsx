import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronRight,
  LogOut,
  Menu,
  Shield,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

type Page = "entry" | "customers" | "admin";

interface AppShellProps {
  isAdmin: boolean;
  children: (page: Page, setPage: (p: Page) => void) => React.ReactNode;
}

const navItems: {
  id: Page;
  label: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}[] = [
  { id: "entry", label: "Customer Entry", icon: UserPlus },
  { id: "customers", label: "My Customers", icon: Users },
  { id: "admin", label: "Admin", icon: Shield, adminOnly: true },
];

export default function AppShell({ isAdmin, children }: AppShellProps) {
  const [activePage, setActivePage] = useState<Page>(
    isAdmin ? "admin" : "entry",
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { userMobile, logout } = useAuth();
  const { clear, identity } = useInternetIdentity();
  const qc = useQueryClient();

  const handleLogout = async () => {
    // Only call clear() if there is an active Internet Identity session
    if (identity) {
      await clear();
    }
    qc.clear();
    logout();
  };

  const handleNav = (page: Page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  const visibleNav = navItems.filter((item) => !item.adminOnly || isAdmin);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sidebar-primary flex items-center justify-center">
            <Users className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          <span className="font-heading text-lg text-sidebar-foreground">
            CRM Manager
          </span>
        </div>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
              data-ocid={`nav.${item.id}.link`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {isActive && <ChevronRight className="w-3 h-3 opacity-60" />}
            </button>
          );
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      {/* User + Logout */}
      <div className="px-4 py-4 space-y-3">
        <div className="px-2">
          <p className="text-xs text-sidebar-foreground/50 uppercase tracking-wide font-semibold mb-1">
            Logged in as
          </p>
          <p className="text-sm text-sidebar-foreground font-medium truncate">
            {userMobile}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={handleLogout}
          data-ocid="nav.logout.button"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 flex-col bg-sidebar border-r border-sidebar-border shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-60 bg-sidebar z-50 lg:hidden"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-card border-b border-border">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 w-9 p-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-ocid="nav.menu.toggle"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
          <span className="font-heading text-lg">
            {visibleNav.find((n) => n.id === activePage)?.label ??
              "Customer Manager"}
          </span>
        </header>

        {/* Desktop page header */}
        <header className="hidden lg:flex items-center justify-between px-8 py-5 border-b border-border bg-card">
          <div>
            <h1 className="text-xl font-heading font-semibold text-foreground">
              {visibleNav.find((n) => n.id === activePage)?.label ??
                "Customer Manager"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activePage === "entry" && "Add or edit customer records"}
              {activePage === "customers" && "View and manage your customers"}
              {activePage === "admin" && "System settings and statistics"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-2">
              <p className="text-xs text-muted-foreground">Logged in as</p>
              <p className="text-sm font-medium">{userMobile}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
              data-ocid="nav.logout.button"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children(activePage, setActivePage)}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="px-6 py-3 border-t border-border text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}. Built with &#x2764;&#xFE0F; using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
