"use client";

export const dynamic = "force-dynamic";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Plus, Trash2, RotateCcw, Move, Search, Camera, Upload, Printer, AlertCircle } from "lucide-react";
import api from "@/lib/api";
import { REGIONS, getRegionName, getZoneName, getWoredaName } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel } from "@/components/admin/page-ui";
import { cn } from "@/lib/utils";

/**
 * Each template is a blank printed form. `fields` are the blanks on it, placed (as a % of
 * the image) on the printed lines, so the admin only has to type values.
 */
type FieldDef = { key: string; label: string; x: number; y: number; size: number; text?: string };
/** Photo box printed on the form, as % of the image (top-left corner, width, height). */
type PhotoBox = { x: number; y: number; w: number; h: number };
type Template = { id: string; name: string; hint: string; file: string; fields: FieldDef[]; photo?: PhotoBox };

const ID_INSIDE: FieldDef[] = [
  { key: "name", label: "Full name", x: 30, y: 17.5, size: 64 },
  { key: "age", label: "Age", x: 12.5, y: 28, size: 52 },
  { key: "sex", label: "Sex", x: 34.4, y: 28, size: 52 },
  { key: "region", label: "Region", x: 16.6, y: 38.5, size: 52 },
  { key: "zone", label: "Zone / Sub-city", x: 40.2, y: 38.5, size: 52 },
  { key: "woreda", label: "Woreda", x: 14.9, y: 48.9, size: 46 },
  { key: "kebele", label: "Kebele", x: 29.1, y: 48.9, size: 46 },
  { key: "houseNo", label: "House no.", x: 43.3, y: 48.9, size: 46 },
  { key: "issueDate", label: "Issue date", x: 21.8, y: 59.2, size: 52 },
  { key: "registrationDate", label: "Registration date", x: 52, y: 59.2, size: 46 },
];

const TEMPLATES: Template[] = [
  {
    id: "regular-inside",
    name: "Regular ID: inside",
    hint: "Member details and renewal table",
    file: "/certificates/membership-regular-id-inside.png",
    fields: ID_INSIDE,
    photo: { x: 69.1, y: 2.5, w: 11.5, h: 23.2 },
  },
  {
    id: "regular-front-back",
    name: "Regular ID: front and back",
    hint: "Branch contact details",
    file: "/certificates/membership-regular-id-front-back.png",
    fields: [
      { key: "branch", label: "Branch office", x: 22, y: 81, size: 52 },
      { key: "poBox", label: "P.O. Box", x: 44.5, y: 81, size: 52 },
      { key: "tel", label: "Tel.", x: 13.9, y: 91, size: 52 },
      { key: "email", label: "E-mail", x: 39.7, y: 91, size: 46 },
      { key: "no", label: "No.", x: 66.1, y: 91, size: 52 },
    ],
  },
  {
    id: "family-id",
    name: "Family ID: inside",
    hint: "Member details and renewal fee table",
    file: "/certificates/membership-family-id-inside.png",
    photo: { x: 69.2, y: 3.7, w: 11.5, h: 23.4 },
    fields: [
      { key: "name", label: "Full name", x: 27.8, y: 17.2, size: 64 },
      { key: "age", label: "Age", x: 12.5, y: 27.7, size: 52 },
      { key: "sex", label: "Sex", x: 34.3, y: 27.7, size: 52 },
      { key: "region", label: "Region", x: 16.6, y: 38.1, size: 52 },
      { key: "zone", label: "Zone / Sub-city", x: 40.2, y: 38.1, size: 52 },
      { key: "woreda", label: "Woreda", x: 14.9, y: 48.5, size: 46 },
      { key: "kebele", label: "Kebele", x: 29.1, y: 48.5, size: 46 },
      { key: "houseNo", label: "House no.", x: 43.3, y: 48.5, size: 46 },
      { key: "issueDate", label: "Issue date", x: 21.8, y: 58.8, size: 52 },
      { key: "registrationDate", label: "Registration date", x: 52, y: 58.8, size: 46 },
    ],
  },
  {
    id: "family",
    name: "Family certificate",
    hint: "Portrait certificate with family table",
    file: "/certificates/family-membership-certificate.png",
    fields: [
      { key: "no", label: "No.", x: 23.1, y: 23.9, size: 56 },
      { key: "name", label: "Full name", x: 34.1, y: 29.7, size: 64 },
      { key: "age", label: "Age", x: 17.4, y: 35.6, size: 56 },
      { key: "sex", label: "Sex", x: 41.3, y: 35.6, size: 56 },
      { key: "region", label: "Region", x: 21.7, y: 41.6, size: 56 },
      { key: "zone", label: "Zone / Sub-city", x: 44.1, y: 41.6, size: 52 },
      { key: "woreda", label: "Woreda", x: 19.7, y: 47.5, size: 46 },
      { key: "kebele", label: "Kebele", x: 34.3, y: 47.5, size: 46 },
      { key: "houseNo", label: "House no.", x: 46.2, y: 47.5, size: 46 },
      { key: "issueDate", label: "Issue date", x: 27.4, y: 53.5, size: 56 },
      { key: "registrationDate", label: "Registration date", x: 55, y: 53.5, size: 46 },
    ],
  },
  {
    id: "corporate",
    name: "Corporate certificate",
    hint: "Organization name, membership type, branch contacts",
    file: "/certificates/corporate-membership-certificate1.png",
    fields: [
      { key: "no", label: "No.", x: 86.7, y: 13.2, size: 80 },
      { key: "name", label: "Name of the organization", x: 58.8, y: 43.4, size: 84 },
      { key: "type", label: "Type of membership", x: 57.5, y: 58.2, size: 84 },
      { key: "branch", label: "Branch address", x: 24.8, y: 91.5, size: 64 },
      { key: "tel", label: "Tel.", x: 46, y: 91.5, size: 64 },
      { key: "fax", label: "Fax", x: 67.6, y: 91.5, size: 64 },
      { key: "poBox", label: "P.O. Box", x: 89.4, y: 91.5, size: 64 },
      { key: "registrationDate", label: "Registration date", x: 24.8, y: 84.5, size: 56 },
    ],
  },
];

