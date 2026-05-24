"use client";
import { useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import Link from "next/link";

export default function RecognizePage() {
  const { apiKey, ensureApiKey } = useAuthStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError("");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.type === "image/jpeg" || f.type === "image/png")) handleFile(f);
  };

  const handleRecognize = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const key = apiKey || await ensureApiKey();
      const form = new FormData();
      form.append("image", file);
      const { data } = await api.post("/ai/recognize", form, {
        headers: { "X-API-Key": key, "Content-Type": "multipart/form-data" },
      });
      setResult(data);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (typeof detail === "object" && detail?.error === "not_food") {
        setError("This image doesn't appear to contain food. Please try a different photo.");
      } else {
        setError("Recognition failed. Please try again.");
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 16px 64px" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: "var(--green-50)", marginBottom: 16 }}>
          <span style={{ fontSize: 24 }}>📷</span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 500, color: "var(--text-primary)", marginBottom: 8 }}>Dish Recognition</h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", maxWidth: 400, margin: "0 auto" }}>
          Upload a photo of any dish and our AI will identify it and find matching recipes.
        </p>
      </div>

      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        style={{ border: "2px dashed var(--border)", borderRadius: 16, padding: 32, textAlign: "center", cursor: "pointer", marginBottom: 20, background: "var(--bg-tertiary)", transition: "border-color 0.15s" }}
      >
        <input ref={inputRef} type="file" accept="image/jpeg,image/png" style={{ display: "none" }} onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
        {preview ? (
          <img src={preview} alt="Preview" style={{ maxHeight: 320, maxWidth: "100%", borderRadius: 12, objectFit: "contain" }} />
        ) : (
          <div>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🖼️</div>
            <p style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 4 }}>Drop a food photo here or click to upload</p>
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>JPEG or PNG, max 10MB</p>
          </div>
        )}
      </div>

      {preview && (
        <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
          <button onClick={handleRecognize} disabled={loading} className="btn-primary" style={{ flex: 1, justifyContent: "center", padding: 14, fontSize: 15 }}>
            {loading ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Recognizing...
              </>
            ) : "Identify this dish"}
          </button>
          <button onClick={() => { setPreview(null); setFile(null); setResult(null); }} className="btn-secondary" style={{ padding: "14px 20px" }}>Clear</button>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {error && (
        <div style={{ padding: "12px 16px", background: "#4a1a1a", border: "0.5px solid #F7C1C1", borderRadius: 10, color: "#A32D2D", fontSize: 13, marginBottom: 24 }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Main result */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "var(--green-50)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🍽️</div>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4, textTransform: "capitalize" }}>{result.identified_dish}</h2>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ height: 6, borderRadius: 3, background: "var(--border)", width: 120, overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "var(--green-400)", width: `${Math.round(result.confidence * 100)}%` }} />
                  </div>
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{Math.round(result.confidence * 100)}% confident</span>
                </div>
              </div>
            </div>

            {result.top_3?.length > 1 && (
              <div>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 10 }}>Other possibilities:</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {result.top_3.slice(1).map((r: any) => (
                    <span key={r.label} className="tag" style={{ textTransform: "capitalize" }}>
                      {r.label} ({Math.round(r.score * 100)}%)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Matching recipes */}
          {result.matching_recipes?.length > 0 && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 16 }}>Matching recipes in our collection</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {result.matching_recipes.map((r: any) => (
                  <Link key={r.recipe_id} href={`/recipes/${r.recipe_id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "var(--green-50)", borderRadius: 10, textDecoration: "none" }}>
                    <span style={{ fontSize: 20 }}>🍴</span>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "var(--green-600)" }}>{r.title}</span>
                    <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--green-400)" }}>View →</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* No matches — suggest generate */}
          {result.matching_recipes?.length === 0 && (
            <div className="card" style={{ padding: 24, textAlign: "center" }}>
              <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: 16 }}>No matching recipes found. Want to generate one?</p>
              <Link href="/generate" className="btn-primary" style={{ display: "inline-flex" }}>Generate a recipe</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}