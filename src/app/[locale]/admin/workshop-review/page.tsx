"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel } from "@/components/admin/page-ui";
import api from "@/lib/api";
import { getUserScope } from "@/lib/auth-scope";
import { WORKSHOP_ITEM_COUNT, WORKSHOP_SECTIONS } from "@/lib/workshop-review";

const SETTING_KEY = "workshop_review_checks";
const DONE_EXCEPT_APP_STORE = WORKSHOP_SECTIONS.flatMap((section) => section.items.map((item) => item.id)).filter((id) => id !== "1");

function parseChecks(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.filter((item) => typeof item === "string");
  if (typeof raw !== "string" || raw.trim() === "") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default function WorkshopReviewPage() {
  const [checked, setChecked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [canEdit, setCanEdit] = useState(false);
  const saveToken = useRef(0);

  useEffect(() => {
    setCanEdit(getUserScope().isSuperAdmin);
    let active = true;
    api.get("/system-settings")
      .then((res) => {
        if (!active) return;
        const raw = res.data?.settings?.[SETTING_KEY];
        setChecked(raw == null || raw === "" ? DONE_EXCEPT_APP_STORE : parseChecks(raw));
      })
      .catch(() => {
        if (active) toast.error("Could not load the workshop checklist.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const done = checked.length;

  const sectionState = useMemo(() => {
    return WORKSHOP_SECTIONS.map((section) => {
      const ids = section.items.map((item) => item.id);
      const count = ids.filter((id) => checked.includes(id)).length;
      return { count, total: ids.length, all: count === ids.length, some: count > 0 && count < ids.length };
    });
  }, [checked]);

  async function persist(next: string[]) {
    const token = ++saveToken.current;
    try {
      await api.post("/system-settings", {
        key: SETTING_KEY,
        value_json: JSON.stringify(next),
      });
    } catch {
      if (token === saveToken.current) toast.error("Could not save the checklist. Try again.");
    }
  }

  function toggleItem(id: string) {
    if (!canEdit) return;
    setChecked((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      void persist(next);
      return next;
    });
  }

  function toggleSection(index: number) {
    if (!canEdit) return;
    const ids = WORKSHOP_SECTIONS[index].items.map((item) => item.id);
    setChecked((prev) => {
      const allOn = ids.every((id) => prev.includes(id));
      const next = allOn ? prev.filter((id) => !ids.includes(id)) : Array.from(new Set([...prev, ...ids]));
      void persist(next);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Workshop review"
        description="Corrections from the validation workshop. A checked item means the team has reviewed it and it is ready. Only a super admin can update the list."
      />

      <Panel>
        <p className="text-sm font-semibold text-gray-800">
          {loading ? "Loading the list…" : `${done} of ${WORKSHOP_ITEM_COUNT} reviewed`}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100" role="progressbar" aria-valuemin={0} aria-valuemax={WORKSHOP_ITEM_COUNT} aria-valuenow={done} aria-label="Workshop items reviewed">
          <div className="h-full bg-[#ED1C24]" style={{ width: `${WORKSHOP_ITEM_COUNT === 0 ? 0 : (done / WORKSHOP_ITEM_COUNT) * 100}%` }} />
        </div>
      </Panel>

      {WORKSHOP_SECTIONS.map((section, index) => {
        const state = sectionState[index];
        const sectionId = `workshop-section-${section.id}`;
        return (
          <Panel key={section.id} title={`${section.id}. ${section.title}`} description={`${state?.count ?? 0} of ${section.items.length}`}>
            <fieldset className="space-y-1">
              <legend className="sr-only">{section.title}</legend>
              <label htmlFor={sectionId} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-sm font-bold text-gray-900">
                <input
                  id={sectionId}
                  type="checkbox"
                  className="m-0 aspect-square w-[1.25em] cursor-pointer accent-[#ED1C24] disabled:cursor-not-allowed disabled:opacity-50"
                  checked={Boolean(state?.all)}
                  ref={(node) => {
                    if (node) node.indeterminate = Boolean(state?.some);
                  }}
                  disabled={!canEdit || loading}
                  onChange={() => toggleSection(index)}
                />
                Mark this section reviewed
              </label>
              <ul className="divide-y divide-gray-100">
                {section.items.map((item) => {
                  const inputId = `workshop-item-${item.id}`;
                  return (
                    <li key={item.id}>
                      <label htmlFor={inputId} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl px-2 py-2 text-sm text-gray-700">
                        <input
                          id={inputId}
                          type="checkbox"
                          className="mt-0.5 m-0 aspect-square w-[1.25em] shrink-0 cursor-pointer accent-[#ED1C24] disabled:cursor-not-allowed disabled:opacity-50"
                          checked={checked.includes(item.id)}
                          disabled={!canEdit || loading}
                          onChange={() => toggleItem(item.id)}
                        />
                        <span>
                          <span className="mr-2 font-bold text-gray-900">{item.id}.</span>
                          {item.text}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          </Panel>
        );
      })}
    </div>
  );
}
