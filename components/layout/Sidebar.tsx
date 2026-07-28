"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  // Common
  LayoutDashboard,
  LogOut,
  
  // Master Data
  Users,
  MapPin,
  UserCog,
  Megaphone,
  FileText,
  UserCheck,
  
  // Operations
  Flag,
  MessageSquare,
  Building,
  Share2,
  Award,
  Newspaper,
  
  // Financial
  IndianRupee,
  Wallet,
  Landmark,
  
  // Content
  BookOpen,
  Settings,
  
  // Navigation
  Menu,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

// ============================================
// GROUP 1: MASTER DATA / CORE
// ============================================
const masterDataMenu = [
  { name: "Voter", href: "/election/voter", icon: Users },
  { name: "Booth Management", href: "/election/booth", icon: MapPin },
  { name: "Party Worker", href: "/election/party-worker", icon: UserCog },
  { name: "MLA Management", href: "/election/mla", icon: UserCheck },
];

// ============================================
// GROUP 2: OPERATIONS / ACTIVITIES
// ============================================
const operationsMenu = [
  { name: "Campaign Management", href: "/election/campaign", icon: Megaphone },
  { name: "Issue / Complaints", href: "/election/complaint", icon: MessageSquare },
  { name: "Development", href: "/election/development", icon: Building },
  { name: "Social Media", href: "/election/social-media", icon: Share2 },
  { name: "Suveksha Anuadan", href: "/election/suveksha", icon: Award },
];

// ============================================
// GROUP 3: FINANCIAL
// ============================================
const financialMenu = [
  { name: "MLA LAD Fund", href: "/election/mla-fund", icon: IndianRupee },
  { name: "MP LAD Fund", href: "/election/mp-fund", icon: Wallet },
  { name: "Schemes", href: "/election/schemes", icon: Landmark },
];

// ============================================
// GROUP 4: CONTENT / NEWS
// ============================================
const contentMenu = [
  { name: "News", href: "/election/news", icon: Newspaper },
  { name: "Reports", href: "/election/reports", icon: FileText },
];

// ============================================
// ALL MODULES COMBINED
// ============================================
const allModules = [
  { group: "Master Data", items: masterDataMenu },
  { group: "Operations", items: operationsMenu },
  { group: "Financial", items: financialMenu },
  { group: "Content", items: contentMenu },
];

// ============================================
// SIDEBAR COMPONENT
// ============================================
export function Sidebar({ open, setOpen }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    return pathname?.startsWith(href);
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
            className="lg:hidden"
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
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950 transition-all"
            )}
            onClick={() => {
              localStorage.removeItem("access_token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {open && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}