import { Router } from "express";
import rateLimit from "express-rate-limit";
import multer from "multer";

import Project from "../models/Project.js";
import Skill from "../models/Skill.js";

import { makeCrud } from "../controllers/crud.js";
import * as auth from "../controllers/auth.js";
import * as messages from "../controllers/messages.js";
import * as profile from "../controllers/profile.js";
import * as dashboard from "../controllers/dashboard.js";
import { uploadImage, uploadCv } from "../controllers/upload.js";
import { requireAdmin } from "../middleware/auth.js";
import { projectSchema, skillSchema } from "../utils/validate.js";
import { wrap } from "../utils/wrap.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const projectCrud = makeCrud(Project, projectSchema);
const skillCrud = makeCrud(Skill, skillSchema);

const W = wrap;

// ---------- Auth ----------
router.get("/auth/google", W(auth.googleAuth));
router.get("/auth/google/callback", W(auth.googleCallback));
router.post(
  "/auth/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 10 }),
  auth.login,
);
router.post("/auth/logout", auth.logout);
router.get("/auth/mode", auth.mode);
router.get("/auth/me", requireAdmin, auth.me);

// ---------- Public (read-only) ----------
router.get("/profile", W(profile.get));
router.get("/projects", W(projectCrud.list));
router.get("/skills", W(skillCrud.list));

// ---------- Contact ----------
router.post(
  "/messages",
  rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { error: "Too many messages, try again later" },
  }),
  W(messages.submit),
);

// ---------- Admin (protected) ----------
router.use("/admin", requireAdmin);

router.get("/admin/overview", W(dashboard.overview));

router.get("/admin/profile", W(profile.get));
router.put("/admin/profile", W(profile.update));

router.get("/admin/projects", W(projectCrud.list));
router.post("/admin/projects", W(projectCrud.create));
router.put("/admin/projects/reorder", W(projectCrud.reorder));
router.get("/admin/projects/:id", W(projectCrud.getOne));
router.put("/admin/projects/:id", W(projectCrud.update));
router.delete("/admin/projects/:id", W(projectCrud.remove));

router.get("/admin/skills", W(skillCrud.list));
router.post("/admin/skills", W(skillCrud.create));
router.put("/admin/skills/reorder", W(skillCrud.reorder));
router.get("/admin/skills/:id", W(skillCrud.getOne));
router.put("/admin/skills/:id", W(skillCrud.update));
router.delete("/admin/skills/:id", W(skillCrud.remove));

router.get("/admin/messages", W(messages.list));
router.patch("/admin/messages/:id/read", W(messages.markRead));
router.delete("/admin/messages/:id", W(messages.remove));

router.post("/admin/upload", upload.single("image"), W(uploadImage));
router.post("/admin/upload-cv", upload.single("cv"), W(uploadCv));

export default router;
