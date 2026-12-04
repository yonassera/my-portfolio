import 'dotenv/config';

const required = ['MONGODB_URI', 'SESSION_SECRET', 'ADMIN_EMAIL'];
for (const key of required) {
  if (!process.env[key]) {
    const msg = `Missing required env var: ${key}`;
    console.error(msg);
    if (!process.env.VERCEL) process.exit(1);
    throw new Error(msg);
  }
}

function parseCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }

  const rawUrl = process.env.CLOUDINARY_URL?.trim();
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'cloudinary:' && parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      console.warn('Invalid CLOUDINARY_URL format; ignoring.');
    }
  }
  return null;
}

export const env = {
  port: Number(process.env.PORT || 5000),
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  mongoUri: process.env.MONGODB_URI,
  sessionSecret: process.env.SESSION_SECRET,
  adminEmail: process.env.ADMIN_EMAIL.trim().toLowerCase(),
  google: process.env.GOOGLE_CLIENT_ID
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID.trim(),
        clientSecret: process.env.GOOGLE_CLIENT_SECRET?.trim() || '',
        redirectUri: process.env.GOOGLE_REDIRECT_URI?.trim() || '',
      }
    : null,
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || '',
  cloudinary: parseCloudinaryConfig(),
  smtp:
    process.env.SMTP_USER && process.env.SMTP_PASS
      ? {
          host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
          port: Number(process.env.SMTP_PORT || 587),
          user: process.env.SMTP_USER.trim(),
          pass: process.env.SMTP_PASS.replace(/\s+/g, ''),
          from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER.trim(),
        }
      : null,
  isProd: process.env.NODE_ENV === 'production',
};
