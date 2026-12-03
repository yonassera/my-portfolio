import Message from "../models/Message.js";
import Profile from "../models/Profile.js";
import { parse, messageSchema } from "../utils/validate.js";
import { sendContactEmail } from "../utils/mailer.js";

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

  // Deliver to owner's email (non-blocking for DB persistence, but logged if it fails)
  try {
    const profile = await Profile.getSingleton();
    const targetEmail = profile?.socials?.email || undefined;
    await sendContactEmail(data, targetEmail);
  } catch (err) {
    console.error("[mailer] Failed to send contact email:", err.message);
  }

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
