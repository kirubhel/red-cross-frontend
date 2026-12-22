export const MODULE_HREF: Record<string, string> = {
  OVERVIEW: "/admin",
  MEMBERS: "/admin/members",
  VOLUNTEERS: "/admin/volunteers",
  ORGANIZATIONS: "/admin/organizations",
  VOLUNTEER_REQUESTS: "/admin/volunteer-requests",
  CERTIFICATIONS: "/admin/certifications",
  REPORTS: "/admin/reports",
  PAYMENTS: "/admin/payments",
  NOTIFICATIONS: "/admin/notifications",
  NEWS: "/admin/news",
  USER_MANAGEMENT: "/admin/user-management",
  FORMS: "/admin/forms",
  MEMBERSHIP_PLANS: "/admin/membership-plans",
  CMS: "/admin/cms",
  SETTINGS: "/admin/settings",
};

const HREF_MODULE = Object.fromEntries(
  Object.entries(MODULE_HREF).map(([moduleId, href]) => [href, moduleId])
);

export function parseModuleAccess(raw: unknown): Record<string, string[]> {
  if (!raw) return {};
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, string[]>;
  } catch {
    return {};
  }
}

export function allowedModulesForUser(
  access: Record<string, string[]>,
  userId: string
): string[] | null {
  if (!userId || !Array.isArray(access[userId])) return null;
  return access[userId];
}

export function moduleIdForPath(pathname: string): string | null {
  const clean = (pathname || "")
    .replace(/^\/(?:en|am|om)(?=\/|$)/, "")
    .replace(/\/$/, "") || "/";

  if (HREF_MODULE[clean]) return HREF_MODULE[clean];

  const match = Object.keys(HREF_MODULE)
    .filter((href) => href !== "/admin")
    .sort((a, b) => b.length - a.length)
    .find((href) => clean === href || clean.startsWith(`${href}/`));

  return match ? HREF_MODULE[match] : null;
}

export function firstAllowedHref(allowed: string[] | null): string {
  if (!allowed || allowed.length === 0) return "/admin";
  for (const moduleId of Object.keys(MODULE_HREF)) {
    if (allowed.includes(moduleId)) return MODULE_HREF[moduleId];
  }
  return "/admin";
}
