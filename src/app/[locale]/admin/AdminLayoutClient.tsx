"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { Sidebar } from "@/components/layout/sidebar";
import { toast } from "sonner";
import { AiChatWidget } from "@/components/admin/AiChatWidget";
import api from "@/lib/api";
import { allowedModulesForUser, firstAllowedHref, moduleIdForPath, parseModuleAccess } from "@/lib/module-access";
import { 
  Bell, 
  Search, 
  Menu, 
  User, 
  ChevronDown,
  ChevronRight,
  LogOut
} from "lucide-react";
import { DesktopPushToggle } from "@/components/notifications/DesktopPushToggle";

import { getUserScope } from "@/lib/auth-scope";

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const [unreadCount, setUnreadCount] = useState(0);
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pendingOrgs, setPendingOrgs] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [adminInfo, setAdminInfo] = useState({ title: "Admin User", scope: "SUPER ADMIN — ALL REGIONS" });
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scope = getUserScope();
    setAdminInfo({
      title: scope.scopeBadgeTitle,
      scope: scope.scopeBadgeScope,
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [me, settings] = await Promise.all([
          api.get("/auth/me"),
          api.get("/system-settings"),
        ]);
        if (cancelled) return;
        const allowed = allowedModulesForUser(
          parseModuleAccess(settings.data?.settings?.user_module_access),
          String(me.data?.id || "")
        );
        const moduleId = moduleIdForPath(pathname || "");
        if (allowed && moduleId && !allowed.includes(moduleId)) {
          router.replace(firstAllowedHref(allowed));
        }
      } catch {
        // Keep the current page if module access cannot be loaded.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  useEffect(() => {
    const fetchPendingItems = async () => {
      try {
        let orgList: any[] = [];
        let reqList: any[] = [];

        try {
          const orgRes = await api.get('/organizations?page=1&page_size=100');
          orgList = orgRes.data?.organizations || (Array.isArray(orgRes.data) ? orgRes.data : []);
        } catch (e) {
          console.warn("Could not fetch organizations for notifications", e);
        }

        try {
          const reqRes = await api.get('/admin/volunteer-requests?page=1&page_size=100');
          reqList = reqRes.data?.requests || (Array.isArray(reqRes.data) ? reqRes.data : []);
        } catch {
          try {
            const reqRes = await api.get('/organizations/requests?page=1&page_size=100');
            reqList = reqRes.data?.requests || (Array.isArray(reqRes.data) ? reqRes.data : []);
          } catch (e) {
            console.warn("Could not fetch volunteer requests for notifications", e);
          }
        }
        
        setPendingOrgs(Array.isArray(orgList) ? orgList.filter((org: any) => org.status === 'PENDING') : []);
        setPendingRequests(Array.isArray(reqList) ? reqList.filter((req: any) => req.status === 'PENDING') : []);
      } catch (err) {
        console.error("Failed to fetch pending notifications", err);
      }
    };
    fetchPendingItems();

    const interval = setInterval(fetchPendingItems, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    const streamURL = `${baseURL}/notifications/stream?token=${encodeURIComponent(token)}`;

    let eventSource: EventSource;

    const connect = () => {
      console.log("Connecting to Real-Time Notification Stream...");
      eventSource = new EventSource(streamURL);

      eventSource.onmessage = (event) => {
        try {
          const notif = JSON.parse(event.data);
          setUnreadCount((prev) => prev + 1);
          
          if (notif.type === "ALERT") {
            toast.error(notif.message, { description: new Date(notif.timestamp).toLocaleTimeString() });
          } else if (notif.type === "WARNING") {
            toast.warning(notif.message, { description: new Date(notif.timestamp).toLocaleTimeString() });
          } else {
            toast.info(notif.message, { description: new Date(notif.timestamp).toLocaleTimeString() });
          }
        } catch (err) {
          console.error("Error parsing notification", err);
        }
      };

      eventSource.onerror = (error) => {
        console.error("EventSource failed:", error);
        eventSource.close();
        setTimeout(connect, 5000);
      };
    };

    connect();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  const totalNotifs = unreadCount + pendingOrgs.length + pendingRequests.length;

  return (
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative">
        
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 bg-white px-4 md:px-6 lg:px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4 lg:hidden">
             <button aria-label="Open menu" className="p-2 -ml-2 text-gray-400 hover:text-black transition-colors rounded-xl hover:bg-gray-50">
               <Menu className="h-6 w-6" />
             </button>
          </div>

          <div className="flex items-center flex-1 justify-end gap-6">
            
            {/* Search Bar */}
            <form action={`/${locale}/admin/members`} method="get" role="search" aria-label="Search members" className="relative hidden w-full max-w-sm md:mr-auto md:block">
              <input
                type="search"
                name="search"
                aria-label="Search members by name, phone or ID"
                placeholder="Search members by name, phone or ID..."
                required
                className="h-10 w-full pl-4 pr-11 bg-gray-50 border border-transparent rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-gray-200 focus:ring-2 focus:ring-[#ED1C24]/15 transition-shadow"
              />
              <button type="submit" aria-label="Search members" className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-red-600">
                <Search className="h-4 w-4" />
              </button>
            </form>

            <div className="h-8 w-px bg-gray-100 hidden sm:block" />

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => {
                  setUnreadCount(0);
                  setShowNotifDropdown(!showNotifDropdown);
                }}
                className="relative p-3 rounded-full hover:bg-gray-50
                  transition-colors text-gray-400 hover:text-black
                  cursor-pointer"
              >
                <Bell className="h-5 w-5" />
                {totalNotifs > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 rounded-full
                    bg-[#ED1C24] border-2 border-white text-[8px] font-bold
                    text-white flex items-center justify-center animate-pulse"
                  >
                    {totalNotifs}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 top-full mt-2 w-88 bg-white
                  rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)]
                  border border-gray-100 p-4 z-50 animate-in fade-in
                  slide-in-from-top-2 duration-200"
                >
                  <div className="flex items-center justify-between border-b
                    border-gray-50 pb-2 mb-3"
                  >
                    <span className="text-xs font-black text-black uppercase
                      tracking-wider"
                    >
                      Notifications
                    </span>
                    {totalNotifs > 0 && (
                      <span className="bg-red-50 text-[#ED1C24] text-[9px]
                        font-black px-2 py-0.5 rounded-full uppercase
                        tracking-wider"
                      >
                        {totalNotifs} new
                      </span>
                    )}
                  </div>

                  {/* Desktop / PWA Push Notification Toggle */}
                  <DesktopPushToggle />
                  
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar-small">
                    {/* Pending Volunteer Requests Section */}
                    {pendingRequests.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#ED1C24]">
                          Volunteer Requests ({pendingRequests.length})
                        </span>
                        {pendingRequests.map((req: any) => (
                          <div 
                            key={req.id} 
                            onClick={() => {
                              setShowNotifDropdown(false);
                              window.location.href = "/admin/organizations?tab=requests";
                            }}
                            className="p-3 rounded-xl bg-blue-50/50 hover:bg-blue-50
                              border border-blue-100/50 transition-all cursor-pointer flex gap-3
                              items-start"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-500 flex
                              items-center justify-center text-white shrink-0 font-black text-[10px]"
                            >
                              REQ
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-black text-black leading-snug truncate">
                                {req.title || req.activities_skills || "New Volunteer Request"}
                              </p>
                              <p className="text-[10px] text-gray-500 font-bold leading-normal truncate">
                                {req.headcount} volunteers needed • Pending Approval
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Pending Organizations Section */}
                    {pendingOrgs.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#ED1C24]">
                          Organization Registrations ({pendingOrgs.length})
                        </span>
                        {pendingOrgs.map((org: any) => (
                          <div 
                            key={org.id} 
                            onClick={() => {
                              setShowNotifDropdown(false);
                              window.location.href = "/admin/organizations";
                            }}
                            className="p-3 rounded-xl bg-red-50/50 hover:bg-red-50
                              border border-red-100/50 transition-all cursor-pointer flex gap-3
                              items-start"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#ED1C24] flex
                              items-center justify-center text-white shrink-0 font-black text-[10px]"
                            >
                              ORG
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-black text-black leading-snug truncate">
                                Approval Required
                              </p>
                              <p className="text-[10px] text-gray-500 font-bold leading-normal truncate">
                                &ldquo;{org.name}&rdquo; is waiting for approval
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {pendingRequests.length === 0 && pendingOrgs.length === 0 && (
                      <div className="py-6 text-center">
                        <p className="text-xs font-bold text-gray-400">
                          No pending notifications
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* User Profile */}
            <div className="relative group/profile">
              <div className="flex items-center gap-2 cursor-pointer p-1 pr-3 rounded-full hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all select-none group">
                <div className="h-8 w-8 flex items-center justify-center rounded-full bg-gradient-to-br from-red-50 to-red-100 text-[#ED1C24] group-hover:scale-105 transition-transform shadow-inner shrink-0">
                  <User className="h-4 w-4" />
                </div>
                <div className="hidden items-center gap-2.5 sm:flex">
                  <span className="text-xs font-black text-black leading-none">{adminInfo.title}</span>
                  <div className="h-3 w-px bg-gray-200" />
                  <span className="text-[9px] font-extrabold text-[#ED1C24] tracking-widest uppercase flex items-center gap-1 leading-none mt-px">
                    {adminInfo.scope} <ChevronRight className="h-3 w-3 text-gray-300 group-hover:text-[#ED1C24] transition-colors ml-0.5" />
                  </span>
                </div>
              </div>

              {/* Account Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-gray-100 py-1 opacity-0 invisible group-hover/profile:opacity-100 group-hover/profile:visible group-focus-within/profile:opacity-100 group-focus-within/profile:visible translate-y-2 group-hover/profile:translate-y-0 group-focus-within/profile:translate-y-0 transition-all z-50 overflow-hidden">
                  <Link
                    href={`/${locale}/admin/profile`}
                    className="w-full flex items-center gap-2 px-4 py-3 text-gray-700 hover:text-[#ED1C24] hover:bg-red-50/50 transition-all text-xs font-bold border-l-2 border-transparent hover:border-[#ED1C24]"
                  >
                    <div className="h-6 w-6 rounded-md bg-gray-50 flex items-center justify-center shadow-sm">
                      <User className="h-3 w-3" />
                    </div>
                    My Profile
                  </Link>
                  <button
                    onClick={() => {
                      localStorage.removeItem("token");
                      window.location.href = "/login";
                    }}
                    className="w-full flex items-center gap-2 px-4 py-3 text-gray-500 hover:text-[#ED1C24] hover:bg-red-50/50 transition-all text-xs font-bold border-l-2 border-transparent hover:border-[#ED1C24]"
                  >
                    <div className="h-6 w-6 rounded-md bg-gray-50 flex items-center justify-center group-hover:bg-white shadow-sm transition-colors">
                      <LogOut className="h-3 w-3" /> 
                    </div>
                    Sign Out
                  </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content Region */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden w-full relative">
           <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 pb-16 md:p-6 lg:p-8 lg:pb-16">
              {children}
           </div>
        </main>
        
        {/* AI Chat Assistant Widget */}
        <AiChatWidget />
      </div>
    </div>
  );
}
