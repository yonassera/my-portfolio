import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { saveFile } from '../utils/storage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = path.resolve(__dirname, '../../public/images');
const CV_DIR = path.resolve(__dirname, '../../public/cv');

const IMAGE_EXT_WHITELIST = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export async function uploadImage(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  const ext = IMAGE_EXT_WHITELIST[req.file.mimetype];
  if (!ext) {
    return res.status(400).json({ error: 'Only JPEG, PNG, WebP or GIF images are allowed' });
  }
  if (req.file.size > 5 * 1024 * 1024) {
    return res.status(413).json({ error: 'Image must be under 5 MB' });
  }
  const filename = `${randomUUID()}${ext}`;
  const result = await saveFile(req.file.buffer, filename, 'image', 'images');
  if (!result.public) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
    fs.writeFileSync(path.join(IMAGES_DIR, filename), req.file.buffer);
  }
  res.status(201).json({ url: result.url });
}

export async function uploadCv(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No file provided' });
  if (req.file.mimetype !== 'application/pdf') {
    return res.status(400).json({ error: 'Only PDF files are allowed for CV' });
  }
  if (req.file.size > 10 * 1024 * 1024) {
    return res.status(413).json({ error: 'CV PDF must be under 10 MB' });
  }
  const filename = `cv-${randomUUID()}.pdf`;
  const result = await saveFile(req.file.buffer, filename, 'raw', 'cv');
  if (!result.public) {
    fs.mkdirSync(CV_DIR, { recursive: true });
    fs.writeFileSync(path.join(CV_DIR, filename), req.file.buffer);
  }
  res.status(201).json({ url: result.url });
}
