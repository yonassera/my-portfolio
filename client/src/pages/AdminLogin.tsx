import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { GoogleIcon } from "../components/icons";
import { Field, inputCls } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { cn } from "../utils/cn";
import { API_BASE } from "../utils/url";

export default function AdminLogin() {
  const { user, login, refresh } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Show error from Google OAuth redirect (?error=unauthorized etc.)
  useEffect(() => {
    const e = searchParams.get("error");
    if (e === "unauthorized")
      setError("That Google account is not the authorized administrator.");
    else if (e === "auth_failed")
      setError("Google sign-in failed. Please try again.");
    else if (e === "missing_code")
      setError("OAuth flow was interrupted. Please try again.");
  }, [searchParams]);

  // After Google OAuth, the server sets a cookie and redirects here — re-check session
  useEffect(() => {
    refresh();
  }, []);

  useEffect(() => {
    if (user) navigate("/manage-profile", { replace: true });
  }, [user, navigate]);

  if (user) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/manage-profile", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" /> Back to portfolio
          </Link>
          <button
            onClick={toggle}
            className="rounded-lg border border-zinc-200 px-3 py-1.5 font-mono text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
          >
            {theme === "dark" ? "☀ light" : "☾ dark"}
          </button>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-amber-400 dark:bg-amber-400 dark:text-zinc-950">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-center text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Admin sign in
          </h1>
          <p className="mt-1.5 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Restricted area — only the portfolio owner can sign in.
          </p>

          {error && (
            <p className="mt-5 rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Field label="Admin email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(inputCls, "font-mono text-[13px]")}
                autoComplete="username"
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={inputCls}
                autoComplete="current-password"
                required
              />
            </Field>
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Sign in securely
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-zinc-400">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /> or{" "}
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <a
            href={`${API_BASE}/api/auth/google`}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <GoogleIcon className="h-4 w-4" />
            Continue with Google
          </a>
        </div>

        <p className="mt-4 text-center text-xs text-zinc-400">
          Protected by single-admin allow-list · HttpOnly session cookie ·
          rate-limited login
        </p>
      </div>
    </div>
  );
}
