"use client";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DIETARY_OPTIONS = ["Vegan", "Vegetarian", "Gluten-free", "Dairy-free", "Nut-free", "Keto"];

export default function RegisterPage() {
  const { register } = useAuthStore();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [dietary, setDietary] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleDietary = (pref: string) => {
    setDietary((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(username, email, password, dietary.map((d) => d.toLowerCase()));
      router.push("/");
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--green-400)", fontSize: 20, fontWeight: 500, marginBottom: 8 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a9 9 0 0 1 9 9c0 3.18-1.65 5.98-4.13 7.6L12 22l-4.87-3.4A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
              <path d="M12 6v6l3 3"/>
            </svg>
            Reciply
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 500, color: "#1a1a1a", marginBottom: 6 }}>Create your account</h1>
          <p style={{ fontSize: 14, color: "#888" }}>Start discovering and generating recipes</p>
        </div>

        <div className="card" style={{ padding: 28 }}>
          {error && (
            <div style={{ padding: "10px 14px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", fontSize: 13, marginBottom: 20 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444", marginBottom: 6 }}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="chef_john"
                className="input"
                required
                minLength={3}
                maxLength={30}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input"
                required
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444", marginBottom: 6 }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="input"
                required
                minLength={8}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#444", marginBottom: 10 }}>
                Dietary preferences <span style={{ color: "#aaa", fontWeight: 400 }}>(optional)</span>
              </label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {DIETARY_OPTIONS.map((pref) => (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => toggleDietary(pref)}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 20,
                      fontSize: 12,
                      cursor: "pointer",
                      border: "0.5px solid",
                      borderColor: dietary.includes(pref) ? "var(--green-200)" : "#d0d0c8",
                      background: dietary.includes(pref) ? "var(--green-50)" : "transparent",
                      color: dietary.includes(pref) ? "var(--green-600)" : "#666",
                      transition: "all 0.15s",
                    }}
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: 4, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", fontSize: 13, color: "#888", marginTop: 20 }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--green-400)", textDecoration: "none", fontWeight: 500 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}