type Field = {
  id: string;
  key: string;
  label: string;
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  custom?: boolean;
};

const FONT = (size: number) => `bold ${size}px Arial, "Noto Sans Ethiopic", sans-serif`;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** `values` holds everything typed or taken from the member record, by field key, so it survives switching forms. */
function buildFields(t: Template, previous: Field[] = [], values: Record<string, string> = {}): Field[] {
  const base = t.fields.map<Field>((d) => ({
    id: `${t.id}-${d.key}`,
    key: d.key,
    label: d.label,
    text: values[d.key] ?? d.text ?? "",
    x: d.x,
    y: d.y,
    size: d.size,
    color: "#000000",
  }));
  return [...base, ...previous.filter((f) => f.custom)];
}

/** An attached image: a box on the certificate (as % of the page) filled by cropping to fit. */
type ImageItem = { id: string; label: string; kind: "photo" | "extra"; el: HTMLImageElement; x: number; y: number; w: number; h: number };

function paintImage(ctx: CanvasRenderingContext2D, item: ImageItem, selected = false) {
  const { width, height } = ctx.canvas;
  const bx = (width * item.x) / 100, by = (height * item.y) / 100, bw = (width * item.w) / 100, bh = (height * item.h) / 100;
  const { el } = item;
  const inset = item.kind === "photo" ? 3 : 0; // keep the printed frame of a photo box visible
  const scale = Math.max(bw / el.naturalWidth, bh / el.naturalHeight);
  const sw = bw / scale, sh = bh / scale;
  ctx.drawImage(el, (el.naturalWidth - sw) / 2, (el.naturalHeight - sh) / 2, sw, sh, bx + inset, by + inset, bw - inset * 2, bh - inset * 2);
  if (selected) {
    ctx.save();
    ctx.strokeStyle = "#ED1C24";
    ctx.lineWidth = Math.max(2, width / 900);
    ctx.setLineDash([width / 160, width / 240]);
    ctx.strokeRect(bx, by, bw, bh);
    ctx.restore();
  }
}

