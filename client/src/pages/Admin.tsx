import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  FileText,
  FolderKanban,
  ImagePlus,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  Star,
  Sun,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import {
  BrandText,
  Field,
  Modal,
  StatusBadge,
  TechBadge,
  inputCls,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { usePortfolio } from "../context/DataContext";
import { api } from "../lib/api";
import type { ContactMessage, Profile, Project, Skill } from "../lib/types";
import { cn } from "../utils/cn";
import { normalizeExternalUrl, resolveAssetUrl } from "../utils/url";

type Tab = "overview" | "projects" | "skills" | "profile" | "messages";

const TABS: { id: Tab; label: string; Icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "projects", label: "Projects", Icon: FolderKanban },
  { id: "skills", label: "Skills", Icon: Settings },
  { id: "profile", label: "Profile", Icon: User },
  { id: "messages", label: "Messages", Icon: Inbox },
];

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900",
        className,
      )}
    >
      {children}
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "rounded-lg p-2 transition",
        danger
          ? "text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
          : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
      )}
    >
      {children}
    </button>
  );
}

// ─── Project Form ─────────────────────────────────────────────────────────────
function ProjectForm({
  initial,
  onSaved,
  onClose,
}: {
  initial?: Project;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    technologies: (initial?.technologies ?? []).join(", "),
    githubUrl: initial?.githubUrl ?? "",
    demoUrl: initial?.demoUrl ?? "",
    coverImageUrl: initial?.coverImageUrl ?? "",
    images: initial?.images ?? [],
    category: initial?.category ?? "Web App",
    status: (initial?.status ?? "In Progress") as Project["status"],
    featured: initial?.featured ?? false,
  });
  const [newImageUrl, setNewImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const set =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next.coverImageUrl;
      return next;
    });
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      setForm((f) => ({ ...f, coverImageUrl: url }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        coverImageUrl: err instanceof Error ? err.message : "Upload failed",
      }));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const onGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next.images;
      return next;
    });
    setUploadingGallery(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const { url } = await api.uploadImage(file);
        uploaded.push(url);
      }
      setForm((f) => ({
        ...f,
        images: [...f.images, ...uploaded].slice(0, 20),
      }));
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        images: err instanceof Error ? err.message : "Upload failed",
      }));
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  };

  const addGalleryUrl = () => {
    const url = newImageUrl.trim();
    if (!url) return;
    setForm((f) => ({
      ...f,
      images: f.images.includes(url) ? f.images : [...f.images, url].slice(0, 20),
    }));
    setNewImageUrl("");
  };

  const removeGalleryImage = (idx: number) => {
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== idx),
    }));
  };

  const save = async () => {
    setErrors({});
    setBusy(true);
    try {
      const payload: Partial<Project> = {
        ...form,
        technologies: form.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      if (initial) await api.updateProject(initial._id, payload);
      else await api.createProject(payload);
      onSaved();
      onClose();
    } catch (err) {
      setErrors({
        _general: err instanceof Error ? err.message : "Save failed",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" error={errors.title}>
          <input
            className={inputCls}
            value={form.title}
            onChange={set("title")}
            placeholder="My awesome project"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <input
              className={inputCls}
              value={form.category}
              onChange={set("category")}
              placeholder="Web App"
            />
          </Field>
          <Field label="Status">
            <select
              className={inputCls}
              value={form.status}
              onChange={set("status")}
            >
              {(["Completed", "In Progress", "Planned"] as const).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
      </div>
      <Field label="Short description" error={errors.description}>
        <textarea
          rows={3}
          className={inputCls}
          value={form.description}
          onChange={set("description")}
        />
      </Field>
      <Field label="Technologies (comma separated)">
        <input
          className={inputCls}
          value={form.technologies}
          onChange={set("technologies")}
          placeholder="React, Node.js, MongoDB"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="GitHub URL">
          <input
            className={inputCls}
            value={form.githubUrl}
            onChange={set("githubUrl")}
            placeholder="https://github.com/…"
          />
        </Field>
        <Field label="Live demo URL (optional)">
          <input
            className={inputCls}
            value={form.demoUrl}
            onChange={set("demoUrl")}
            placeholder="https://…"
          />
        </Field>
      </div>
      <Field label="Cover image" error={errors.coverImageUrl}>
        <div className="flex gap-3">
          <input
            className={cn(inputCls, "font-mono text-xs")}
            value={form.coverImageUrl}
            onChange={set("coverImageUrl")}
            placeholder="https://… or upload →"
          />
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}{" "}
            Upload
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFile}
            />
          </label>
        </div>
        {form.coverImageUrl && (
          <img
            src={resolveAssetUrl(form.coverImageUrl)}
            alt=""
            className="mt-2 h-28 w-full rounded-lg border object-cover dark:border-zinc-700"
          />
        )}
      </Field>
      <Field label="Additional preview images (optional)" error={errors.images}>
        <div className="flex gap-3">
          <input
            className={cn(inputCls, "font-mono text-xs")}
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addGalleryUrl();
              }
            }}
            placeholder="https://… paste URL and click Add"
          />
          <button
            type="button"
            onClick={addGalleryUrl}
            className="shrink-0 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Add
          </button>
          <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800">
            {uploadingGallery ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}{" "}
            Upload
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onGalleryFiles}
            />
          </label>
        </div>
        {form.images.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {form.images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="group relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700"
              >
                <img
                  src={resolveAssetUrl(url)}
                  alt={`Preview ${idx + 1}`}
                  className="h-20 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(idx)}
                  aria-label="Remove image"
                  className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950/75 text-white opacity-90 transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </Field>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(e) =>
            setForm((f) => ({ ...f, featured: e.target.checked }))
          }
          className="h-4 w-4 accent-amber-500"
        />
        <Star className="h-4 w-4 text-amber-500" /> Featured project
      </label>
      {errors._general && (
        <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {errors._general}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-2">
        <button
          onClick={onClose}
          className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
        <button
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}{" "}
          {initial ? "Save changes" : "Add project"}
        </button>
      </div>
    </div>
  );
}

