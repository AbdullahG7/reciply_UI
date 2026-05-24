"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

const FOOD_PHOTOS: Record<string, string> = {
  pizza: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&h=500&fit=crop",
  pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&h=500&fit=crop",
  chicken: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=800&h=500&fit=crop",
  roast: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=800&h=500&fit=crop",
  lemon: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=800&h=500&fit=crop",
  herb: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=800&h=500&fit=crop",
  curry: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&h=500&fit=crop",
  thai: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&h=500&fit=crop",
  pad: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800&h=500&fit=crop",
  ramen: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&h=500&fit=crop",
  pho: "https://images.unsplash.com/photo-1576577445504-6af96477db52?w=800&h=500&fit=crop",
  beef: "https://images.unsplash.com/photo-1588347818036-ca5d0b6a45e1?w=800&h=500&fit=crop",
  sushi: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800&h=500&fit=crop",
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=500&fit=crop",
  greek: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&h=500&fit=crop",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=500&fit=crop",
  tacos: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&h=500&fit=crop",
  mexican: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&h=500&fit=crop",
  soup: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&h=500&fit=crop",
  onion: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800&h=500&fit=crop",
  french: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=500&fit=crop",
  steak: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=800&h=500&fit=crop",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&h=500&fit=crop",
  chocolate: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&h=500&fit=crop",
  lava: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&h=500&fit=crop",
  tiramisu: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800&h=500&fit=crop",
  pancakes: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800&h=500&fit=crop",
  banana: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800&h=500&fit=crop",
  toast: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&h=500&fit=crop",
  egg: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&h=500&fit=crop",
  avocado: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&h=500&fit=crop",
  bowl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=500&fit=crop",
  buddha: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=500&fit=crop",
  vegan: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&h=500&fit=crop",
  risotto: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&h=500&fit=crop",
  mushroom: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800&h=500&fit=crop",
  paella: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&h=500&fit=crop",
  spanish: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&h=500&fit=crop",
  bibimbap: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=800&h=500&fit=crop",
  korean: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=800&h=500&fit=crop",
  shakshuka: "https://images.unsplash.com/photo-1590412200988-a436970781fa?w=800&h=500&fit=crop",
  mango: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=500&fit=crop",
  coconut: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=500&fit=crop",
  chia: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=500&fit=crop",
  pudding: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=500&fit=crop",
  japanese: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=800&h=500&fit=crop",
  indian: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&h=500&fit=crop",
  fish: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&h=500&fit=crop",
  shrimp: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=800&h=500&fit=crop",
  bread: "https://images.unsplash.com/photo-1549931319-a545dcf3bc7c?w=800&h=500&fit=crop",
};

const FALLBACK_PHOTOS = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=500&fit=crop",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&h=500&fit=crop",
];

