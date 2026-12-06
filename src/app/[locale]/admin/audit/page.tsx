"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminGuard } from "@/components/admin/SuperAdminGuard";
import { PageHeader, tableClass, tdClass, thClass, theadClass, trClass } from "@/components/admin/page-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import styles from "./activity-table.module.css";

interface Activity {
  id: string;
  action: string;
  user_id: string;
  email: string;
  role: string;
  ercs_id: string;
  target: string;
  summary: string;
  ip_address: string;
  created_at: string;
}

const KINDS = [
  { id: "", label: "All" },
  { id: "login", label: "Sign-ins" },
  { id: "change", label: "Changes" },
] as const;

function who(row: Activity) {
  if (row.email) return row.email;
  if (row.ercs_id) return row.ercs_id;
  if (row.user_id === "ADMIN") return "Admin account not recorded";
  if (row.user_id === "SYSTEM") return "System";
  if (row.user_id === "UNKNOWN") return "Unknown account";
  return row.user_id || "Unknown account";
}

function when(value: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function ActivityLog() {
  const [rows, setRows] = useState<Activity[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [kind, setKind] = useState("");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get("/audit/activities", { params: { page, page_size: 50, kind, q: submittedQuery } })
      .then((res) => {
        if (!active) return;
        setRows(Array.isArray(res.data?.logs) ? res.data.logs : []);
        setTotal(Number(res.data?.total_count) || 0);
      })
      .catch(() => {
        if (!active) return;
        setRows([]);
        setTotal(0);
        toast.error("Could not load the activity log.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, kind, submittedQuery]);

  const pageCount = Math.max(1, Math.ceil(total / 50));

  return (
    <div className="space-y-4">
      <PageHeader
        title="Admin activity"
        description="Who signed in, and which account made each change. Only a super admin can open this list."
        actions={
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-2 rounded-xl border-gray-200 px-4 text-xs font-bold"
            onClick={() => {
              setPage(1);
              setSubmittedQuery(query.trim());
            }}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        }
      />

      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSubmittedQuery(query.trim());
        }}
      >
        <div className="min-w-0 flex-1">
          <label htmlFor="activity-search" className="mb-1 block text-xs font-bold text-gray-600">Search by account, role, or action</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input id="activity-search" value={query} onChange={(event) => setQuery(event.target.value)} className="h-10 rounded-xl pl-9" placeholder="Email, role, or action" />
          </div>
        </div>
        <Button type="submit" className="h-10 rounded-xl bg-[#ED1C24] px-5 text-xs font-bold text-white hover:bg-black">Search</Button>
      </form>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Activity type">
        {KINDS.map((item) => (
          <button
            key={item.id || "all"}
            type="button"
            aria-pressed={kind === item.id}
            onClick={() => {
              setKind(item.id);
              setPage(1);
            }}
            className={`h-10 rounded-xl px-4 text-xs font-bold ${kind === item.id ? "bg-[#ED1C24] text-white" : "border border-gray-200 bg-white text-gray-700"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.wrap} tabIndex={0} role="region" aria-labelledby="activity-caption">
        <table className={`${tableClass} ${styles.table}`}>
          <caption id="activity-caption" className="sr-only">Admin sign-ins and changes</caption>
          <thead className={`${theadClass} ${styles.head}`}>
            <tr>
              <th className={thClass}>When</th>
              <th className={thClass}>Who</th>
              <th className={thClass}>Role</th>
              <th className={thClass}>Action</th>
              <th className={thClass}>What changed</th>
              <th className={thClass}>IP address</th>
            </tr>
          </thead>
          <tbody className={styles.body}>
            {!loading && rows.length === 0 && (
              <tr className={styles.row}>
                <td className={tdClass} colSpan={6}>No activity recorded yet. The next sign-in or change will appear here.</td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.id} className={`${trClass} ${styles.row}`}>
                <th scope="row" className={`${tdClass} ${styles.rowHead}`}>{when(row.created_at)}</th>
                <td className={`${tdClass} ${styles.cell}`}>{who(row)}</td>
                <td className={`${tdClass} ${styles.cell}`}>{row.role ? row.role.replace(/_/g, " ") : "—"}</td>
                <td className={`${tdClass} ${styles.cell}`}>{row.action.replace(/_/g, " ")}</td>
                <td className={`${tdClass} ${styles.cell}`}>{row.summary || row.target || "—"}</td>
                <td className={`${tdClass} ${styles.cell}`}>{row.ip_address || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs font-bold text-gray-600">
        <span>{loading ? "Loading…" : `${total} ${total === 1 ? "event" : "events"}`}</span>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" className="h-9 rounded-xl px-3" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</Button>
          <span>Page {page} of {pageCount}</span>
          <Button type="button" variant="outline" className="h-9 rounded-xl px-3" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)}>Next</Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminActivityPage() {
  return (
    <SuperAdminGuard>
      <ActivityLog />
    </SuperAdminGuard>
  );
}
