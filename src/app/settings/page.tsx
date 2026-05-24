"use client";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function SettingsPage() {
  const { user, isAuthenticated, fetchMe } = useAuthStore();
  const router = useRouter();

  // 2FA state
  const [step, setStep] = useState<"idle" | "setup" | "verify" | "enabled">("idle");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [showDisable, setShowDisable] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
    else fetchMe();
  }, [isAuthenticated]);

  useEffect(() => {
    if (user?.otp_enabled) setStep("enabled");
  }, [user]);

  const handleEnable = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/auth/2fa/enable");
      setQrCode(data.qr_code);
      setSecret(data.secret);
      setStep("setup");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to start 2FA setup.");
    }
    setLoading(false);
  };

  const handleVerifySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/2fa/verify-setup", { code });
      await fetchMe();
      setStep("enabled");
      setMsg("2FA enabled successfully! Your account is now protected.");
      setCode("");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid code. Try again.");
    }
    setLoading(false);
  };

  const handleDisable = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/auth/2fa/disable", { code: disableCode });
      await fetchMe();
      setStep("idle");
      setShowDisable(false);
      setDisableCode("");
      setMsg("2FA has been disabled.");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid code.");
    }
    setLoading(false);
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "32px 16px 64px" }}>
      <h1 style={{ fontSize: 24, fontWeight: 500, color: "var(--text-primary)", marginBottom: 28 }}>Security Settings</h1>

      {/* 2FA Card */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>
              Two-Factor Authentication
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.6 }}>
              Add an extra layer of security. After enabling, you'll need your authenticator app on every login.
            </p>
          </div>
          <div style={{ flexShrink: 0 }}>
            {step === "enabled" ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: "var(--green-50)", color: "var(--green-400)", fontSize: 12, fontWeight: 500 }}>
                ✓ Enabled
              </span>
            ) : (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: "var(--bg-tertiary)", color: "var(--text-muted)", fontSize: 12 }}>
                Off
              </span>
            )}
          </div>
        </div>

        {msg && (
          <div style={{ padding: "10px 14px", background: "var(--green-50)", border: "0.5px solid var(--green-100)", borderRadius: 8, color: "var(--green-600)", fontSize: 13, marginBottom: 16 }}>
            {msg}
          </div>
        )}
        {error && (
          <div style={{ padding: "10px 14px", background: "#4a1a1a", border: "0.5px solid #7a2a2a", borderRadius: 8, color: "#ff9999", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {/* Step: idle — not set up */}
        {step === "idle" && (
          <button onClick={handleEnable} disabled={loading} className="btn-primary" style={{ fontSize: 13 }}>
            {loading ? "Setting up..." : "Enable 2FA"}
          </button>
        )}

        {/* Step: setup — show QR code */}
        {step === "setup" && (
          <div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginBottom: 24, padding: "20px 0" }}>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", textAlign: "center" }}>
                <strong>Step 1:</strong> Scan this QR code with <strong>Google Authenticator</strong>, Authy, or any TOTP app.
              </p>
              <div style={{ padding: 12, background: "#fff", borderRadius: 12, display: "inline-block" }}>
                <img src={`data:image/png;base64,${qrCode}`} alt="2FA QR Code" style={{ width: 200, height: 200, display: "block" }} />
              </div>
              <div style={{ padding: "12px 16px", background: "var(--bg-tertiary)", borderRadius: 10, width: "100%" }}>
                <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>Can't scan? Enter this code manually:</p>
                <code style={{ fontSize: 13, letterSpacing: 2, color: "var(--text-primary)", wordBreak: "break-all" }}>{secret}</code>
              </div>
            </div>

            <form onSubmit={handleVerifySetup} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                <strong>Step 2:</strong> Enter the 6-digit code from your app to confirm it's working.
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="input"
                style={{ textAlign: "center", fontSize: 22, letterSpacing: 8 }}
                autoFocus
                required
              />
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn-primary" disabled={loading || code.length !== 6} style={{ fontSize: 13, opacity: (loading || code.length !== 6) ? 0.7 : 1 }}>
                  {loading ? "Verifying..." : "Verify & Enable"}
                </button>
                <button type="button" onClick={() => { setStep("idle"); setQrCode(""); setSecret(""); setCode(""); }} className="btn-secondary" style={{ fontSize: 13 }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step: enabled */}
        {step === "enabled" && (
          <div>
            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16, lineHeight: 1.6 }}>
              Your account is protected with Google Authenticator. You'll be asked for a code every time you log in.
            </p>
            {!showDisable ? (
              <button onClick={() => setShowDisable(true)} className="btn-secondary" style={{ fontSize: 13, color: "#c0413a", borderColor: "#7a2a2a" }}>
                Disable 2FA
              </button>
            ) : (
              <form onSubmit={handleDisable} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  Enter your current authenticator code to confirm disabling 2FA:
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="input"
                  style={{ textAlign: "center", fontSize: 22, letterSpacing: 8 }}
                  autoFocus
                  required
                />
                <div style={{ display: "flex", gap: 10 }}>
                  <button type="submit" disabled={loading || disableCode.length !== 6}
                    style={{ padding: "8px 16px", borderRadius: 10, fontSize: 13, background: "#c0413a", color: "#fff", border: "none", cursor: "pointer", opacity: (loading || disableCode.length !== 6) ? 0.7 : 1 }}>
                    {loading ? "Disabling..." : "Confirm Disable"}
                  </button>
                  <button type="button" onClick={() => { setShowDisable(false); setDisableCode(""); setError(""); }} className="btn-secondary" style={{ fontSize: 13 }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Info box */}
      <div style={{ marginTop: 20, padding: "16px 20px", background: "var(--bg-tertiary)", borderRadius: 12, border: "0.5px solid var(--border)" }}>
        <h3 style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 10 }}>How it works</h3>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            "Your phone and our server share a secret key",
            "Every 30 seconds, both generate the same 6-digit code using that key + the current time",
            "We verify the code you enter — without ever communicating with your phone",
            "Even if your password is stolen, an attacker can't log in without your phone",
          ].map((text, i) => (
            <li key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "var(--text-muted)" }}>
              <span style={{ color: "var(--green-400)", fontWeight: 600, flexShrink: 0 }}>{i + 1}.</span>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}