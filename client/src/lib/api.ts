/**
 * REST API client — talks to the Express/MongoDB server.
 * Auth is handled via HttpOnly session cookie (no tokens in JS).
 * All requests go to /api/* which Vite proxies to the server in dev.
 */
import type {
  ContactMessage,
  DashboardOverview,
  Profile,
  Project,
  Skill,
} from "./types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const body = await res.json();
      message = body.error ?? body.message ?? message;
    } catch {
      /* ignore */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function json(body: unknown): RequestInit {
  return { body: JSON.stringify(body) };
}

async function uploadMultipart(
  endpoint: string,
  field: string,
  file: File,
): Promise<{ url: string }> {
  const form = new FormData();
  form.append(field, file);
  const res = await fetch(`/api${endpoint}`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body.error ?? "Upload failed", res.status);
  }
  return res.json();
}

export const api = {
  // Auth
  async getAuthMode(): Promise<{ google: boolean }> {
    return request("/auth/mode");
  },
  async login(email: string, password: string): Promise<{ ok: boolean }> {
    return request("/auth/login", {
      method: "POST",
      ...json({ email, password }),
    });
  },
  async logout(): Promise<void> {
    await request("/auth/logout", { method: "POST" });
  },
  async getMe(): Promise<{ email: string; google: boolean }> {
    return request("/auth/me");
  },

  // Public reads
  async getProfile(): Promise<Profile> {
    return request("/profile");
  },
  async getProjects(): Promise<Project[]> {
    return request("/projects");
  },
  async getSkills(): Promise<Skill[]> {
    return request("/skills");
  },

  // Contact
  async submitContact(input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ ok: boolean }> {
    return request("/messages", { method: "POST", ...json(input) });
  },

  // Admin: Overview
  async getDashboard(): Promise<DashboardOverview> {
    return request("/admin/overview");
  },

  // Admin: Profile
  async updateProfile(patch: Partial<Profile>): Promise<Profile> {
    return request("/admin/profile", { method: "PUT", ...json(patch) });
  },

  // Admin: Projects
  async getAdminProjects(): Promise<Project[]> {
    return request("/admin/projects");
  },
  async createProject(data: Partial<Project>): Promise<Project> {
    return request("/admin/projects", { method: "POST", ...json(data) });
  },
  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    return request(`/admin/projects/${id}`, { method: "PUT", ...json(data) });
  },
  async deleteProject(id: string): Promise<void> {
    return request(`/admin/projects/${id}`, { method: "DELETE" });
  },
  async reorderProjects(ids: string[]): Promise<Project[]> {
    return request("/admin/projects/reorder", {
      method: "PUT",
      ...json({ ids }),
    });
  },

  // Admin: Skills
  async getAdminSkills(): Promise<Skill[]> {
    return request("/admin/skills");
  },
  async createSkill(data: Partial<Skill>): Promise<Skill> {
    return request("/admin/skills", { method: "POST", ...json(data) });
  },
  async updateSkill(id: string, data: Partial<Skill>): Promise<Skill> {
    return request(`/admin/skills/${id}`, { method: "PUT", ...json(data) });
  },
  async deleteSkill(id: string): Promise<void> {
    return request(`/admin/skills/${id}`, { method: "DELETE" });
  },

  // Admin: Messages
  async getMessages(): Promise<ContactMessage[]> {
    const res = await request<
      ContactMessage[] | { messages: ContactMessage[] }
    >("/admin/messages");
    return Array.isArray(res) ? res : (res.messages ?? []);
  },
  async markMessageRead(id: string): Promise<void> {
    return request(`/admin/messages/${id}/read`, { method: "PATCH" });
  },
  async deleteMessage(id: string): Promise<void> {
    return request(`/admin/messages/${id}`, { method: "DELETE" });
  },

  // Admin: Uploads
  uploadImage(file: File): Promise<{ url: string }> {
    return uploadMultipart("/admin/upload", "image", file);
  },
  uploadCv(file: File): Promise<{ url: string }> {
    return uploadMultipart("/admin/upload-cv", "cv", file);
  },
};