function loadImage(src: string, cors = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    if (cors) el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Could not load ${src}`));
    el.src = src;
  });
}

function paint(ctx: CanvasRenderingContext2D, img: HTMLImageElement, fields: Field[], selectedId: string | null, guides: boolean, images: ImageItem[] = []) {
  const { width, height } = ctx.canvas;
  ctx.drawImage(img, 0, 0, width, height);
  for (const item of images) paintImage(ctx, item, guides && item.id === selectedId);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const f of fields) {
    const x = (width * f.x) / 100;
    const y = (height * f.y) / 100;
    ctx.font = FONT(f.size);
    const selected = guides && f.id === selectedId;
    const shown = f.text || (selected ? f.label : "");
    if (!shown) continue;
    ctx.fillStyle = f.text ? f.color : "rgba(237,28,36,0.55)";
    ctx.fillText(shown, x, y);
    if (selected) {
      const w = ctx.measureText(shown).width;
      ctx.save();
      ctx.strokeStyle = "#ED1C24";
      ctx.lineWidth = Math.max(2, width / 900);
      ctx.setLineDash([width / 160, width / 240]);
      const pad = f.size * 0.25;
      ctx.strokeRect(x - w / 2 - pad, y - f.size * 0.7, w + pad * 2, f.size * 1.4);
      ctx.restore();
    }
  }
}

type Person = Record<string, any>;

const todayIso = () => new Date().toISOString().slice(0, 10);

function ageOf(dob?: string): string {
  const d = dob ? new Date(dob) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
  return age >= 0 && age < 130 ? String(age) : "";
}

function parseMeta(raw: unknown): Record<string, any> {
  if (raw && typeof raw === "object") return raw as Record<string, any>;
  try {
    return typeof raw === "string" && raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** Everything the ID needs that is already on the member's record, keyed like the form fields. Empty string = not on record. */
function valuesFromMember(p: Person, branch?: Person | null): Record<string, string> {
  const meta = parseMeta(p.metadata);
  const regionName = p.region !== undefined && p.region !== null && p.region !== "" ? getRegionName(p.region) : "";
  const gender = String(p.gender || "").toLowerCase();
  return {
    name: [p.first_name, p.father_name, p.grandfather_name].filter(Boolean).join(" "),
    age: ageOf(p.date_of_birth || meta.date_of_birth),
    sex: gender.startsWith("m") ? "Male" : gender.startsWith("f") ? "Female" : "",
    region: regionName,
    zone: p.zone_id ? getZoneName(p.zone_id, p.region) : "",
    woreda: p.woreda_id ? getWoredaName(p.woreda_id, p.zone_id) : "",
    kebele: String(meta.kebele || p.kebele_id || ""),
    houseNo: String(meta.house_no || meta.houseNo || meta.house_number || ""),
    issueDate: todayIso(),
    registrationDate: String(p.registration_date || meta.registration_date || p.created_at || "").slice(0, 10),
    no: String(p.ercs_id || ""),
    branch: String(branch?.name || ""),
    poBox: "",
    tel: String(branch?.phone || ""),
    email: String(branch?.email || ""),
  };
}

export default function CertificationsPage() {
  const [template, setTemplate] = useState(TEMPLATES[0]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [member, setMember] = useState<Person | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const photo = images.find((i) => i.kind === "photo")?.el ?? null;
  const [photoNote, setPhotoNote] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState<Field[]>(() => buildFields(TEMPLATES[0]));
  const [selectedId, setSelectedId] = useState<string | null>(fields[0]?.id ?? null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const selected = fields.find((f) => f.id === selectedId) ?? null;
  const selectedImage = images.find((i) => i.id === selectedId) ?? null;

  // member search (debounced)
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    let live = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get("/person", { params: { page: 1, page_size: 8, members_only: "true", search: q } });
        if (live) setResults(res.data?.people || []);
      } catch {
        if (live) setResults([]);
      } finally {
        if (live) setSearching(false);
      }
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query]);

  const selectMember = async (p: Person) => {
    setResults([]);
    setQuery("");
    // Branch details: the member's own branch, else the one for their zone, else the regional branch.
    let branch: Person | null = null;
    const regionId = REGIONS.find((r) => r.name === (p.region !== undefined && p.region !== "" ? getRegionName(p.region) : ""))?.id;
    if (regionId) {
      try {
        const res = await api.get(`/location/branches?region_id=${regionId}`);
        const list: Person[] = res.data?.branches || [];
        branch =
          list.find((b) => p.branch_id && b.id === p.branch_id) ||
          list.find((b) => p.zone_id && b.zone_id === p.zone_id) ||
          list.find((b) => b.branch_type === "REGIONAL_BRANCH") ||
          list[0] ||
          null;
      } catch {
        /* branch stays blank and is flagged as missing */
      }
    }
    const next = valuesFromMember(p, branch);
    setValues(next);
    setMember(p);
    setMissing(Object.keys(next).filter((k) => !next[k]));
    setFields((fs) => buildFields(template, fs, next));
    setImages((is) => is.filter((i) => i.kind !== "photo"));
    setPhotoNote("");
    if (p.photo_url) {
      try {
        // Through our own server first (same origin, so the canvas can export it); the direct link is the fallback.
        try {
          const res = await api.get("/storage/photo", { params: { url: p.photo_url }, responseType: "blob" });
          setPhotoImage(await loadImage(URL.createObjectURL(res.data)));
        } catch {
          setPhotoImage(await loadImage(p.photo_url, true));
        }
      } catch {
        setPhotoNote("The stored photo could not be loaded. Take or upload one.");
      }
    } else {
      setPhotoNote("No photo on the member record. Take or upload one.");
    }
  };

  /** The member photo goes in the template's photo box (replacing any earlier one). */
  const setPhotoImage = (el: HTMLImageElement, tpl: Template = template) => {
    const box = tpl.photo ?? { x: 70, y: 4, w: 12, h: 24 };
    const item: ImageItem = { id: "photo", label: "Member photo", kind: "photo", el, ...box };
    setImages((is) => [...is.filter((i) => i.kind !== "photo"), item]);
    setSelectedId("photo");
  };

  /** Any other picture (logo, stamp, second photo): starts mid-page at a sensible size, keeping its shape. */
  const addExtraImage = (el: HTMLImageElement) => {
    const ratio = (el.naturalHeight / el.naturalWidth) * ((img?.naturalWidth ?? 3000) / (img?.naturalHeight ?? 2000));
    const w = 18;
    const id = `image-${Date.now()}`;
    setImages((is) => [...is, { id, label: `Image ${is.filter((i) => i.kind === "extra").length + 1}`, kind: "extra", el, x: 40, y: 40, w, h: Math.min(60, Math.round(w * ratio * 10) / 10) }]);
    setSelectedId(id);
  };

  const attachFile = (file: File | null | undefined, kind: "photo" | "extra") => {
    if (!file) return;
    loadImage(URL.createObjectURL(file))
      .then((el) => {
        if (kind === "photo") {
          setPhotoImage(el);
          setPhotoNote("");
        } else addExtraImage(el);
      })
      .catch(() => setPhotoNote("That file is not a readable image."));
  };

  // load the template image
  useEffect(() => {
    let live = true;
    setImg(null);
    setLoadError(false);
    const el = new Image();
    el.onload = () => live && setImg(el);
    el.onerror = () => live && setLoadError(true);
    el.src = template.file;
    return () => {
      live = false;
    };
  }, [template]);

  // redraw the preview
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) paint(ctx, img, fields, selectedId, true, images);
  }, [img, fields, selectedId, images]);

  const chooseTemplate = (t: Template) => {
    if (t.id === template.id) return;
    const next = buildFields(t, fields, values);
    setTemplate(t);
    setImages((is) => is.map((i) => (i.kind === "photo" && t.photo ? { ...i, ...t.photo } : i)));
    setFields(next);
    setSelectedId(next[0]?.id ?? null);
  };

  const update = (id: string, patch: Partial<Field>) => {
    const field = fields.find((f) => f.id === id);
    if (field && !field.custom && patch.text !== undefined) setValues((v) => ({ ...v, [field.key]: patch.text! }));
    if (field && patch.text !== undefined) setMissing((m) => m.filter((k) => k !== field.key));
    setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const addText = () => {
    const f: Field = { id: `custom-${Date.now()}`, key: "custom", label: "Extra text", text: "", x: 50, y: 70, size: 56, color: "#000000", custom: true };
    setFields((fs) => [...fs, f]);
    setSelectedId(f.id);
  };

  const removeText = (id: string) => {
    setFields((fs) => fs.filter((f) => f.id !== id));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const resetPositions = () => {
    setFields((fs) =>
      fs.map((f) => {
        const d = template.fields.find((x) => x.key === f.key);
        return d && !f.custom ? { ...f, x: d.x, y: d.y, size: d.size, color: "#000000" } : f;
      })
    );
  };

  // ---- drag on the preview ----
  const toPercent = useCallback((e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { px: ((e.clientX - rect.left) / rect.width) * 100, py: ((e.clientY - rect.top) / rect.height) * 100 };
  }, []);

  const hitTest = (px: number, py: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return null;
    for (let i = fields.length - 1; i >= 0; i--) {
      const f = fields[i];
      const shown = f.text || (f.id === selectedId ? f.label : "");
      if (!shown) continue;
      ctx.font = FONT(f.size);
      const halfW = ((ctx.measureText(shown).width / 2 + f.size * 0.3) / canvas.width) * 100;
      const halfH = ((f.size * 0.75) / canvas.height) * 100;
      if (Math.abs(px - f.x) <= halfW && Math.abs(py - f.y) <= halfH) return f;
    }
    // Attached images (text sits on top of them, so it is tested first); top-most image wins.
    for (let i = images.length - 1; i >= 0; i--) {
      const m = images[i];
      if (px >= m.x && px <= m.x + m.w && py >= m.y && py <= m.y + m.h) return m;
    }
    return null;
  };

  const updateImage = (id: string, patch: Partial<ImageItem>) => setImages((is) => is.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const removeImage = (id: string) => {
    setImages((is) => is.filter((i) => i.id !== id));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { px, py } = toPercent(e);
    const hit = hitTest(px, py);
    if (!hit) return;
    setSelectedId(hit.id);
    drag.current = { id: hit.id, dx: px - hit.x, dy: py - hit.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { px, py } = toPercent(e);
    if (!drag.current) {
      e.currentTarget.style.cursor = hitTest(px, py) ? "grab" : "default";
      return;
    }
    e.currentTarget.style.cursor = "grabbing";
    const { id, dx, dy } = drag.current;
    const pos = { x: Math.round(clamp(px - dx, 0, 100) * 10) / 10, y: Math.round(clamp(py - dy, 0, 100) * 10) / 10 };
    if (images.some((i) => i.id === id)) updateImage(id, pos);
    else update(id, pos);
  };

  const endDrag = () => {
    drag.current = null;
  };

  const handleDownload = () => {
    if (!img) return;
    const out = document.createElement("canvas");
    out.width = img.naturalWidth;
    out.height = img.naturalHeight;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    paint(ctx, img, fields, null, false, images); // clean render: no guides
    const who = fields.find((f) => f.key === "name")?.text.trim();
    const file = `${template.name}${who ? ` - ${who}` : ""}.png`.replace(/[\\/:*?"<>|]/g, "");
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file;
      a.click();
      URL.revokeObjectURL(url);
    }, "image/png");
  };

  // Inside (details + photo) and front/back cover in one image, ready to print.
  const handleDownloadBoth = async () => {
    setBusy(true);
    try {
      const sides = [TEMPLATES[0], TEMPLATES[1]];
      const cards = await Promise.all(
        sides.map(async (t) => {
          const image = await loadImage(t.file);
          const c = document.createElement("canvas");
          c.width = image.naturalWidth;
          c.height = image.naturalHeight;
          const ctx = c.getContext("2d")!;
          const own = t.id === template.id ? fields : buildFields(t, [], values);
          // The photo sits in each side's own box; extra images stay on the form they were placed on.
          const sideImages = images.filter((i) => i.kind === "photo" || t.id === template.id).map((i) => (i.kind === "photo" && t.photo ? { ...i, ...t.photo } : i));
          paint(ctx, image, own, null, false, t.photo || t.id === template.id ? sideImages : sideImages.filter((i) => i.kind !== "photo"));
          return c;
        })
      );
      const gap = 120;
      const out = document.createElement("canvas");
      out.width = Math.max(...cards.map((c) => c.width));
      out.height = cards.reduce((n, c) => n + c.height, 0) + gap;
      const octx = out.getContext("2d")!;
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, out.width, out.height);
      let top = 0;
      cards.forEach((c) => {
        octx.drawImage(c, 0, top);
        top += c.height + gap;
      });
      const who = (values.name || "").trim();
      const file = `Membership ID${who ? ` - ${who}` : ""} (inside and front-back).png`.replace(/[\\/:*?"<>|]/g, "");
      out.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file;
        a.click();
        URL.revokeObjectURL(url);
      }, "image/png");
    } catch {
      setPhotoNote("Could not build the ID. If the stored photo is the cause, upload the photo again.");
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-200";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certificates"
        description="Find the member to fill the form from their record, add a photo, then download the finished ID or certificate to print."
        actions={
          <Button onClick={handleDownload} disabled={!img} className="h-10 gap-2 rounded-xl bg-[#ED1C24] px-5 text-xs font-bold text-white hover:bg-black">
            <Download className="h-4 w-4" /> Download PNG
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel title="Member" description="Search by name, phone or Member ID. Their saved details fill the form; you can still edit any field.">
            <div className="space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search members…" aria-label="Search members" className={cn(inputClass, "pl-9")} />
                {(results.length > 0 || searching) && (
                  <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                    {searching && results.length === 0 && <li className="px-3 py-2 text-xs text-gray-500">Searching…</li>}
                    {results.map((p) => (
                      <li key={p.id}>
                        <button type="button" onClick={() => selectMember(p)} className="block w-full px-3 py-2 text-left hover:bg-gray-50">
                          <span className="block text-sm font-bold text-gray-900">{[p.first_name, p.father_name, p.grandfather_name].filter(Boolean).join(" ")}</span>
                          <span className="block text-xs text-gray-500">{[p.ercs_id, p.phone_number].filter(Boolean).join(" · ") || "No Member ID yet"}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {member && (
                <p className="text-xs text-gray-600">
                  Filled from <b>{[member.first_name, member.father_name].join(" ")}</b>
                  {member.ercs_id ? ` (${member.ercs_id})` : ""}.{" "}
                  {missing.length > 0 ? `${missing.length} detail${missing.length > 1 ? "s are" : " is"} not on their record (marked below).` : "Nothing is missing."}
                </p>
              )}
              <div className="space-y-2 border-t border-gray-100 pt-3">
                <p className="text-xs font-bold text-gray-700">Images</p>
                <p className="text-[11px] text-gray-500">Attach the member photo (it goes in the photo box) or any other picture, then drag or resize it on the preview.</p>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-bold hover:bg-gray-50">
                    <Camera className="h-3.5 w-3.5" /> {photo ? "Retake photo" : "Take photo"}
                    <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => { attachFile(e.target.files?.[0], "photo"); e.target.value = ""; }} />
                  </label>
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-bold hover:bg-gray-50">
                    <Upload className="h-3.5 w-3.5" /> {photo ? "Replace photo" : "Upload photo"}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { attachFile(e.target.files?.[0], "photo"); e.target.value = ""; }} />
                  </label>
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-xs font-bold hover:bg-gray-50">
                    <Plus className="h-3.5 w-3.5" /> Add another image
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => { attachFile(e.target.files?.[0], "extra"); e.target.value = ""; }} />
                  </label>
                </div>
                <p className={cn("text-xs", photo ? "text-green-700" : "text-amber-700")}>{photo ? "Member photo attached." : photoNote || "No member photo attached."}</p>
                {images.length > 0 && (
                  <ul className="space-y-1">
                    {images.map((m) => (
                      <li key={m.id} className={cn("flex items-center justify-between rounded-lg border px-2 py-1 text-xs", selectedId === m.id ? "border-[#ED1C24] bg-red-50" : "border-gray-200")}>
                        <button type="button" onClick={() => setSelectedId(m.id)} className="font-bold text-gray-800">{m.label}</button>
                        <button type="button" onClick={() => removeImage(m.id)} className="text-gray-400 hover:text-red-600" aria-label={`Remove ${m.label}`}><Trash2 className="h-3.5 w-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Button onClick={handleDownloadBoth} disabled={busy} variant="outline" className="h-10 w-full gap-2 rounded-xl text-xs font-bold">
                <Printer className="h-4 w-4" /> {busy ? "Preparing…" : "Download complete ID (inside + front/back)"}
              </Button>
              <p className="text-[11px] text-gray-500">The complete ID uses the Regular ID forms: the inside with the photo, and the front/back cover, in one print-ready image.</p>
            </div>
          </Panel>

          <Panel title="1. Choose a form">
            <div className="grid gap-2" role="radiogroup" aria-label="Certificate form">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={template.id === t.id}
                  onClick={() => chooseTemplate(t)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left transition-colors",
                    template.id === t.id ? "border-[#ED1C24] bg-red-50" : "border-gray-200 hover:bg-gray-50"
                  )}
                >
                  <span className={cn("block text-sm font-bold", template.id === t.id ? "text-[#B5121B]" : "text-gray-900")}>{t.name}</span>
                  <span className="block text-xs text-gray-500">{t.hint}</span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel
            title="2. Fill in the details"
            description="Leave a field empty to keep that line blank."
            actions={
              <button onClick={resetPositions} className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-black" title="Put every field back on its printed line">
                <RotateCcw className="h-3 w-3" /> Reset layout
              </button>
            }
          >
            <div className="space-y-3">
              {fields.map((f) => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="mb-1 flex items-center justify-between text-xs font-bold text-gray-700">
                    {f.label}
                    {f.custom && (
                      <button onClick={() => removeText(f.id)} className="text-gray-400 hover:text-red-600" aria-label={`Remove ${f.label}`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </label>
                  <input
                    id={f.id}
                    value={f.text}
                    onFocus={() => setSelectedId(f.id)}
                    onChange={(e) => update(f.id, { text: e.target.value })}
                    placeholder={f.custom ? "Type any text" : "Leave blank"}
                    className={cn(inputClass, selectedId === f.id && "border-[#ED1C24]", !f.custom && !f.text && missing.includes(f.key) && "border-amber-400")}
                  />
                  {!f.custom && !f.text && missing.includes(f.key) && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                      <AlertCircle className="h-3 w-3" /> Not on the member record. Type it if you know it.
                    </p>
                  )}
                </div>
              ))}
              <button onClick={addText} className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B5121B] hover:underline">
                <Plus className="h-3.5 w-3.5" /> Add extra text
              </button>
            </div>
          </Panel>

          {selectedImage && (
            <Panel title={`Adjust: ${selectedImage.label}`} description="Move and resize the image. You can also drag it on the preview. It is cropped to fit its box.">
              <div className="space-y-4">
                <Slider label="Left to right" value={selectedImage.x} suffix="%" min={0} max={100} step={0.5} onChange={(v) => updateImage(selectedImage.id, { x: v })} />
                <Slider label="Top to bottom" value={selectedImage.y} suffix="%" min={0} max={100} step={0.5} onChange={(v) => updateImage(selectedImage.id, { y: v })} />
                <Slider label="Width" value={selectedImage.w} suffix="%" min={3} max={100} step={0.5} onChange={(v) => updateImage(selectedImage.id, { w: v })} />
                <Slider label="Height" value={selectedImage.h} suffix="%" min={3} max={100} step={0.5} onChange={(v) => updateImage(selectedImage.id, { h: v })} />
              </div>
            </Panel>
          )}

          {selected && (
            <Panel title={`Adjust: ${selected.label}`} description="Fine-tune the selected field. You can also drag it on the preview.">
              <div className="space-y-4">
                <Slider label="Size" value={selected.size} suffix="px" min={20} max={240} onChange={(v) => update(selected.id, { size: v })} />
                <Slider label="Left to right" value={selected.x} suffix="%" min={0} max={100} step={0.5} onChange={(v) => update(selected.id, { x: v })} />
                <Slider label="Top to bottom" value={selected.y} suffix="%" min={0} max={100} step={0.5} onChange={(v) => update(selected.id, { y: v })} />
                <div className="flex items-center gap-3">
                  <label htmlFor="field-color" className="text-xs font-bold text-gray-700">
                    Text color
                  </label>
                  <input
                    id="field-color"
                    type="color"
                    value={selected.color}
                    onChange={(e) => update(selected.id, { color: e.target.value })}
                    className="h-8 w-12 cursor-pointer rounded border border-gray-200 p-0.5"
                  />
                </div>
              </div>
            </Panel>
          )}
        </div>

        <div className="lg:sticky lg:top-4 lg:self-start">
          <Panel
            title="Preview"
            description={
              <span className="inline-flex items-center gap-1.5">
                <Move className="h-3.5 w-3.5" /> Drag any text to move it. The dashed box marks the selected field and does not print.
              </span>
            }
            bodyClassName="bg-gray-50 rounded-xl p-3 sm:p-4"
          >
            {loadError ? (
              <p className="p-10 text-center text-sm text-gray-500">This form image could not be loaded. Check your connection and pick the form again.</p>
            ) : !img ? (
              <p className="p-10 text-center text-sm text-gray-500">Loading form…</p>
            ) : null}
            <canvas
              ref={canvasRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              aria-label={`${template.name} preview`}
              className={cn("mx-auto h-auto max-w-full touch-none bg-white shadow-sm", !img && "hidden")}
              style={{ maxHeight: "78vh" }}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Slider({ label, value, suffix, min, max, step = 1, onChange }: { label: string; value: number; suffix: string; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-xs font-bold text-gray-700">
        {label}
        <span className="tabular-nums text-gray-500">
          {value}
          {suffix}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-[#ED1C24]" />
    </label>
  );
}