function getImageUrl(title: string, id: string): string {
  const words = title.toLowerCase().split(/\s+/);
  for (const word of words) {
    if (FOOD_PHOTOS[word]) return FOOD_PHOTOS[word];
  }
  const seed = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return FALLBACK_PHOTOS[seed % FALLBACK_PHOTOS.length];
}

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user, apiKey, ensureApiKey } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [nutrition, setNutrition] = useState<any>(null);
  const [loadingNutrition, setLoadingNutrition] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState<string | null>(null);
  const [substitutions, setSubstitutions] = useState<any>(null);
  const [loadingSubstitutions, setLoadingSubstitutions] = useState(false);
  const [restriction, setRestriction] = useState("");

  const { data: recipe, isLoading } = useQuery({
    queryKey: ["recipe", id],
    queryFn: async () => {
      const { data } = await api.get(`/recipes/${id}`);
      return data;
    },
  });

  const { data: comments } = useQuery({
    queryKey: ["comments", id],
    queryFn: async () => {
      const { data } = await api.get(`/recipes/${id}/comments`);
      return data;
    },
  });

  const rateMutation = useMutation({
    mutationFn: async (score: number) => api.post(`/recipes/${id}/ratings`, { score }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["recipe", id] }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => api.post(`/recipes/${id}/save`, { collection_id: null }),
    onSuccess: () => setSaved(true),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => api.delete(`/recipes/${id}`),
    onSuccess: () => router.push("/profile"),
  });

  const commentMutation = useMutation({
    mutationFn: async () => api.post(`/recipes/${id}/comments`, { body: comment }),
    onSuccess: () => {
      setComment("");
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
      queryClient.invalidateQueries({ queryKey: ["recipe", id] });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => api.delete(`/recipes/${id}/comments/${commentId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["comments", id] }),
  });

  const handleNutrition = async () => {
    if (!recipe) return;
    setLoadingNutrition(true);
    try {
      const key = apiKey || await ensureApiKey();
      const ingredients = recipe.ingredients.map((i: any) => `${i.quantity} ${i.unit} ${i.name}`.trim());
      const { data } = await api.post("/ai/nutrition", { ingredients, servings: recipe.servings }, { headers: { "X-API-Key": key } });
      setNutrition(data);
    } catch {}
    setLoadingNutrition(false);
  };

  const handleSubstitute = async (ingredient: string) => {
    setSelectedIngredient(ingredient);
    setSubstitutions(null);
    setLoadingSubstitutions(true);
    try {
      const key = apiKey || await ensureApiKey();
      const { data } = await api.post("/ai/substitute",
        { ingredient, restriction: restriction || null },
        { headers: { "X-API-Key": key } }
      );
      setSubstitutions(data);
    } catch {}
    setLoadingSubstitutions(false);
  };

  if (isLoading) return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 16px" }}>
      <div style={{ height: 380, background: "#f0f0ea", borderRadius: 16, marginBottom: 24 }} />
      <div style={{ height: 28, background: "#f0f0ea", borderRadius: 8, width: "60%", marginBottom: 12 }} />
    </div>
  );

  if (!recipe) return (
    <div style={{ textAlign: "center", padding: "80px 16px" }}>
      <p style={{ color: "#888" }}>Recipe not found.</p>
      <Link href="/" className="btn-primary" style={{ display: "inline-flex", marginTop: 16 }}>Back to home</Link>
    </div>
  );

  const totalTime = recipe.prep_time_minutes + recipe.cook_time_minutes;
  const isOwner = user?.id === recipe.user_id;

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 16px 64px" }}>

      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <button onClick={() => router.back()} className="btn-secondary" style={{ padding: "6px 12px", fontSize: 13 }}>← Back</button>
        {isOwner && (
          <div style={{ display: "flex", gap: 8 }}>
            <Link href={`/recipes/${id}/edit`} className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Edit recipe</Link>
            <button
              onClick={() => { if (confirm("Delete this recipe?")) deleteMutation.mutate(); }}
              style={{ padding: "6px 14px", fontSize: 13, background: "none", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", cursor: "pointer" }}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Hero image */}
      <div style={{ borderRadius: 16, overflow: "hidden", marginBottom: 28, height: 380 }}>
        <img src={getImageUrl(recipe.title, id)} alt={recipe.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <div>
          {recipe.cuisine_type && <span className="tag" style={{ marginBottom: 8, display: "inline-block" }}>{recipe.cuisine_type}</span>}
          <h1 style={{ fontSize: 26, fontWeight: 500, color: "#1a1a1a", marginBottom: 8 }}>{recipe.title}</h1>
          {recipe.description && <p style={{ fontSize: 15, color: "#666", lineHeight: 1.6 }}>{recipe.description}</p>}
        </div>
        {isAuthenticated && !isOwner && (
          <button onClick={() => saveMutation.mutate()} disabled={saved} className="btn-secondary" style={{ whiteSpace: "nowrap", flexShrink: 0, color: saved ? "var(--green-600)" : undefined }}>
            {saved ? "✓ Saved" : "♡ Save"}
          </button>
        )}
      </div>

      {/* Meta */}
      <div style={{ display: "flex", gap: 20, fontSize: 14, color: "#666", marginBottom: 28, flexWrap: "wrap" }}>
        {totalTime > 0 && <span>⏱ {totalTime} min total</span>}
        {recipe.prep_time_minutes > 0 && <span>🔪 {recipe.prep_time_minutes} min prep</span>}
        {recipe.cook_time_minutes > 0 && <span>🍳 {recipe.cook_time_minutes} min cook</span>}
        {recipe.servings > 0 && <span>👥 {recipe.servings} servings</span>}
        {recipe.average_rating && <span style={{ color: "#BA7517", fontWeight: 500 }}>★ {recipe.average_rating}</span>}
        {recipe.comment_count > 0 && <span>💬 {recipe.comment_count} comments</span>}
      </div>

      {/* Ingredients + Nutrition */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, color: "#1a1a1a" }}>Ingredients</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {recipe.ingredients.map((ing: any, i: number) => (
              <li key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#444" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green-400)", flexShrink: 0 }} />
                <span style={{ fontWeight: 500 }}>{ing.quantity} {ing.unit}</span>
                <span style={{ flex: 1 }}>{ing.name}</span>
                <button
                  onClick={() => handleSubstitute(ing.name)}
                  title="Find substitutes"
                  style={{ background: "none", border: "0.5px solid #c0c0b8", borderRadius: 6, padding: "2px 8px", fontSize: 11, color: "#888", cursor: "pointer", whiteSpace: "nowrap" }}
                >
                  swap?
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, color: "#1a1a1a" }}>Nutrition</h2>
          {nutrition ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Calories", value: `${nutrition.calories} kcal` },
                { label: "Protein", value: `${nutrition.protein_g}g` },
                { label: "Carbs", value: `${nutrition.carbohydrates_g}g` },
                { label: "Fat", value: `${nutrition.fat_g}g` },
                { label: "Fiber", value: `${nutrition.fiber_g}g` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "#888" }}>{label}</span>
                  <span style={{ fontWeight: 500 }}>{value}</span>
                </div>
              ))}
              <p style={{ fontSize: 11, color: "#aaa", marginTop: 4 }}>{nutrition.disclaimer}</p>
            </div>
          ) : (
            <div style={{ textAlign: "center", paddingTop: 16 }}>
              <p style={{ fontSize: 13, color: "#888", marginBottom: 14 }}>AI-estimated nutrition for this recipe.</p>
              <button onClick={handleNutrition} className="btn-primary" disabled={loadingNutrition} style={{ fontSize: 13 }}>
                {loadingNutrition ? "Analyzing..." : "Analyze nutrition"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Substitutions panel */}
      {selectedIngredient && (
        <div className="card" style={{ padding: 20, marginBottom: 24, borderLeft: "3px solid var(--green-400)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ fontSize: 15, fontWeight: 500, color: "#1a1a1a" }}>
              Substitutes for <span style={{ color: "var(--green-600)" }}>{selectedIngredient}</span>
            </h2>
            <button onClick={() => { setSelectedIngredient(null); setSubstitutions(null); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa", fontSize: 18 }}>×</button>
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <input
              value={restriction}
              onChange={(e) => setRestriction(e.target.value)}
              placeholder="Dietary restriction (optional, e.g. vegan)"
              style={{ flex: 1, padding: "7px 12px", borderRadius: 8, border: "0.5px solid #c0c0b8", fontSize: 13, outline: "none" }}
            />
            <button onClick={() => handleSubstitute(selectedIngredient)} className="btn-primary" style={{ fontSize: 13 }}>
              {loadingSubstitutions ? "Finding..." : "Find"}
            </button>
          </div>

          {loadingSubstitutions && (
            <p style={{ fontSize: 13, color: "#888" }}>Finding substitutes...</p>
          )}

          {substitutions?.substitutions && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {substitutions.substitutions.map((sub: any, i: number) => (
                <div key={i} style={{ padding: "12px 14px", background: "var(--green-50)", borderRadius: 10, display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 500, fontSize: 14, color: "#1a1a1a" }}>{sub.substitute}</span>
                      <span style={{ fontSize: 11, padding: "1px 7px", borderRadius: 10, background: "#fff", color: "var(--green-600)", border: "0.5px solid var(--green-100)" }}>
                        {Math.round(sub.similarity_score * 100)}% match
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: "#666", margin: 0, lineHeight: 1.5 }}>{sub.effect}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="card" style={{ padding: 20, marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 20, color: "#1a1a1a" }}>Instructions</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 16 }}>
          {recipe.steps.map((step: string, i: number) => (
            <li key={i} style={{ display: "flex", gap: 16, fontSize: 14, color: "#444", lineHeight: 1.6 }}>
              <span style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: 13, flexShrink: 0 }}>
                {i + 1}
              </span>
              <span style={{ paddingTop: 4 }}>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Rating */}
      {isAuthenticated && !isOwner && (
        <div className="card" style={{ padding: 20, marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 12, color: "#1a1a1a" }}>Rate this recipe</h2>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} onClick={() => { setRating(star); rateMutation.mutate(star); }} onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)}
                style={{ fontSize: 28, background: "none", border: "none", cursor: "pointer", color: star <= (hoverRating || rating) ? "#BA7517" : "#ddd", transition: "color 0.1s" }}>
                ★
              </button>
            ))}
            {rating > 0 && <span style={{ fontSize: 13, color: "#888", marginLeft: 8 }}>Thanks for rating!</span>}
          </div>
        </div>
      )}

      {/* Comments */}
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 16, color: "#1a1a1a" }}>
          Comments {comments?.total > 0 && <span style={{ color: "#888", fontWeight: 400 }}>({comments.total})</span>}
        </h2>

        {isAuthenticated ? (
          <div className="card" style={{ padding: 16, marginBottom: 20 }}>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your thoughts..." className="input" style={{ minHeight: 80, resize: "vertical", marginBottom: 10 }} />
            <button onClick={() => commentMutation.mutate()} className="btn-primary" disabled={!comment.trim() || commentMutation.isPending} style={{ fontSize: 13 }}>
              {commentMutation.isPending ? "Posting..." : "Post comment"}
            </button>
          </div>
        ) : (
          <div style={{ padding: "14px 18px", background: "var(--green-50)", borderRadius: 10, marginBottom: 20, fontSize: 14, color: "var(--green-600)" }}>
            <Link href="/login" style={{ color: "var(--green-400)", fontWeight: 500, textDecoration: "none" }}>Sign in</Link> to leave a comment.
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {comments?.results?.map((c: any) => (
            <div key={c.id} className="card" style={{ padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 500 }}>
                  {c.username[0].toUpperCase()}
                </div>
                <span style={{ fontSize: 13, fontWeight: 500, color: "#1a1a1a" }}>{c.username}</span>
                <span style={{ fontSize: 12, color: "#aaa", marginLeft: "auto" }}>{new Date(c.created_at).toLocaleDateString()}</span>
                {user?.username === c.username && (
                  <button onClick={() => deleteCommentMutation.mutate(c.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ccc", fontSize: 16, padding: "0 4px" }} title="Delete">×</button>
                )}
              </div>
              <p style={{ fontSize: 14, color: "#444", lineHeight: 1.6, margin: 0 }}>{c.body}</p>
            </div>
          ))}
          {comments?.results?.length === 0 && (
            <p style={{ color: "#aaa", fontSize: 14, textAlign: "center", padding: "24px 0" }}>No comments yet. Be the first!</p>
          )}
        </div>
      </div>
    </div>
  );
}