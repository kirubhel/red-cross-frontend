"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/routing";
import Image from "next/image";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Bell, 
  Settings, 
  LogOut,
  HandHeart,
  ChevronRight,
  UserCheck,
  PanelLeftClose,
  PanelLeftOpen,
  ClipboardList,
  ListChecks,
  Newspaper,
  ShieldCheck,
  Building2,
  BarChart3,
  Mail,
  Activity,
  Landmark,
  HeartHandshake,
  History,
  MapPin,
  type LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getUserScope } from "@/lib/auth-scope";
import api from "@/lib/api";
import { allowedModulesForUser, parseModuleAccess } from "@/lib/module-access";

type NavItem = { href: string; label: string; icon: LucideIcon; superOnly?: boolean; moduleId?: string };

const navigationSections: { title: string; items: NavItem[] }[] = [
  {
    title: "Core Registry",
    items: [
      { href: "/admin", label: "Overview", icon: LayoutDashboard, moduleId: "OVERVIEW" },
      { href: "/admin/members", label: "Members", icon: Users, moduleId: "MEMBERS" },
      { href: "/admin/volunteers", label: "Volunteers", icon: HandHeart, moduleId: "VOLUNTEERS" },
      { href: "/admin/organizations", label: "Organizations", icon: Building2, moduleId: "ORGANIZATIONS" },
      { href: "/admin/branches", label: "Branches", icon: MapPin },
      { href: "/admin/volunteer-requests", label: "Volunteer Requests", icon: ClipboardList, moduleId: "VOLUNTEER_REQUESTS" },
      { href: "/admin/certifications", label: "Certifications", icon: ShieldCheck, moduleId: "CERTIFICATIONS" },
    ]
  },
  {
    title: "Operations & Finance",
    items: [
      { href: "/admin/reports", label: "Reports & Analytics", icon: BarChart3, moduleId: "REPORTS" },
      // AI Capabilities is hidden from navigation until it is ready for admins.
      { href: "/admin/payments", label: "Payments", icon: CreditCard, moduleId: "PAYMENTS" },
      { href: "/admin/donations", label: "Donations", icon: HeartHandshake },
      { href: "/admin/notifications", label: "Notifications", icon: Bell, moduleId: "NOTIFICATIONS" },
      { href: "/admin/messages", label: "Contact Messages", icon: Mail },
      { href: "/admin/news", label: "News & Media", icon: Newspaper, moduleId: "NEWS" },
      { href: "/admin/cms", label: "Landing Page CMS", icon: LayoutDashboard, moduleId: "CMS" },
    ]
  },
  {
    title: "Administration",
    items: [
      { href: "/admin/user-management", label: "User Management", icon: ShieldCheck, moduleId: "USER_MANAGEMENT" },
      { href: "/admin/workshop-review", label: "Workshop review", icon: ListChecks },
      { href: "/admin/audit", label: "Admin activity", icon: History, superOnly: true },
      { href: "/admin/active-sessions", label: "Active Sessions", icon: UserCheck },
      { href: "/admin/forms", label: "Form Configuration", icon: ClipboardList, moduleId: "FORMS" },
      { href: "/admin/membership-plans", label: "Membership Plans", icon: CreditCard, moduleId: "MEMBERSHIP_PLANS" },
      { href: "/admin/payment-config", label: "Payment Configuration", icon: Landmark },
      { href: "/admin/settings", label: "Settings", icon: Settings, moduleId: "SETTINGS" },
      { href: "/status", label: "System Health", icon: Activity },
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [allowedModules, setAllowedModules] = useState<string[] | null>(null);

  useEffect(() => {
    setIsSuperAdmin(getUserScope().isSuperAdmin);
    let cancelled = false;
    (async () => {
      try {
        const [me, settings] = await Promise.all([
          api.get("/auth/me"),
          api.get("/system-settings"),
        ]);
        if (cancelled) return;
        const userId = String(me.data?.id || "");
        const access = parseModuleAccess(settings.data?.settings?.user_module_access);
        setAllowedModules(allowedModulesForUser(access, userId));
      } catch {
        if (!cancelled) setAllowedModules(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Normalize pathname: strip any leading locale prefix if present and remove trailing slashes
  const cleanPath = (pathname || "")
    .replace(/^\/(?:en|am|om)(?=\/|$)/, "")
    .replace(/\/$/, "") || "/";

  return (
    <div className={cn(
      "flex h-full flex-col bg-white border-r border-gray-100 relative z-20 transition-all duration-300",
      "shadow-[2px_0_10px_rgba(0,0,0,0.02)]",
      isCollapsed ? "w-[88px]" : "w-[280px]"
    )}>
      
      {/* Brand Header */}
      <div className={cn(
        "flex h-16 shrink-0 items-center border-b border-gray-100 relative",
        isCollapsed ? "justify-center px-0" : "px-6 gap-4"
      )}>
         <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-xl shrink-0 shadow-sm">
           <Image
             src="/logo.png"
             alt="ERCS"
             width={40}
             height={40}
             className="object-contain"
             unoptimized
           />
         </div>
         
         <div className={cn(
           "flex flex-col whitespace-nowrap overflow-hidden transition-all duration-300",
           isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
         )}>
          <span className="text-xl font-black text-gray-900 tracking-tighter uppercase leading-none">
            ERCS
          </span>
          <span className="text-[9px] font-black text-[#ED1C24] uppercase tracking-[0.2em]">
            Ethiopia Portal
          </span>
         </div>
         
         <button 
           onClick={() => setIsCollapsed(!isCollapsed)}
           className={cn(
             "absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#ED1C24]",
             "transition-colors bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm z-50",
             isCollapsed ? "-right-3" : "right-4"
           )}
         >
           {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
         </button>
      </div>

      {/* Navigation Space */}
      <nav className="flex-1 space-y-6 py-6 overflow-y-auto overflow-x-hidden custom-scrollbar px-4">
        {navigationSections.map((section, secIdx) => (
          <div key={secIdx} className="space-y-2">
            <h4 className={cn(
              "text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 px-3 mb-3",
              "whitespace-nowrap overflow-hidden transition-all duration-300",
              isCollapsed ? "h-0 opacity-0 mb-0" : "h-auto opacity-100"
            )}>
              {section.title}
            </h4>
            
            <div className="space-y-1">
              {section.items.filter((item) => {
                if (item.superOnly && !isSuperAdmin) return false;
                if (!allowedModules || !item.moduleId) return true;
                return allowedModules.includes(item.moduleId);
              }).map((item) => {
                const isActive = item.href === "/admin" 
                  ? cleanPath === "/admin"
                  : cleanPath === item.href || cleanPath.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isCollapsed ? item.label : undefined}
                    className={cn(
                      "group flex items-center rounded-xl transition-all duration-200",
                      isCollapsed ? "justify-center p-3" : "justify-between px-3 py-2.5",
                      isActive
                        ? "bg-[#ED1C24] text-white shadow-sm shadow-[#ED1C24]/10 font-bold"
                        : "text-gray-500 hover:bg-red-50/40 hover:text-[#ED1C24]"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={cn(
                        "h-4 w-4 shrink-0 transition-transform duration-200",
                        isActive ? "text-white" : "text-gray-400 group-hover:text-[#ED1C24]"
                      )} />
                      <span className={cn(
                        "text-xs font-bold whitespace-nowrap overflow-hidden transition-all duration-300",
                        isActive ? "text-white font-black" : "text-gray-600 group-hover:text-[#ED1C24]",
                        isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"
                      )}>
                        {item.label}
                      </span>
                    </div>
                    <div className={cn(
                      "overflow-hidden transition-all duration-200 shrink-0",
                      isCollapsed ? "w-0 opacity-0" : "w-4 opacity-100"
                    )}>
                      {isActive && <ChevronRight className="h-3.5 w-3.5 text-white/90" />}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

    </div>
  );
}
