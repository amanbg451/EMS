"use client";

import {
  LayoutDashboard,
  LogOut,
  Users,
  MapPin,
  UserCog,
  Megaphone,
  MessageSquare,
  Building,
  Share2,
  Award,
  Newspaper,
  IndianRupee,
  Wallet,
  Landmark,
  FileText,
  Menu,
  X,
  Globe,
  Map,
  Layers,
  Home,
  Vote,
  User,
  ShieldCheck,
  Grid3x3,
  Briefcase,
  GitBranch,
  Import,
  TrendingUp,
  Calendar,
  Handshake,
  UserCheck,
  ClipboardList,
  BarChart3,
  Settings,
  HelpCircle,
  UserPlus,
  Tag,
  Users as UsersIcon,
  UserCog as UserCogIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const adminMenu = [
  { name: "Platform Admins", href: "/platform-admins", icon: ShieldCheck },
  { name: "Platform Users", href: "/platform-users", icon: Users },
  { name: "Clients", href: "/clients", icon: Building },
  { name: "Client Admins", href: "/client-admins", icon: Briefcase },
  { name: "Client Users", href: "/client-users", icon: UserCheck },
  { name: "Services", href: "/services", icon: Grid3x3 },
];

const hierarchyMenu = [
  { name: "Countries", href: "/election/hierarchy/countries", icon: Globe },
  { name: "States", href: "/election/hierarchy/states", icon: Map },
  {
    name: "PC Districts",
    href: "/election/hierarchy/pc-districts",
    icon: MapPin,
  },
  {
    name: "Assemblies",
    href: "/election/hierarchy/assemblies",
    icon: Building,
  },
  { name: "Blocks", href: "/election/hierarchy/blocks", icon: Layers },
  {
    name: "Panchayat Wards",
    href: "/election/hierarchy/panchayat-wards",
    icon: Home,
  },
  {
    name: "Polling Booths",
    href: "/election/hierarchy/polling-booths",
    icon: Vote,
  },
  {
    name: "Hierarchy Master",
    href: "/election/hierarchy/master",
    icon: GitBranch,
  },
  {
    name: "Hierarchy Import",
    href: "/election/hierarchy/import",
    icon: Import,
  },
];

// ✅ IMPORTANT PERSONS MENU (NEW)
const importantPersonsMenu = [
  {
    name: "Important Person Types",
    href: "/election/important-person-types",
    icon: Tag,
  },
  {
    name: "Important Persons",
    href: "/election/important-persons",
    icon: UserPlus,
  },
];

const electionMenu = [
  { name: "Voter", href: "/election/voter", icon: Users },
  { name: "Booth Management", href: "/election/booth", icon: MapPin },
  { name: "Booth President", href: "/election/booth-president", icon: User },
  { name: "Booth Committee", href: "/election/booth-committee", icon: Users },
  { name: "Booth Agent", href: "/election/booth-agent", icon: UserCog },
  {
    name: "Booth Volunteer",
    href: "/election/booth-volunteer",
    icon: Handshake,
  },
  { name: "Booth Captain", href: "/election/booth-captain", icon: ShieldCheck },
  { name: "Page Pramukh", href: "/election/page-pramukh", icon: ClipboardList },
  { name: "Polling Agent", href: "/election/polling-agent", icon: UserCheck },
  { name: "Counting Agent", href: "/election/counting-agent", icon: BarChart3 },
  {
    name: "Booth Dashboard",
    href: "/election/booth-dashboard",
    icon: TrendingUp,
  },
  { name: "Party Worker", href: "/election/party-worker", icon: UserCog },
  { name: "MLA Management", href: "/election/mla", icon: User },
];

const operationsMenu = [
  { name: "Campaign Management", href: "/election/campaign", icon: Megaphone },
  {
    name: "Issue / Complaints",
    href: "/election/complaint",
    icon: MessageSquare,
  },
  { name: "Development", href: "/election/development", icon: Building },
  { name: "Social Media", href: "/election/social-media", icon: Share2 },
  { name: "Sveksha anudan", href: "/election/sveksha-anudan", icon: Award },
];

const financialMenu = [
  { name: "MLA LAD Fund", href: "/election/mla-fund", icon: IndianRupee },
  { name: "MP LAD Fund", href: "/election/mp-fund", icon: Wallet },
  { name: "Schemes", href: "/election/schemes", icon: Landmark },
];

const contentMenu = [
  { name: "News", href: "/election/news", icon: Newspaper },
  { name: "Reports", href: "/election/reports", icon: FileText },
];

const allMenus = [
  {
    name: "Dashboard",
    href: "/election/dashboard",
    icon: LayoutDashboard,
    group: "Main",
  },
  ...adminMenu.map((item) => ({ ...item, group: "Administration" })),
  ...hierarchyMenu.map((item) => ({ ...item, group: "Hierarchy" })),
  ...importantPersonsMenu.map((item) => ({ ...item, group: "Important Persons" })),
  ...electionMenu.map((item) => ({ ...item, group: "Election" })),
  ...operationsMenu.map((item) => ({ ...item, group: "Operations" })),
  ...financialMenu.map((item) => ({ ...item, group: "Financial" })),
  ...contentMenu.map((item) => ({ ...item, group: "Content" })),
];

export function Sidebar({ open, setOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{
    full_name?: string;
    email?: string;
    user_type?: string;
  } | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const userType = localStorage.getItem("user_type");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUser({ ...parsed, user_type: userType || undefined });
      } catch (error) {
        console.error("Failed to parse user data:", error);
      }
    }
  }, []);

  const isActive = (href: string) => {
    return pathname?.startsWith(href);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("user_type");
    router.push("/login");
  };

  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col",
          open ? "w-64" : "w-20",
        )}
      >
        {/* ===== HEADER / LOGO ===== */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <Link href="/election/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-red-600 flex items-center justify-center text-white font-bold text-sm">
              ES
            </div>
            {open && (
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                ElectionSaaS
              </span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden cursor-pointer"
            onClick={() => setOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* ===== NAVIGATION ===== */}
        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-0.5">
            {allMenus.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors relative",
                      active
                        ? "bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-medium"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800",
                    )}
                  >
                    {active && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-0.5 rounded-r-full bg-red-600" />
                    )}
                    <Icon
                      className={cn(
                        "h-5 w-5 flex-shrink-0",
                        active
                          ? "text-red-600 dark:text-red-400"
                          : "text-slate-500 dark:text-slate-400",
                      )}
                    />
                    {open && <span>{item.name}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ===== FOOTER / LOGOUT ===== */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3 flex-shrink-0">
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer",
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {open && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}