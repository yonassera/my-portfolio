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
    const options = {
      folder: 'portfolio',
      resource_type: resourceType,
      ...(resourceType === 'raw' ? { public_id: filename } : {}),
    };
    try {
      const res = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          options,
          (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(buffer);
      });
      if (!res?.secure_url) {
        throw new Error('Cloudinary did not return a secure URL');
      }
      return { url: res.secure_url, public: true };
    } catch (err) {
      const uploadErr = new Error(err?.message || 'Cloudinary upload failed');
      uploadErr.status = err?.http_code && err.http_code >= 400 && err.http_code < 600 ? err.http_code : 502;
      uploadErr.publicMessage = `Cloudinary upload failed: ${uploadErr.message}`;
      throw uploadErr;
    }
  }

  if (process.env.VERCEL) {
    const err = new Error('Cloudinary is not configured in Vercel environment');
    err.status = 503;
    err.publicMessage =
      'File upload requires Cloudinary in production. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.';
    throw err;
  }

  // Local fallback: files are persisted to server/public/<folder> and served at /<folder>/<filename>
  return { url: `/${folder}/${filename}`, public: false };
}
