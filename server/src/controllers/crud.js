import mongoose from "mongoose";
import { parse, reorderSchema } from "../utils/validate.js";

function reserialize(body) {
  const out = { ...body };
  for (const key of Object.keys(out)) {
    if (out[key] === "") delete out[key];
  }
  return out;
}

export function makeCrud(
  Model,
  schema,
  { orderBy = { order: 1, createdAt: -1 } } = {},
) {
  async function list(req, res) {
    const docs = await Model.find().sort(orderBy);
    res.json(docs);
  }

  async function getOne(req, res) {
    const doc = await Model.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  }

  async function create(req, res) {
    const data = parse(schema, req.body);
    if (data.order === undefined || data.order === 0) {
      data.order = (await Model.countDocuments()) + 1;
    }
    const doc = await Model.create(reserialize(data));
    res.status(201).json(doc);
  }

  async function update(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid id" });
    }
    const existing = await Model.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: "Not found" });
    const data = parse(schema, { ...existing.toObject(), ...req.body });
    Object.assign(existing, reserialize(data));
    await existing.save();
    res.json(existing);
  }

  async function remove(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid id" });
    }
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  }

  async function reorder(req, res) {
    const { ids } = parse(reorderSchema, req.body);
    const ops = ids.map((id, i) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order: i + 1 } } },
    }));
    await Model.bulkWrite(ops);
    const docs = await Model.find().sort(orderBy);
    res.json(docs);
  }

  return { list, getOne, create, update, remove, reorder };
}
