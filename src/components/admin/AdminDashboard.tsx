import { useEffect, useState } from "react";
import { DashboardSummary } from "./sections/DashboardSummary";
import { OrdersManager } from "./sections/OrdersManager";
import { AnalyticsSuite } from "./sections/AnalyticsSuite";
import { CouponManager } from "./sections/CouponManager";
import { InventoryManager } from "./InventoryManager";
import { HomepageManager } from "./sections/HomepageManager";
import { ContactMessagesManager } from "./sections/ContactMessagesManager";
import { RolePermissionsManager } from "./sections/RolePermissionsManager";
import { SecurityAuditSuite } from "./sections/SecurityAuditSuite";
import { ContactSettingsEditor } from "./ContactSettingsEditor";
import {
  BarChart,
  Tag,
  Settings,
  ShoppingBag,
  Package,
  MessageSquare,
  Users,
  Grid,
  ChevronLeft,
  Briefcase,
  Shield,
  Phone,
} from "lucide-react";

interface AdminDashboardProps {
  onBack: () => void;
}

type AdminTab =
  | "dashboard"
  | "orders"
  | "analytics"
  | "coupons"
  | "inventory"
  | "homepage"
  | "contact"
  | "permissions"
  | "security"
  | "settings";

const ADMIN_TAB_STORAGE_KEY = "root-admin-active-tab";
const VALID_ADMIN_TABS: AdminTab[] = [
  "dashboard",
  "orders",
  "analytics",
  "coupons",
  "inventory",
  "homepage",
  "contact",
  "permissions",
  "security",
  "settings",
];

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [activeTab, setActiveTabState] = useState<AdminTab>("dashboard");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ADMIN_TAB_STORAGE_KEY) as AdminTab | null;
      if (saved && VALID_ADMIN_TABS.includes(saved)) {
        setActiveTabState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem(ADMIN_TAB_STORAGE_KEY, tab);
    } catch {
      // ignore storage errors
    }
  };

  const tabItems = [
    { id: "dashboard", label: "Dashboard", icon: Grid },
    { id: "orders", label: "Orders", icon: Package },
    { id: "analytics", label: "Analytics Pipeline", icon: BarChart },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "inventory", label: "Inventory Catalog", icon: ShoppingBag },
    { id: "homepage", label: "Homepage Content", icon: Settings },
    { id: "contact", label: "Contact Messages", icon: MessageSquare },
    { id: "permissions", label: "Role Permissions", icon: Users },
    { id: "security", label: "Security & Audit", icon: Shield },
    { id: "settings", label: "Contact Settings", icon: Phone },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-bone">
      {/* Top Header Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-hairline">
        <div>
          <button
            onClick={onBack}
            className="text-bone/55 hover:text-bone text-[10px] tracking-widest uppercase mb-2 flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Back to Profile Overview
          </button>
          <div className="flex items-center gap-2.5">
            <span className="p-1 border border-emerald/40 bg-emerald/10 text-emerald">
              <Briefcase className="w-4 h-4" />
            </span>
            <h1 className="font-display text-3xl text-bone leading-none">
              Administrative Workspace
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald animate-pulse"></span>
          <span className="text-[10px] tracking-widest uppercase font-bold text-emerald">
            Administrative Session Active
          </span>
        </div>
      </div>

      {/* Primary Tab Navigation */}
      <div className="border-b border-hairline">
        <nav className="flex overflow-x-auto sm:flex-wrap no-scrollbar -mb-px gap-2 pb-4">
          {tabItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`flex items-center gap-2 shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-2 text-[10px] tracking-widest uppercase border transition-all duration-300 ${
                  isActive
                    ? "bg-bone text-charcoal border-bone font-medium"
                    : "border-hairline text-bone/60 hover:text-bone hover:border-bone/35"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Tab Render Space */}
      <div className="animate-fade-in">
        {activeTab === "dashboard" && (
          <DashboardSummary onNavigate={(tab) => setActiveTab(tab as AdminTab)} />
        )}
        {activeTab === "orders" && <OrdersManager />}
        {activeTab === "analytics" && <AnalyticsSuite />}
        {activeTab === "coupons" && <CouponManager />}
        {activeTab === "inventory" && <InventoryManager onBack={() => setActiveTab("dashboard")} />}
        {activeTab === "homepage" && <HomepageManager />}
        {activeTab === "contact" && <ContactMessagesManager />}
        {activeTab === "permissions" && <RolePermissionsManager />}
        {activeTab === "security" && <SecurityAuditSuite />}
        {activeTab === "settings" && <ContactSettingsEditor />}
      </div>
    </div>
  );
}
