import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

let configured = false;
if (env.cloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
  configured = true;
}

export async function saveFile(buffer, filename, resourceType = 'image', folder = 'images') {
  if (configured) {
    const res = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'portfolio', resource_type: resourceType },
        (err, result) => (err ? reject(err) : resolve(result))
      );
      stream.end(buffer);
    });
    return { url: res.secure_url, public: true };
  }
  // Local fallback: files are persisted to server/public/<folder> and served at /<folder>/<filename>
  return { url: `/${folder}/${filename}`, public: false };
}

export const cloudinaryReady = configured;
