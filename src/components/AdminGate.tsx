"use client";

import { useEffect, useState } from "react";
import { apiEnabled, apiFetch, getAdminToken, setAdminToken } from "@/lib/api";

const SESSION_KEY = "bagco_admin_session";
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "bagco123";

export function AdminGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setAuthed(apiEnabled ? !!getAdminToken() : window.sessionStorage.getItem(SESSION_KEY) === "1");
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (apiEnabled) {
      try {
        const { token } = await apiFetch<{ token: string }>("/api/admin/login", {
          method: "POST",
          body: { username, password },
        });
        setAdminToken(token);
        setAuthed(true);
        setError(false);
      } catch {
        setError(true);
      }
      return;
    }
    if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setAuthed(true);
      setError(false);
    } else {
      setError(true);
    }
  }

  if (authed === null) {
    return null;
  }

  if (!authed) {
    return (
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-leather">
          North Pole · Staff only
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold">Admin sign-in</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          This is a separate login from the customer account — staff credentials
          only.{!apiEnabled && (
            <>
              {" "}Demo login:{" "}
              <code className="rounded bg-[var(--card)] px-1.5 py-0.5">
                {DEMO_USERNAME} / {DEMO_PASSWORD}
              </code>
            </>
          )}
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-3">
          <input
            autoFocus
            className="input"
            placeholder="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError(false);
            }}
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="input pr-10"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-[var(--muted)] hover:text-[var(--fg)]"
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {error && (
            <p className="text-sm text-rose-600">
              Those credentials aren&apos;t right.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-lg bg-leather py-2.5 text-sm font-medium text-white transition hover:bg-leather-dark"
          >
            Sign in
          </button>
        </form>
      </main>
    );
  }

  return <>{children}</>;
}

export function adminSignOut() {
  window.sessionStorage.removeItem(SESSION_KEY);
  setAdminToken(null);
  window.location.href = "/admin";
}
