"use client";

import { useState, useEffect } from "react";
import { Link, usePathname } from "@/i18n/routing";
import Image from "next/image";
import { 
  LayoutDashboard, 
  User, 
  HandHeart,
  Calendar,
  CreditCard,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  History,
  Newspaper,
  Heart,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";

export function DashboardSidebar({
  mobileOpen = false,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();
  // Collapsing to icons is a desktop affordance; the phone drawer is always full width.
  const [collapsedPref, setCollapsedPref] = useState(false);
  const isCollapsed = collapsedPref;
  const [user, setUser] = useState<any>(null);

  // Normalize pathname: strip any leading locale prefix if present and remove trailing slashes
  const cleanPath = (pathname || "")
    .replace(/^\/(?:en|am|om)(?=\/|$)/, "")
    .replace(/\/$/, "") || "/";

  const menuItems = [
    { href: "/dashboard", label: t.dashboard.dashboard, icon: LayoutDashboard },
    { href: "/dashboard/profile", label: t.dashboard.myProfile, icon: User },
    { href: "/dashboard/volunteer", label: t.dashboard.volunteering, icon: HandHeart },
    { href: "/dashboard/donations", label: t.dashboard.myDonations, icon: Heart },
    { href: "/dashboard/history", label: t.dashboard.impactHistory, icon: History },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const rawRole = localStorage.getItem("user_role");
        const profileRes = await api.get("/person/profile").catch(() => null);
        
        // Map role IDs to labels
        const roleMap: Record<string, string> = {
          "1": "Super Admin",
          "2": "Regional Admin",
          "3": "Zonal Admin",
          "4": "Woreda Admin",
          "5": "Volunteer",
          "6": "Member",
          "7": "Branch Officer",
          "8": "Organization",
          "MEMBER": "Member",
          "VOLUNTEER": "Volunteer"
        };

        const roleLabel = roleMap[rawRole || ""] || rawRole || "Member";

        setUser({
          name: profileRes?.data?.person?.first_name 
            ? `${profileRes.data.person.first_name} ${profileRes.data.person.father_name || ""}` 
            : (profileRes?.data?.first_name ? `${profileRes.data.first_name} ${profileRes.data.last_name || ""}` : "ERCS User"),
          role: roleLabel
        });
      } catch (err) {
        setUser({ name: "ERCS User", role: "Member" });
      }
    };
    fetchUser();
  }, []);

  const isVolunteer = user?.role === "Volunteer" || user?.role === "VOLUNTEER" || (user?.role !== "Member" && user?.role !== "MEMBER");

  const filteredMenuItems = menuItems.filter(item => {
    if (!isVolunteer) {
      // Member only sees these
      const memberLinks = ["/dashboard", "/dashboard/profile", "/dashboard/news"];
      return memberLinks.includes(item.href);
    }
    return true;
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
    window.location.href = "/login";
  };

  return (
    <aside
      id="member-sidebar"
      aria-label={t.dashboard.mainMenu}
      className={cn(
        "flex h-full flex-col bg-white border-r border-gray-100 transition-[transform,width] duration-300 ease-out shadow-[2px_0_10px_rgba(0,0,0,0.02)]",
        // Phone: off-canvas drawer. Desktop: part of the layout.
        "fixed inset-y-0 left-0 z-40 w-[280px] max-w-[85vw] lg:static lg:z-20 lg:max-w-none lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        isCollapsed ? "lg:w-[88px]" : "lg:w-[280px]"
      )}
    >

      {/* Brand Header */}
      <div className={cn("flex h-24 items-center border-b border-gray-50 pb-2 pt-4 relative", isCollapsed ? "justify-center px-0" : "px-6 gap-4")}>
         <div className="bg-gray-50 border border-gray-100 p-1.5 rounded-xl shrink-0 shadow-sm">
           <Image src="/logo.png" alt="ERCS" width={40} height={40} className="object-contain" unoptimized />
         </div>
         
         <div className={cn("flex flex-col whitespace-nowrap overflow-hidden transition-all duration-300", isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100")}>
          <span className="text-xl font-black text-gray-900 tracking-tighter uppercase leading-none">ERCS</span>
          <span className="text-[9px] font-black text-[#ED1C24] uppercase tracking-[0.2em]">
            {user?.role === "Volunteer" ? t.dashboard.volunteerPortal : t.dashboard.memberPortal}
          </span>
         </div>
         
         <button
           type="button"
           onClick={() => setCollapsedPref(!collapsedPref)}
           aria-label={isCollapsed ? t.dashboard.expandMenu : t.dashboard.collapseMenu}
           aria-expanded={!isCollapsed}
           aria-controls="member-sidebar"
           className={cn(
             "hidden lg:flex absolute top-1/2 -translate-y-1/2 items-center justify-center h-9 w-9 text-gray-400 hover:text-[#ED1C24] transition-colors bg-white rounded-lg border border-gray-200 shadow-sm z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ED1C24]",
             isCollapsed ? "-right-4" : "right-4"
           )}
         >
           {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
         </button>
         <button
           type="button"
           onClick={onClose}
           aria-label={t.dashboard.closeMenu}
           className="lg:hidden absolute top-1/2 -translate-y-1/2 right-4 flex items-center justify-center h-11 w-11 text-gray-500 rounded-xl hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-[#ED1C24]"
         >
           <X className="h-5 w-5" />
         </button>
      </div>

      {/* Navigation Space */}
      <nav className={cn("flex-1 space-y-1.5 py-6 overflow-y-auto overflow-x-hidden custom-scrollbar transition-all duration-300", isCollapsed ? "px-3" : "px-4")}>
        <h4 className={cn("text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-4 px-2 whitespace-nowrap overflow-hidden transition-all duration-300", isCollapsed ? "h-0 opacity-0 mb-0" : "h-auto opacity-100")}>
          {t.dashboard.mainMenu}
        </h4>
        
        {filteredMenuItems.map((item) => {
          const isActive = item.href === "/dashboard"
            ? cleanPath === "/dashboard"
            : cleanPath === item.href || cleanPath.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              title={isCollapsed ? item.label : undefined}
              className={cn(
                "group flex items-center rounded-2xl transition-all duration-300",
                isCollapsed ? "justify-center p-3.5" : "justify-between px-4 py-3",
                isActive
                  ? "bg-[#ED1C24] text-white shadow-md shadow-[#ED1C24]/20"
                  : "text-gray-500 hover:bg-gray-50 hover:text-[#ED1C24]"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn(
                  "h-5 w-5 shrink-0 transition-transform duration-300",
                  isActive ? "text-white" : "text-gray-400 group-hover:text-[#ED1C24]"
                )} />
                <span className={cn("text-sm font-bold whitespace-nowrap overflow-hidden transition-all duration-300", isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100")}>
                  {item.label}
                </span>
              </div>
              <div className={cn("overflow-hidden transition-all duration-300 shrink-0", isCollapsed ? "w-0 opacity-0" : "w-4 opacity-100")}>
                {isActive && <ChevronRight className="h-4 w-4 opacity-70" />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer / User Profile & Logout */}
      <div className="p-4 mt-auto border-t border-gray-50 space-y-2">
        <div className={cn(
          "flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 transition-all",
          isCollapsed ? "justify-center" : "px-4"
        )}>
          <div className="h-9 w-9 rounded-xl bg-[#ED1C24] text-white flex items-center justify-center shrink-0 shadow-sm">
             <User className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden">
               <span className="text-xs font-black text-gray-900 truncate">{user?.name || t.dashboard.loading}</span>
               <span className="text-[9px] font-bold text-[#ED1C24] uppercase tracking-widest truncate">{user?.role}</span>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <div className="px-1 pb-1">
            <LanguageSwitcher />
          </div>
        )}

        <button 
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center rounded-2xl p-3 text-red-500 hover:bg-red-50 transition-all font-bold group",
            isCollapsed ? "justify-center" : "gap-4 px-4"
          )}
        >
          <LogOut className="h-5 w-5 group-hover:rotate-12 transition-transform" />
          {!isCollapsed && <span className="text-sm">{t.dashboard.signOut}</span>}
        </button>
      </div>

    </aside>
  );
}
