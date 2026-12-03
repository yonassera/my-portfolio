import crypto from "crypto";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { issueSession, clearSession } from "../utils/session.js";

function timingSafeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  // Must be same length for timingSafeEqual; use a constant-time compare that won't throw
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

function adminRedirect(req, res, path, error) {
  const url = new URL(path, env.clientUrl);
  if (error) url.searchParams.set("error", error);
  res.redirect(url.toString());
}

function getRedirectUri(req) {
  if (env.google?.redirectUri) return env.google.redirectUri;
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  return `${proto}://${req.get("host")}/api/auth/google/callback`;
}

export function googleAuth(req, res) {
  if (!env.google?.clientId || !env.google?.clientSecret) {
    return res.status(400).json({ error: "Google OAuth not configured" });
  }
  const params = new URLSearchParams({
    client_id: env.google.clientId,
    redirect_uri: getRedirectUri(req),
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

export async function googleCallback(req, res) {
  const { code, error: oauthError } = req.query;
  if (oauthError) {
    console.warn("Google OAuth returned error:", oauthError);
    return adminRedirect(
      req,
      res,
      "/manage-profile/login",
      oauthError === "access_denied" ? "access_denied" : "auth_failed",
    );
  }
  if (!code) {
    return adminRedirect(req, res, "/manage-profile/login", "missing_code");
  }
  if (!env.google?.clientId || !env.google?.clientSecret) {
    return adminRedirect(req, res, "/manage-profile/login", "auth_failed");
  }
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: env.google.clientId,
        client_secret: env.google.clientSecret,
        redirect_uri: getRedirectUri(req),
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokenRes.ok || !tokens.id_token) {
      throw new Error(tokens.error_description || tokens.error || "no id_token");
    }

    const payloadB64 = tokens.id_token.split(".")[1];
    const claims = JSON.parse(Buffer.from(payloadB64, "base64url").toString());
    const email = String(claims.email || "").trim().toLowerCase();

    if (!email || claims.email_verified === false) {
      return adminRedirect(req, res, "/manage-profile/login", "unauthorized");
    }
    if (!timingSafeEqual(email, env.adminEmail)) {
      return adminRedirect(req, res, "/manage-profile/login", "unauthorized");
    }

    issueSession(res, req);
    return adminRedirect(req, res, "/manage-profile");
  } catch (err) {
    console.error("Google callback failed:", err.message);
    return adminRedirect(req, res, "/manage-profile/login", "auth_failed");
  }
}

export function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const emailOk = timingSafeEqual(
    String(email).trim().toLowerCase(),
    env.adminEmail,
  );
  let passwordOk = false;
  if (env.adminPasswordHash) {
    passwordOk = bcrypt.compareSync(String(password), env.adminPasswordHash);
  } else if (env.adminPassword) {
    passwordOk = timingSafeEqual(String(password), env.adminPassword);
  }
  if (!emailOk || !passwordOk) {
    // constant-ish time
    return res.status(401).json({ error: "Invalid credentials" });
  }
  issueSession(res, req);
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ email: env.adminEmail, google: Boolean(env.google) });
}

export function mode(req, res) {
  res.json({ google: Boolean(env.google) });
}

export function logout(req, res) {
  clearSession(res);
  res.json({ ok: true });
}
