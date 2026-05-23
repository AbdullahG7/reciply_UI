"use client";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import Link from "next/link";

const DIETARY_OPTIONS = ["Vegan", "Vegetarian", "Gluten-free", "Dairy-free", "Nut-free", "Keto"];

export default function GeneratePage() {
  const { apiKey, ensureApiKey, isAuthenticated } = useAuthStore();
  const [input, setInput] = useState("");
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [dietary, setDietary] = useState<string[]>([]);
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const addIngredient = () => {
    const trimmed = input.trim();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients((prev) => [...prev, trimmed]);
    }
    setInput("");
  };

  const removeIngredient = (ing: string) => {
    setIngredients((prev) => prev.filter((i) => i !== ing));
  };

  const toggleDietary = (pref: string) => {
    setDietary((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;
    setLoading(true);
    setError("");
    setRecipe(null);
    setSaved(false);
    try {
      const key = apiKey || await ensureApiKey();
      const { data } = await api.post(
        "/ai/generate",
        { ingredients, dietary_preferences: dietary.map((d) => d.toLowerCase()) },
        { headers: { "X-API-Key": key } }
      );
      setRecipe(data);
    } catch (err: any) {
      setError("Failed to generate recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipe || !isAuthenticated) return;
    setSaving(true);
    try {
      await api.post("/recipes", {
        title: recipe.title,
        description: recipe.description,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        cuisine_type: recipe.cuisine_type,
        prep_time_minutes: recipe.prep_time_minutes,
        cook_time_minutes: recipe.cook_time_minutes,
        servings: recipe.servings,
      });
      setSaved(true);
    } catch {}
    setSaving(false);
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 64px" }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: "50%", background: "var(--green-50)", marginBottom: 16 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--green-400)" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 500, color: "#1a1a1a", marginBottom: 8 }}>AI Recipe Generator</h1>
        <p style={{ fontSize: 14, color: "#888", maxWidth: 440, margin: "0 auto" }}>
          Tell us what ingredients you have and we'll generate a delicious recipe just for you.
        </p>
      </div>

      {/* Input */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 500, color: "#1a1a1a", marginBottom: 14 }}>What's in your fridge?</h2>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addIngredient()}
            placeholder="e.g. eggs, chicken, tomatoes..."
            className="input"
            style={{ flex: 1 }}
          />
          <button onClick={addIngredient} className="btn-primary" style={{ padding: "8px 16px", flexShrink: 0 }}>
            Add
          </button>
        </div>

        {ingredients.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
            {ingredients.map((ing) => (
              <span key={ing} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "var(--green-50)", color: "var(--green-600)", borderRadius: 20, fontSize: 13 }}>
                {ing}
                <button onClick={() => removeIngredient(ing)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--green-400)", fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Dietary */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 500, color: "#1a1a1a", marginBottom: 14 }}>
          Dietary preferences <span style={{ color: "#aaa", fontWeight: 400, fontSize: 13 }}>(optional)</span>
        </h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {DIETARY_OPTIONS.map((pref) => (
            <button
              key={pref}
              onClick={() => toggleDietary(pref)}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                border: "0.5px solid", transition: "all 0.15s",
                borderColor: dietary.includes(pref) ? "var(--green-200)" : "#d0d0c8",
                background: dietary.includes(pref) ? "var(--green-50)" : "transparent",
                color: dietary.includes(pref) ? "var(--green-600)" : "#666",
              }}
            >
              {pref}
            </button>
          ))}
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={ingredients.length === 0 || loading}
        className="btn-primary"
        style={{ width: "100%", justifyContent: "center", padding: "14px", fontSize: 15, opacity: ingredients.length === 0 ? 0.5 : 1, marginBottom: 32 }}
      >
        {loading ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            Generating your recipe...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            Generate recipe
          </>
        )}
      </button>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {error && (
        <div style={{ padding: "12px 16px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 10, color: "#A32D2D", fontSize: 13, marginBottom: 24 }}>
          {error}
        </div>
      )}

      {/* Result */}
      {recipe && (
        <div className="card" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
            <div>
              {recipe.cuisine_type && <span className="tag" style={{ marginBottom: 8, display: "inline-block" }}>{recipe.cuisine_type}</span>}
              <h2 style={{ fontSize: 22, fontWeight: 500, color: "#1a1a1a", marginBottom: 6 }}>{recipe.title}</h2>
              {recipe.description && <p style={{ fontSize: 14, color: "#666", lineHeight: 1.6 }}>{recipe.description}</p>}
            </div>
          </div>

          <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#888", marginBottom: 24, flexWrap: "wrap" }}>
            {recipe.prep_time_minutes > 0 && <span>🔪 {recipe.prep_time_minutes} min prep</span>}
            {recipe.cook_time_minutes > 0 && <span>🍳 {recipe.cook_time_minutes} min cook</span>}
            {recipe.servings > 0 && <span>👥 {recipe.servings} servings</span>}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 500, color: "#1a1a1a", marginBottom: 12 }}>Ingredients</h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {recipe.ingredients.map((ing: any, i: number) => (
                  <li key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#444" }}>
                    <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--green-400)", flexShrink: 0 }} />
                    <span style={{ fontWeight: 500 }}>{ing.quantity} {ing.unit}</span> {ing.name}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 style={{ fontSize: 14, fontWeight: 500, color: "#1a1a1a", marginBottom: 12 }}>Instructions</h3>
              <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {recipe.steps.map((step: string, i: number) => (
                  <li key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "#444", lineHeight: 1.5 }}>
                    <span style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: 11, flexShrink: 0 }}>
                      {i + 1}
                    </span>
                    <span style={{ paddingTop: 2 }}>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, paddingTop: 16, borderTop: "0.5px solid #e4e4dc" }}>
            {isAuthenticated ? (
              <button onClick={handleSave} disabled={saved || saving} className="btn-primary" style={{ fontSize: 13 }}>
                {saved ? "✓ Saved to your recipes" : saving ? "Saving..." : "Save this recipe"}
              </button>
            ) : (
              <Link href="/register" className="btn-primary" style={{ fontSize: 13 }}>
                Sign up to save this recipe
              </Link>
            )}
            <button onClick={handleGenerate} className="btn-secondary" style={{ fontSize: 13 }}>
              Generate another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}