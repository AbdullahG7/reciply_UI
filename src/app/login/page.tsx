"use client";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const { login, verify2fa } = useAuthStore();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // 2FA step
  const [requires2fa, setRequires2fa] = useState(false);
  const [tempToken, setTempToken] = useState("");
  const [code, setCode] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.requires_2fa && result.temp_token) {
        setTempToken(result.temp_token);
        setRequires2fa(true);
      } else {
        router.push("/");
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handle2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await verify2fa(tempToken, code);
      router.push("/");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>

        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--green-400)", fontSize: 20, fontWeight: 500, marginBottom: 8 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a9 9 0 0 1 9 9c0 3.18-1.65 5.98-4.13 7.6L12 22l-4.87-3.4A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
              <path d="M12 6v6l3 3"/>
            </svg>
            Reciply
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>
            {requires2fa ? "Two-factor authentication" : "Welcome back"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
            {requires2fa
              ? "Enter the 6-digit code from your authenticator app"
              : "Sign in to your account"}
          </p>
        </div>

        <div className="card" style={{ padding: 28 }}>
          {error && (
            <div style={{ padding: "10px 14px", background: "#4a1a1a", border: "0.5px solid #7a2a2a", borderRadius: 8, color: "#ff9999", fontSize: 13, marginBottom: 20 }}>
              {error}
            </div>
          )}

          {!requires2fa ? (
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input" required />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input" required />
              </div>
              <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 4, opacity: loading ? 0.7 : 1 }}>
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handle2fa} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>📱</div>
                <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
                  Open Google Authenticator (or Authy) and enter the 6-digit code for <strong>Reciply</strong>.
                </p>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>
                  6-digit code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="input"
                  style={{ textAlign: "center", fontSize: 24, letterSpacing: 8 }}
                  autoFocus
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading || code.length !== 6} style={{ width: "100%", justifyContent: "center", opacity: (loading || code.length !== 6) ? 0.7 : 1 }}>
                {loading ? "Verifying..." : "Verify"}
              </button>
              <button type="button" onClick={() => { setRequires2fa(false); setCode(""); setError(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "var(--text-muted)", textAlign: "center" }}>
                ← Back to login
              </button>
            </form>
          )}
        </div>

        {!requires2fa && (
          <p style={{ textAlign: "center", fontSize: 13, color: "var(--text-muted)", marginTop: 20 }}>
            Don't have an account?{" "}
            <Link href="/register" style={{ color: "var(--green-400)", textDecoration: "none", fontWeight: 500 }}>Sign up</Link>
          </p>
        )}
      </div>
    </div>
  );
}