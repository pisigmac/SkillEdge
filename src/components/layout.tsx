import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Radar, LayoutDashboard, Kanban, DollarSign, UserCircle, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/board", label: "Execution", icon: Kanban },
  { path: "/income", label: "Income", icon: DollarSign },
  { path: "/profile", label: "Profile", icon: UserCircle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-transparent font-sans antialiased flex flex-col">
      <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl supports-[backdrop-filter]:bg-background/40">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="flex h-20 items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-all">
                <Radar className="h-5 w-5" />
              </div>
              <span className="text-base font-bold tracking-widest text-foreground uppercase">SkillEdge</span>
            </Link>
            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated && NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link key={item.path} to={item.path} className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${isActive ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <>
                  <span className="hidden sm:inline text-sm font-medium text-muted-foreground px-4 py-2 rounded-full border border-border/50 bg-muted/30">{user?.name ?? user?.email ?? "User"}</span>
                  <Button variant="ghost" size="icon" onClick={logout} className="rounded-full h-10 w-10 text-muted-foreground hover:text-foreground hover:bg-muted">
                    <LogOut className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Link to="/login">
                  <Button className="h-10 px-6 rounded-full font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">Access Data</Button>
                </Link>
              )}
              <Button variant="ghost" size="icon" className="md:hidden rounded-full" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
        {mobileOpen && isAuthenticated && (
          <div className="md:hidden border-t border-border/40 bg-background/95 backdrop-blur-xl px-4 py-4 space-y-2 absolute w-full shadow-2xl">
            {NAV_ITEMS.map((item) => (
              <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-4 py-3 text-base font-semibold rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted">
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </nav>
      <main className="flex-1 container mx-auto max-w-6xl px-6 py-12 md:py-16 w-full">
        {children}
      </main>
    </div>
  );
}
