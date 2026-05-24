"use client";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter, useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export default function EditRecipePage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [prepTime, setPrepTime] = useState(0);
  const [cookTime, setCookTime] = useState(0);
  const [servings, setServings] = useState(2);
  const [ingredients, setIngredients] = useState([{ name: "", quantity: "", unit: "" }]);
  const [steps, setSteps] = useState([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { data: recipe } = useQuery({
    queryKey: ["recipe", id],
    queryFn: async () => {
      const { data } = await api.get(`/recipes/${id}`);
      return data;
    },
  });

  useEffect(() => {
    if (!isAuthenticated) { router.push("/login"); return; }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!recipe) return;
    if (recipe.user_id !== user?.id) { router.push(`/recipes/${id}`); return; }
    setTitle(recipe.title);
    setDescription(recipe.description || "");
    setCuisineType(recipe.cuisine_type || "");
    setPrepTime(recipe.prep_time_minutes || 0);
    setCookTime(recipe.cook_time_minutes || 0);
    setServings(recipe.servings || 2);
    setIngredients(recipe.ingredients?.length ? recipe.ingredients : [{ name: "", quantity: "", unit: "" }]);
    setSteps(recipe.steps?.length ? recipe.steps : [""]);
  }, [recipe, user]);

  const addIngredient = () => setIngredients([...ingredients, { name: "", quantity: "", unit: "" }]);
  const removeIngredient = (i: number) => setIngredients(ingredients.filter((_, idx) => idx !== i));
  const updateIngredient = (i: number, field: string, value: string) => {
    const updated = [...ingredients];
    updated[i] = { ...updated[i], [field]: value };
    setIngredients(updated);
  };

  const addStep = () => setSteps([...steps, ""]);
  const removeStep = (i: number) => setSteps(steps.filter((_, idx) => idx !== i));
  const updateStep = (i: number, value: string) => {
    const updated = [...steps];
    updated[i] = value;
    setSteps(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.patch(`/recipes/${id}`, {
        title,
        description,
        cuisine_type: cuisineType,
        prep_time_minutes: prepTime,
        cook_time_minutes: cookTime,
        servings,
        ingredients: ingredients.filter((i) => i.name.trim()),
        steps: steps.filter((s) => s.trim()),
      });
      router.push(`/recipes/${id}`);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Failed to update recipe.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: "100%", padding: "9px 14px", borderRadius: 8, border: "0.5px solid var(--border)", fontSize: 14, outline: "none", background: "var(--card-bg)" };
  const labelStyle = { display: "block" as const, fontSize: 13, fontWeight: 500 as const, color: "var(--text-secondary)", marginBottom: 6 };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 64px" }}>
      <div style={{ marginBottom: 28 }}>
        <button onClick={() => router.back()} className="btn-secondary" style={{ padding: "6px 12px", fontSize: 13, marginBottom: 16 }}>← Back</button>
        <h1 style={{ fontSize: 24, fontWeight: 500, color: "var(--text-primary)" }}>Edit recipe</h1>
      </div>

      {error && (
        <div style={{ padding: "10px 14px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 18 }}>Basic info</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={labelStyle}>Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
              <div>
                <label style={labelStyle}>Cuisine</label>
                <input value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prep (min)</label>
                <input type="number" value={prepTime} onChange={(e) => setPrepTime(+e.target.value)} style={inputStyle} min={0} />
              </div>
              <div>
                <label style={labelStyle}>Cook (min)</label>
                <input type="number" value={cookTime} onChange={(e) => setCookTime(+e.target.value)} style={inputStyle} min={0} />
              </div>
              <div>
                <label style={labelStyle}>Servings</label>
                <input type="number" value={servings} onChange={(e) => setServings(+e.target.value)} style={inputStyle} min={1} />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 18 }}>Ingredients</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {ingredients.map((ing, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 8, alignItems: "center" }}>
                <input value={ing.name} onChange={(e) => updateIngredient(i, "name", e.target.value)} style={inputStyle} placeholder="Ingredient" />
                <input value={ing.quantity} onChange={(e) => updateIngredient(i, "quantity", e.target.value)} style={inputStyle} placeholder="Amount" />
                <input value={ing.unit} onChange={(e) => updateIngredient(i, "unit", e.target.value)} style={inputStyle} placeholder="Unit" />
                <button type="button" onClick={() => removeIngredient(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 20 }}>×</button>
              </div>
            ))}
            <button type="button" onClick={addIngredient} className="btn-secondary" style={{ fontSize: 13, alignSelf: "flex-start", marginTop: 4 }}>+ Add ingredient</button>
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 18 }}>Instructions</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {steps.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: 13, flexShrink: 0, marginTop: 6 }}>
                  {i + 1}
                </span>
                <textarea value={step} onChange={(e) => updateStep(i, e.target.value)} style={{ ...inputStyle, flex: 1, minHeight: 60, resize: "vertical" }} placeholder={`Step ${i + 1}...`} />
                <button type="button" onClick={() => removeStep(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 20, marginTop: 6 }}>×</button>
              </div>
            ))}
            <button type="button" onClick={addStep} className="btn-secondary" style={{ fontSize: 13, alignSelf: "flex-start", marginTop: 4 }}>+ Add step</button>
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", padding: 14, fontSize: 15 }}>
          {loading ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}