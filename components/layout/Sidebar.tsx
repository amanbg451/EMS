"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Briefcase
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

// ============================================
// 📋 MENU DEFINITIONS
// ============================================

// ✅ ADMINISTRATION MENU
const adminMenu = [
  { name: "Platform Admins", href: "/platform-admins", icon: ShieldCheck },
  { name: "Platform Users", href: "/platform-users", icon: Users },
  { name: "Clients", href: "/clients", icon: Building },
  { name: "Client Admins", href: "/client-admins", icon: Briefcase },
  { name: "Services", href: "/services", icon: Grid3x3 },
];

// ✅ HIERARCHY MENU
const hierarchyMenu = [
  { name: "Countries", href: "/election/hierarchy/countries", icon: Globe },
  { name: "States", href: "/election/hierarchy/states", icon: Map },
  { name: "PC Districts", href: "/election/hierarchy/pc-districts", icon: MapPin },
  { name: "Assemblies", href: "/election/hierarchy/assemblies", icon: Building },
  { name: "Blocks", href: "/election/hierarchy/blocks", icon: Layers },
  { name: "Panchayat Wards", href: "/election/hierarchy/panchayat-wards", icon: Home },
  { name: "Polling Booths", href: "/election/hierarchy/polling-booths", icon: Vote },
];

// ✅ ELECTION MENU
const electionMenu = [
  { name: "Voter", href: "/election/voter", icon: Users },
  { name: "Booth Management", href: "/election/booth", icon: MapPin },
  { name: "Party Worker", href: "/election/party-worker", icon: UserCog },
  { name: "MLA Management", href: "/election/mla", icon: User },
];

// ✅ OPERATIONS MENU
const operationsMenu = [
  { name: "Campaign Management", href: "/election/campaign", icon: Megaphone },
  { name: "Issue / Complaints", href: "/election/complaint", icon: MessageSquare },
  { name: "Development", href: "/election/development", icon: Building },
  { name: "Social Media", href: "/election/social-media", icon: Share2 },
  { name: "Suveksha Anuadan", href: "/election/suveksha", icon: Award },
];

// ✅ FINANCIAL MENU
const financialMenu = [
  { name: "MLA LAD Fund", href: "/election/mla-fund", icon: IndianRupee },
  { name: "MP LAD Fund", href: "/election/mp-fund", icon: Wallet },
  { name: "Schemes", href: "/election/schemes", icon: Landmark },
];

// ✅ CONTENT MENU
const contentMenu = [
  { name: "News", href: "/election/news", icon: Newspaper },
  { name: "Reports", href: "/election/reports", icon: FileText },
];

// ✅ ALL MODULES COMBINED
const allModules = [
  { group: "Administration", items: adminMenu },
  { group: "Hierarchy", items: hierarchyMenu },
  { group: "Master Data", items: electionMenu },
  { group: "Operations", items: operationsMenu },
  { group: "Financial", items: financialMenu },
  { group: "Content", items: contentMenu },
];

// ============================================
// 🖥️ SIDEBAR COMPONENT
// ============================================

export function Sidebar({ open, setOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ full_name?: string; email?: string; user_type?: string } | null>(null);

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

  const getInitials = (fullName: string) => {
    if (!fullName) return "U";
    const nameParts = fullName.trim().split(" ");
    if (nameParts.length === 1) return nameParts[0].charAt(0).toUpperCase();
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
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
          open ? "w-64" : "w-20"
        )}
      >
        {/* ===== HEADER / LOGO ===== */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <Link href="/election/dashboard" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-sm">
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
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Dashboard - Always first */}
          <div>
            <ul className="space-y-1">
              <li>
                <Link
                  href="/election/dashboard"
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
                    pathname === "/election/dashboard"
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  )}
                >
                  <LayoutDashboard className="h-5 w-5 flex-shrink-0" />
                  {open && <span>Dashboard</span>}
                </Link>
              </li>
            </ul>
          </div>

          {/* All Modules with Groups */}
          {allModules.map((group) => (
            <div key={group.group}>
              {open && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {group.group}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        )}
                      >
                        <Icon className="h-5 w-5 flex-shrink-0" />
                        {open && <span>{item.name}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* ===== FOOTER / LOGOUT ===== */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-4 flex-shrink-0">
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition-all cursor-pointer"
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