"use client";
import { useState, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import Link from "next/link";

export default function AssistantPage() {
  const { apiKey, ensureApiKey } = useAuthStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [input, setInput] = useState("");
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

  const addIngredient = () => {
    const t = input.trim();
    if (t && !ingredients.includes(t)) setIngredients((p) => [...p, t]);
    setInput("");
  };

  const handleAssist = async () => {
    if (!file && ingredients.length === 0) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const key = apiKey || await ensureApiKey();
      const form = new FormData();
      if (file) form.append("image", file);
      if (ingredients.length > 0) form.append("ingredients", JSON.stringify(ingredients));
      const { data } = await api.post("/ai/assist", form, {
        headers: { "X-API-Key": key, "Content-Type": "multipart/form-data" },
      });
      setResult(data);
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      if (typeof detail === "object" && detail?.error === "not_food") {
        setError("The image doesn't appear to contain food. Try a different photo.");
      } else {
        setError("Assistant failed. Please try again.");
      }
    }
    setLoading(false);
  };

  const canSubmit = (file || ingredients.length > 0) && !loading;

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 64px" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: "var(--green-50)", marginBottom: 16 }}>
          <span style={{ fontSize: 24 }}>🤖</span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 500, color: "var(--text-primary)", marginBottom: 8 }}>Smart Cooking Assistant</h1>
        <p style={{ fontSize: 14, color: "var(--text-muted)", maxWidth: 480, margin: "0 auto" }}>
          Upload a food photo, enter your ingredients, or both — get a full recipe, nutrition info, and ingredient substitutions in one shot.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {/* Image upload */}
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 14 }}>📷 Food photo <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optional)</span></h2>
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            onDragOver={(e) => e.preventDefault()}
            style={{ border: "2px dashed var(--border)", borderRadius: 12, padding: preview ? 0 : 24, textAlign: "center", cursor: "pointer", overflow: "hidden", minHeight: 120 }}
          >
            <input ref={inputRef} type="file" accept="image/jpeg,image/png" style={{ display: "none" }} onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
            {preview ? (
              <img src={preview} alt="Preview" style={{ width: "100%", height: 160, objectFit: "cover" }} />
            ) : (
              <div>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🖼️</div>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Drop or click to upload</p>
              </div>
            )}
          </div>
          {preview && (
            <button onClick={() => { setPreview(null); setFile(null); }} style={{ marginTop: 8, background: "none", border: "none", fontSize: 12, color: "var(--text-muted)", cursor: "pointer" }}>Remove photo</button>
          )}
        </div>

        {/* Ingredients */}
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 14 }}>🥕 Ingredients <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(optional)</span></h2>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addIngredient()}
              placeholder="e.g. eggs, butter..."
              style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "0.5px solid var(--border)", fontSize: 13, outline: "none" }}
            />
            <button onClick={addIngredient} className="btn-primary" style={{ fontSize: 13, padding: "8px 12px" }}>Add</button>
          </div>
          {ingredients.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {ingredients.map((ing) => (
                <span key={ing} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", background: "var(--green-50)", color: "var(--green-600)", borderRadius: 20, fontSize: 12 }}>
                  {ing}
                  <button onClick={() => setIngredients((p) => p.filter((i) => i !== ing))} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--green-400)", fontSize: 14, padding: 0, lineHeight: 1 }}>×</button>
                </span>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Add ingredients to get a recipe suggestion</p>
          )}
        </div>
      </div>

      <button onClick={handleAssist} disabled={!canSubmit} className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: 14, fontSize: 15, marginBottom: 24, opacity: canSubmit ? 1 : 0.5 }}>
        {loading ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            Analyzing...
          </>
        ) : "✨ Analyze & Generate"}
      </button>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {error && (
        <div style={{ padding: "12px 16px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 10, color: "#A32D2D", fontSize: 13, marginBottom: 24 }}>{error}</div>
      )}

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Dish recognition result */}
          {result.dish_recognition && !result.dish_recognition.error && (
            <div className="card" style={{ padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 14 }}>📷 Dish Identified</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 16, fontWeight: 500, color: "var(--text-primary)", textTransform: "capitalize", marginBottom: 6 }}>{result.dish_recognition.identified_dish}</p>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ height: 6, borderRadius: 3, background: "var(--border)", width: 100, overflow: "hidden" }}>
                      <div style={{ height: "100%", background: "var(--green-400)", width: `${Math.round(result.dish_recognition.confidence * 100)}%` }} />
                    </div>
                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{Math.round(result.dish_recognition.confidence * 100)}% confident</span>
                  </div>
                </div>
                {result.dish_recognition.matching_recipes?.length > 0 && (
                  <Link href={`/recipes/${result.dish_recognition.matching_recipes[0].recipe_id}`} className="btn-secondary" style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                    View recipe →
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Generated recipe */}
          {result.generated_recipe && !result.generated_recipe.error && (
            <div className="card" style={{ padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>🍳 Generated Recipe</h2>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>{result.generated_recipe.title}</h3>
                  {result.generated_recipe.description && <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>{result.generated_recipe.description}</p>}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 10 }}>Ingredients</p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                    {result.generated_recipe.ingredients?.map((ing: any, i: number) => (
                      <li key={i} style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", gap: 8 }}>
                        <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--green-400)", flexShrink: 0, marginTop: 5 }} />
                        <span><strong>{ing.quantity} {ing.unit}</strong> {ing.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 10 }}>Instructions</p>
                  <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                    {result.generated_recipe.steps?.map((step: string, i: number) => (
                      <li key={i} style={{ fontSize: 13, color: "var(--text-secondary)", display: "flex", gap: 8 }}>
                        <span style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, flexShrink: 0 }}>{i + 1}</span>
                        <span style={{ paddingTop: 2 }}>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* Nutrition */}
          {result.nutrition_per_serving && !result.nutrition_per_serving.error && (
            <div className="card" style={{ padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 16 }}>🥗 Nutrition Per Serving</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
                {[
                  { label: "Calories", value: `${result.nutrition_per_serving.calories}`, unit: "kcal" },
                  { label: "Protein", value: `${result.nutrition_per_serving.protein_g}`, unit: "g" },
                  { label: "Carbs", value: `${result.nutrition_per_serving.carbohydrates_g}`, unit: "g" },
                  { label: "Fat", value: `${result.nutrition_per_serving.fat_g}`, unit: "g" },
                  { label: "Fiber", value: `${result.nutrition_per_serving.fiber_g}`, unit: "g" },
                ].map(({ label, value, unit }) => (
                  <div key={label} style={{ textAlign: "center", padding: "12px 8px", background: "var(--green-50)", borderRadius: 10 }}>
                    <div style={{ fontSize: 18, fontWeight: 500, color: "var(--green-600)" }}>{value}<span style={{ fontSize: 11 }}>{unit}</span></div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Substitutions */}
          {result.suggested_substitutions && !result.suggested_substitutions.error && result.suggested_substitutions.length > 0 && (
            <div className="card" style={{ padding: 20 }}>
              <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 16 }}>🔄 Ingredient Substitutions</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {result.suggested_substitutions.map((sub: any, i: number) => (
                  <div key={i} style={{ padding: "12px 14px", background: "var(--green-50)", borderRadius: 10 }}>
                    <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>Instead of <strong>{sub.original}</strong></div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>→ {sub.substitute}</div>
                    <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>{sub.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Processing times */}
          {result.processing_time_ms && (
            <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center" }}>
              Processed in {(result.processing_time_ms.total / 1000).toFixed(1)}s
            </p>
          )}
        </div>
      )}
    </div>
  );
}