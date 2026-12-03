import Profile from '../models/Profile.js';
import { parse, profileSchema } from '../utils/validate.js';

export async function get(req, res) {
  const profile = await Profile.getSingleton();
  res.json(profile);
}

export async function update(req, res) {
  const profile = await Profile.getSingleton();
  const data = parse(profileSchema, { ...profile.toObject(), ...req.body });
  Object.assign(profile, data);
  await profile.save();
  res.json(profile);
}
