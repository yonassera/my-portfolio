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
  cloudinary: process.env.CLOUDINARY_CLOUD_NAME
    ? {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
      }
    : null,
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
