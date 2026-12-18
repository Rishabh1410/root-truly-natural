import { useEffect, useState, lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/authService";
import { Button } from "@/components/site/Button";
import { AuthForms } from "@/components/auth/AuthForms";
import { ProfileDetailsCard } from "@/components/account/ProfileDetailsCard";

const AdminDashboard = lazy(() =>
  import("@/components/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard })),
);

export const Route = createFileRoute("/account/")({
  head: () => ({
    meta: [
      { title: "Account — Root" },
      { name: "description", content: "Your Root account profile and security settings." },
    ],
  }),
  component: Overview,
});

const ADMIN_VIEW_STORAGE_KEY = "root-admin-view";

function Overview() {
  const { user, loading } = useAuth();
  const [adminView, setAdminViewState] = useState<"profile" | "admin">("profile");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ADMIN_VIEW_STORAGE_KEY);
      if (saved === "admin" || saved === "profile") {
        setAdminViewState(saved);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const setAdminView = (next: "profile" | "admin") => {
    setAdminViewState(next);
    try {
      sessionStorage.setItem(ADMIN_VIEW_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="bg-charcoal p-5 sm:p-10 lg:p-14 flex items-center justify-center min-h-[280px] sm:min-h-[350px]">
        <div className="text-center">
          <p className="eyebrow animate-pulse">Obtaining secure session...</p>
        </div>
      </div>
    );
  }

  // Render Authenticated Overview
  if (user) {
    if (adminView === "admin" && user.role === "admin") {
      return (
        <div className="bg-charcoal p-4 sm:p-8 lg:p-14 animate-fade-in">
          <Suspense
            fallback={
              <div className="text-center py-24 eyebrow animate-pulse">
                Initializing Administrative Workspace...
              </div>
            }
          >
            <AdminDashboard onBack={() => setAdminView("profile")} />
          </Suspense>
        </div>
      );
    }

    const formattedDate = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "Recently joined";

    return (
      <div className="bg-charcoal p-5 sm:p-10 lg:p-14 space-y-8 sm:space-y-10 animate-fade-in">
        <div>
          <p className="eyebrow mb-4 sm:mb-6">Profile overview</p>
          <h2 className="font-display text-3xl sm:text-4xl text-bone mb-2 break-words">
            Hello, {user.fullName || user.email.split("@")[0]}.
          </h2>
          <p className="text-bone/55 text-xs tracking-wider">
            You are securely logged into your Root profile.
          </p>
        </div>

        {/* Profile Attributes Details */}
        <div className="border-t border-hairline pt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <span className="eyebrow text-bone/45 block mb-1">Email address</span>
            <span className="text-bone font-medium">{user.email}</span>
          </div>
          <div>
            <span className="eyebrow text-bone/45 block mb-1">Full name</span>
            <span className="text-bone font-medium">{user.fullName || "Not provided"}</span>
          </div>
          <div>
            <span className="eyebrow text-bone/45 block mb-1">Account role</span>
            <span className="inline-flex items-center gap-2 mt-1">
              <span
                className={`text-[9px] tracking-[0.2em] uppercase font-bold px-3 py-1 border ${
                  user.role === "admin"
                    ? "bg-emerald/10 border-emerald text-emerald"
                    : "bg-bone/5 border-bone/20 text-bone/80"
                }`}
              >
                {user.role || "customer"}
              </span>
            </span>
          </div>
          <div>
            <span className="eyebrow text-bone/45 block mb-1">Member since</span>
            <span className="text-bone font-medium">{formattedDate}</span>
          </div>
        </div>

        {/* Profile & Saved Addresses Editor (Synced to Supabase) */}
        <ProfileDetailsCard user={user} />

        {/* Admin Dashboard Actions (Role Based Access Control) */}
        {user.role === "admin" && (
          <div className="border border-emerald/30 bg-emerald/[0.03] p-6 lg:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald animate-ping"></span>
              <p className="eyebrow text-emerald">Admin control panel active</p>
            </div>
            <h3 className="font-display text-2xl text-bone">Administrative Workspace</h3>
            <p className="text-bone/65 text-xs leading-relaxed max-w-xl">
              Access the high-performance unified dashboard to manage the catalog inventory, review
              revenue trends, oversee orders pipeline, manage coupon codes, and customize homepage
              content.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setAdminView("admin")}
                className="px-6 py-3 bg-emerald hover:bg-forest text-[10px] tracking-widest uppercase text-bone font-bold transition-all duration-300"
              >
                🔓 Access Workspace Control Center
              </button>
            </div>
          </div>
        )}

        {/* Sign Out Button */}
        <div className="border-t border-hairline pt-8 flex justify-end">
          <Button
            onClick={() => authService.logout()}
            variant="ghost"
            className="border-bone/30 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400"
          >
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  // Unauthenticated user - show Auth Forms
  return <AuthForms />;
}
