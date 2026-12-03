import Message from "../models/Message.js";
import { parse, messageSchema } from "../utils/validate.js";

export async function submit(req, res) {
  if (req.body.company) {
    // honeypot filled — silently accept, store nothing
    return res.status(201).json({ ok: true });
  }
  const data = parse(messageSchema, req.body);
  const msg = await Message.create({
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message,
  });
  res.status(201).json({ ok: true, id: msg._id });
}

export async function list(req, res) {
  const docs = await Message.find().sort({ createdAt: -1 }).limit(500);
  const unread = docs.filter((d) => !d.read).length;
  res.json({ messages: docs, unread });
}

export async function markRead(req, res) {
  const doc = await Message.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true },
  );
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
}

export async function remove(req, res) {
  const doc = await Message.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json({ ok: true });
}
