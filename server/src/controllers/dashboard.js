import Project from "../models/Project.js";
import Skill from "../models/Skill.js";
import Message from "../models/Message.js";

export async function overview(req, res) {
  const [projects, skills, unreadMessages, totalMessages] = await Promise.all([
    Project.countDocuments(),
    Skill.countDocuments(),
    Message.countDocuments({ read: false }),
    Message.countDocuments(),
  ]);
  res.json({ projects, skills, messages: totalMessages, unreadMessages });
}