// ─── Skills Manager ───────────────────────────────────────────────────────────
function SkillsManager({ onChanged }: { onChanged: () => void }) {
  const { skills, refresh } = usePortfolio();

  // Derive unique categories from live data
  const categories = useMemo(
    () => Array.from(new Set(skills.map((s) => s.category))).sort(),
    [skills],
  );
  const grouped = useMemo(() => {
    const g: Record<string, Skill[]> = {};
    for (const s of skills) {
      if (!g[s.category]) g[s.category] = [];
      g[s.category].push(s);
    }
    return g;
  }, [skills]);

  const [newCat, setNewCat] = useState("");
  const [newSkill, setNewSkill] = useState({ category: "", name: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Keep newSkill.category in sync when categories change
  useEffect(() => {
    if (categories.length && !newSkill.category)
      setNewSkill((s) => ({ ...s, category: categories[0] }));
  }, [categories]);

  const addCategory = async () => {
    const cat = newCat.trim();
    if (!cat) return;
    setError("");
    setBusy(true);
    try {
      // Create a placeholder skill to materialise the category, then immediately mark it so user can rename
      await api.createSkill({ category: cat, name: "New skill" });
      setNewCat("");
      await refresh();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const renameCategory = async (oldCat: string, newName: string) => {
    if (!newName.trim() || newName === oldCat) return;
    setBusy(true);
    try {
      // Rename every skill in this category
      const toRename = grouped[oldCat] ?? [];
      await Promise.all(
        toRename.map((s) =>
          api.updateSkill(s._id, { category: newName.trim() }),
        ),
      );
      await refresh();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (cat: string) => {
    setBusy(true);
    try {
      const toDelete = grouped[cat] ?? [];
      await Promise.all(toDelete.map((s) => api.deleteSkill(s._id)));
      await refresh();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const addSkill = async () => {
    if (!newSkill.name.trim() || !newSkill.category) return;
    setError("");
    setBusy(true);
    try {
      await api.createSkill({
        category: newSkill.category,
        name: newSkill.name.trim(),
      });
      setNewSkill((s) => ({ ...s, name: "" }));
      await refresh();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const deleteSkill = async (id: string) => {
    try {
      await api.deleteSkill(id);
      await refresh();
      onChanged();
    } catch {
      /* silent */
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
        Skills ({skills.length})
      </h2>

      {/* Add category */}
      <Card>
        <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-100">
          Add category
        </h3>
        <div className="flex gap-3">
          <input
            className={inputCls}
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="e.g. DevOps"
            onKeyDown={(e) => e.key === "Enter" && addCategory()}
          />
          <button
            onClick={addCategory}
            disabled={busy || !newCat.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-amber-400 dark:text-zinc-950"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}{" "}
            Add category
          </button>
        </div>
        {error && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
      </Card>

      {/* Add skill */}
      <Card>
        <h3 className="mb-3 font-semibold text-zinc-900 dark:text-zinc-100">
          Add skill
        </h3>
        <div className="flex gap-3">
          <select
            className={cn(inputCls, "shrink-0 w-48")}
            value={newSkill.category}
            onChange={(e) =>
              setNewSkill((s) => ({ ...s, category: e.target.value }))
            }
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            className={inputCls}
            value={newSkill.name}
            placeholder="e.g. Redis"
            onChange={(e) =>
              setNewSkill((s) => ({ ...s, name: e.target.value }))
            }
            onKeyDown={(e) => e.key === "Enter" && addSkill()}
          />
          <button
            onClick={addSkill}
            disabled={busy || !newSkill.name.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-amber-400 dark:text-zinc-950"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}{" "}
            Add
          </button>
        </div>
      </Card>

      {/* Category cards */}
      {categories.map((cat) => (
        <CategoryCard
          key={cat}
          cat={cat}
          skills={grouped[cat] ?? []}
          onRename={(n) => renameCategory(cat, n)}
          onDeleteCat={() => deleteCategory(cat)}
          onDeleteSkill={deleteSkill}
        />
      ))}
      {categories.length === 0 && (
        <Card>
          <p className="py-6 text-center text-sm text-zinc-400">
            No skills yet. Add a category first.
          </p>
        </Card>
      )}
    </div>
  );
}

function CategoryCard({
  cat,
  skills,
  onRename,
  onDeleteCat,
  onDeleteSkill,
}: {
  cat: string;
  skills: Skill[];
  onRename: (n: string) => void;
  onDeleteCat: () => void;
  onDeleteSkill: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(cat);

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-3">
        {editing ? (
          <div className="flex flex-1 gap-2">
            <input
              className={cn(inputCls, "h-8 py-1 text-sm")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  onRename(name);
                  setEditing(false);
                }
                if (e.key === "Escape") setEditing(false);
              }}
              autoFocus
            />
            <button
              onClick={() => {
                onRename(name);
                setEditing(false);
              }}
              className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-white"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded-lg bg-zinc-200 px-3 py-1 text-xs font-semibold dark:bg-zinc-700"
            >
              Cancel
            </button>
          </div>
        ) : (
          <p className="font-bold text-zinc-900 dark:text-zinc-50">{cat}</p>
        )}
        <div className="flex shrink-0">
          <IconBtn label="Rename category" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="Delete category" danger onClick={onDeleteCat}>
            <Trash2 className="h-4 w-4" />
          </IconBtn>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <span
            key={s._id}
            className="group inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[13px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          >
            {s.name}
            <button
              onClick={() => onDeleteSkill(s._id)}
              className="ml-1 text-zinc-300 opacity-0 transition group-hover:opacity-100 hover:text-red-500 dark:text-zinc-600"
              title={`Remove ${s.name}`}
            >
              ×
            </button>
          </span>
        ))}
        {skills.length === 0 && (
          <p className="text-xs text-zinc-400">
            No skills in this category yet.
          </p>
        )}
      </div>
    </Card>
  );
}

// ─── Profile Manager ──────────────────────────────────────────────────────────
function ProfileManager({ onChanged }: { onChanged: () => void }) {
  const { profile, refresh } = usePortfolio();
  const [form, setForm] = useState<Partial<Profile>>(profile ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [cvError, setCvError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => (Object.keys(prev).length === 0 ? profile : prev));
  }, [profile]);

  const set =
    (k: keyof Profile) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  const setSocial =
    (k: keyof Profile["socials"]) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({
        ...f,
        socials: {
          ...(f.socials ?? {}),
          [k]: e.target.value,
        } as Profile["socials"],
      }));

  const onPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    setError("");
    setUploading(true);
    try {
      const { url } = await api.uploadImage(file);
      await api.updateProfile({ photoUrl: url });
      setForm((f) => ({ ...f, photoUrl: url }));
      await refresh();
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const onCvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvError("");
    setError("");
    setUploadingCv(true);
    try {
      const { url } = await api.uploadCv(file);
      await api.updateProfile({ cvUrl: url });
      setForm((f) => ({ ...f, cvUrl: url }));
      await refresh();
    } catch (err) {
      setCvError(err instanceof Error ? err.message : "CV upload failed");
    } finally {
      setUploadingCv(false);
      e.target.value = "";
    }
  };

  const save = async () => {
    setError("");
    setBusy(true);
    try {
      const payload: Partial<Profile> = {
        ...form,
        socials: {
          github: normalizeExternalUrl(form.socials?.github, "github"),
          linkedin: normalizeExternalUrl(form.socials?.linkedin, "linkedin"),
          telegram: normalizeExternalUrl(form.socials?.telegram, "telegram"),
          email: (form.socials?.email ?? "").trim(),
        },
      };
      await api.updateProfile(payload);
      await refresh();
      onChanged();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
        Profile
      </h2>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          Basic info
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input
              className={inputCls}
              value={form.name ?? ""}
              onChange={set("name")}
            />
          </Field>
          <Field label="Title">
            <input
              className={inputCls}
              value={form.title ?? ""}
              onChange={set("title")}
            />
          </Field>
          <Field label="Location">
            <input
              className={inputCls}
              value={form.location ?? ""}
              onChange={set("location")}
              placeholder="Bahir Dar, Ethiopia"
            />
          </Field>
          <Field label="Availability">
            <input
              className={inputCls}
              value={form.availability ?? ""}
              onChange={set("availability")}
            />
          </Field>
          <Field label="GitHub username">
            <input
              className={inputCls}
              value={form.githubUsername ?? ""}
              onChange={set("githubUsername")}
            />
          </Field>
        </div>
        <div className="mt-4 space-y-4">
          <Field label="Hero intro (1–2 sentences shown below your name)">
            <textarea
              rows={2}
              className={inputCls}
              value={form.heroIntro ?? ""}
              onChange={set("heroIntro")}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          CV / Resume (PDF)
        </h3>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Field
              label="CV file URL"
              hint="Upload a PDF below or paste a URL."
              error={cvError}
            >
              <input
                className={cn(inputCls, "font-mono text-xs")}
                value={form.cvUrl ?? ""}
                onChange={set("cvUrl")}
                placeholder="/cv/cv-….pdf"
              />
            </Field>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
              {uploadingCv ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload CV
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={onCvFile}
              />
            </label>
            {form.cvUrl && (
              <a
                href={resolveAssetUrl(form.cvUrl)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-sm font-semibold text-amber-600 hover:bg-amber-500/20 dark:border-amber-500/30 dark:text-amber-400"
              >
                <FileText className="h-4 w-4" /> Preview
              </a>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          Photo
        </h3>
        <div className="flex items-center gap-4">
          {form.photoUrl ? (
            <img
              src={resolveAssetUrl(form.photoUrl)}
              alt="Profile"
              className="h-20 w-20 rounded-xl object-cover border border-zinc-200 dark:border-zinc-700"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <User className="h-8 w-8 text-zinc-400" />
            </div>
          )}
          <div className="space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800">
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}{" "}
              Upload photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPhotoFile}
              />
            </label>
            <Field label="Or paste URL" error={photoError}>
              <input
                className={inputCls}
                value={form.photoUrl ?? ""}
                onChange={set("photoUrl")}
                placeholder="https://…"
              />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          Social links
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="GitHub">
            <input
              className={inputCls}
              value={form.socials?.github ?? ""}
              onChange={setSocial("github")}
              placeholder="https://github.com/…"
            />
          </Field>
          <Field label="LinkedIn">
            <input
              className={inputCls}
              value={form.socials?.linkedin ?? ""}
              onChange={setSocial("linkedin")}
              placeholder="https://linkedin.com/in/…"
            />
          </Field>
          <Field label="Telegram">
            <input
              className={inputCls}
              value={form.socials?.telegram ?? ""}
              onChange={setSocial("telegram")}
              placeholder="https://t.me/…"
            />
          </Field>
          <Field label="Email">
            <input
              className={inputCls}
              value={form.socials?.email ?? ""}
              onChange={setSocial("email")}
              placeholder="you@example.com"
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          Section descriptions
        </h3>
        <div className="space-y-4">
          <Field label="Projects description">
            <textarea
              rows={2}
              className={inputCls}
              value={form.projectsDescription ?? ""}
              onChange={set("projectsDescription")}
              placeholder="A selection of full-stack work…"
            />
          </Field>
          <Field label="Skills description">
            <textarea
              rows={2}
              className={inputCls}
              value={form.skillsDescription ?? ""}
              onChange={set("skillsDescription")}
              placeholder="Technologies I reach for…"
            />
          </Field>
        </div>
      </Card>

      <Card>
        <h3 className="mb-4 font-semibold text-zinc-900 dark:text-zinc-100">
          Footer message
        </h3>
        <Field label="Footer message">
          <input
            className={inputCls}
            value={form.footerMessage ?? ""}
            onChange={set("footerMessage")}
            placeholder="Thanks for visiting…"
          />
        </Field>
      </Card>

      {error && (
        <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <button
        onClick={save}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : saved ? (
          <Check className="h-4 w-4" />
        ) : null}
        {saved ? "Saved!" : "Save profile"}
      </button>
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Admin() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { profile, projects, skills, refresh } = usePortfolio();
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>("overview");
  const [modal, setModal] = useState<ReactNode | null>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    action: () => Promise<void>;
  } | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [toast, setToast] = useState("");
  const [overview, setOverview] = useState<{
    projects: number;
    skills: number;
    messages: number;
    unreadMessages: number;
  } | null>(null);

  useEffect(() => {
    if (tab === "messages" || tab === "overview") {
      api
        .getMessages()
        .then(setMessages)
        .catch(() => {});
    }
    if (tab === "overview") {
      api
        .getDashboard()
        .then(setOverview)
        .catch(() => {});
    }
  }, [tab]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };
  const openModal = (title: string, node: ReactNode) => {
    setModalTitle(title);
    setModal(node);
  };
  const closeModal = () => setModal(null);

  const doDelete = async () => {
    if (!confirmDelete) return;
    await confirmDelete.action();
    setConfirmDelete(null);
    await refresh();
    notify("Deleted");
  };

  const moveProject = async (index: number, dir: -1 | 1) => {
    const next = [...projects];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    await api.reorderProjects(next.map((p) => p._id));
    await refresh();
  };

  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
              <BrandText brandName={profile?.brandName} /> / dashboard
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-zinc-600 hover:bg-zinc-100 sm:inline-flex dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <Eye className="h-3.5 w-3.5" /> View site
            </Link>
            <button
              onClick={toggle}
              className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <button
              onClick={async () => {
                await logout();
                navigate("/");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold text-red-600 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <nav className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition",
                    tab === id
                      ? "bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950"
                      : "text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-zinc-800",
                  )}
                >
                  <Icon className="h-4 w-4" /> {label}
                  {id === "messages" && unread > 0 && (
                    <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <div className="mt-4 hidden rounded-xl border border-zinc-200 bg-white p-4 lg:block dark:border-zinc-800 dark:bg-zinc-900">
              <p className="font-mono text-[11px] text-zinc-400">
                signed in as
              </p>
              <p className="truncate font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {user?.email}
              </p>
            </div>
          </aside>

          <main className="min-w-0">
            {/* Overview */}
            {tab === "overview" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    {
                      label: "Projects",
                      value: overview?.projects ?? projects.length,
                    },
                    {
                      label: "Skills",
                      value: overview?.skills ?? skills.length,
                    },
                    {
                      label: "Messages",
                      value: overview?.messages ?? messages.length,
                      badge: overview?.unreadMessages ?? unread,
                    },
                  ].map((s) => (
                    <Card key={s.label}>
                      <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                        {s.label}
                      </p>
                      <p className="mt-1 text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">
                        {s.value}
                      </p>
                      {s.badge != null && s.badge > 0 && (
                        <p className="mt-0.5 font-mono text-xs text-amber-600 dark:text-amber-400">
                          {s.badge} unread
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
                <Card>
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-zinc-900 dark:text-zinc-50">
                      Recent inquiries
                    </h2>
                    <button
                      onClick={() => setTab("messages")}
                      className="text-[13px] font-semibold text-amber-600 hover:underline dark:text-amber-400"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {messages.slice(0, 3).map((m) => (
                      <div
                        key={m._id}
                        className="flex items-center justify-between rounded-lg bg-zinc-50 px-4 py-2.5 text-sm dark:bg-zinc-800/50"
                      >
                        <span className="truncate font-medium text-zinc-700 dark:text-zinc-200">
                          <b>{m.name}</b> — {m.subject}
                        </span>
                        {!m.read && (
                          <span className="ml-2 shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            new
                          </span>
                        )}
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <p className="py-4 text-center text-sm text-zinc-400">
                        No messages yet.
                      </p>
                    )}
                  </div>
                </Card>
                <Card>
                  <h2 className="font-bold text-zinc-900 dark:text-zinc-50">
                    Quick actions
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        openModal(
                          "Add project",
                          <ProjectForm
                            onSaved={async () => {
                              await refresh();
                              notify("Project added");
                            }}
                            onClose={closeModal}
                          />,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-[13px] font-semibold text-white dark:bg-amber-400 dark:text-zinc-950"
                    >
                      <Plus className="h-4 w-4" /> New project
                    </button>
                    <button
                      onClick={async () => {
                        await refresh();
                        notify("Data refreshed");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-[13px] font-semibold text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
                    >
                      <RefreshCw className="h-4 w-4" /> Refresh data
                    </button>
                  </div>
                </Card>
              </div>
            )}

            {/* Projects */}
            {tab === "projects" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    Projects ({projects.length})
                  </h2>
                  <button
                    onClick={() =>
                      openModal(
                        "Add project",
                        <ProjectForm
                          onSaved={async () => {
                            await refresh();
                            notify("Project added");
                          }}
                          onClose={closeModal}
                        />,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-[13px] font-semibold text-white dark:bg-emerald-400 dark:text-zinc-950"
                  >
                    <Plus className="h-4 w-4" /> Add project
                  </button>
                </div>
                {projects.map((p, i) => (
                  <Card key={p._id} className="flex flex-col gap-4 sm:flex-row">
                    {p.coverImageUrl ? (
                      <img
                        src={resolveAssetUrl(p.coverImageUrl)}
                        alt=""
                        className="h-28 w-full shrink-0 rounded-lg border object-cover sm:w-44 dark:border-zinc-700"
                      />
                    ) : (
                      <div className="flex h-28 w-full shrink-0 items-center justify-center rounded-lg bg-zinc-100 sm:w-44 dark:bg-zinc-800">
                        <span className="text-2xl font-bold text-zinc-300">
                          {p.title.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-zinc-900 dark:text-zinc-50">
                          {p.title}
                        </h3>
                        {p.featured && (
                          <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-400" />
                        )}
                        <StatusBadge status={p.status} />
                        <span className="font-mono text-[11px] text-zinc-400">
                          {p.category}
                        </span>
                        {(p.images?.length ?? 0) > 0 && (
                          <span className="font-mono text-[11px] text-zinc-400">
                            +{p.images.length} image{p.images.length === 1 ? "" : "s"}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                        {p.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 6).map((t) => (
                          <TechBadge key={t} label={t} />
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5 sm:flex-col sm:justify-center">
                      <IconBtn
                        label="Move up"
                        onClick={() => moveProject(i, -1)}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        label="Move down"
                        onClick={() => moveProject(i, 1)}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        label="Toggle featured"
                        onClick={async () => {
                          await api.updateProject(p._id, {
                            featured: !p.featured,
                          });
                          await refresh();
                        }}
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            p.featured && "fill-amber-300 text-amber-400",
                          )}
                        />
                      </IconBtn>
                      <IconBtn
                        label="Edit"
                        onClick={() =>
                          openModal(
                            "Edit project",
                            <ProjectForm
                              initial={p}
                              onSaved={async () => {
                                await refresh();
                                notify("Updated");
                              }}
                              onClose={closeModal}
                            />,
                          )
                        }
                      >
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                      <IconBtn
                        label="Delete"
                        danger
                        onClick={() =>
                          setConfirmDelete({
                            title: `Delete "${p.title}"?`,
                            action: () => api.deleteProject(p._id),
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </Card>
                ))}
                {projects.length === 0 && (
                  <Card>
                    <p className="py-6 text-center text-sm text-zinc-400">
                      No projects yet.
                    </p>
                  </Card>
                )}
              </div>
            )}

            {/* Skills */}
            {tab === "skills" && (
              <SkillsManager onChanged={() => notify("Skills updated")} />
            )}

            {/* Profile */}
            {tab === "profile" && (
              <ProfileManager onChanged={() => notify("Profile saved")} />
            )}

            {/* Messages */}
            {tab === "messages" && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  Inbox ({messages.length})
                </h2>
                {messages.map((m) => (
                  <Card
                    key={m._id}
                    className={cn(!m.read && "border-amber-500/30")}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-zinc-900 dark:text-zinc-50">
                          {m.subject}
                        </p>
                        <p className="font-mono text-xs text-zinc-500">
                          {m.name} · {m.email} ·{" "}
                          {new Date(m.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={async () => {
                            await api.markMessageRead(m._id);
                            setMessages(await api.getMessages());
                          }}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          {m.read ? "Mark unread" : "Mark read"}
                        </button>
                        <IconBtn
                          label="Delete"
                          danger
                          onClick={() =>
                            setConfirmDelete({
                              title: "Delete this message?",
                              action: async () => {
                                await api.deleteMessage(m._id);
                                setMessages(await api.getMessages());
                              },
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </IconBtn>
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
                      {m.message}
                    </p>
                    <a
                      href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                      className="mt-2 inline-block text-[13px] font-semibold text-amber-600 hover:underline dark:text-amber-400"
                    >
                      Reply via email →
                    </a>
                  </Card>
                ))}
                {messages.length === 0 && (
                  <Card>
                    <p className="py-6 text-center text-sm text-zinc-400">
                      Inbox zero.
                    </p>
                  </Card>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      <Modal open={modal !== null} onClose={closeModal} title={modalTitle} wide>
        {modal}
      </Modal>
      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Are you sure?"
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {confirmDelete?.title} This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={() => setConfirmDelete(null)}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            onClick={doDelete}
            className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-500"
          >
            Delete
          </button>
        </div>
      </Modal>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-90 flex -translate-x-1/2 items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xl dark:bg-amber-400 dark:text-zinc-950">
          <Check className="h-4 w-4" /> {toast}
        </div>
      )}
    </div>
  );
}
