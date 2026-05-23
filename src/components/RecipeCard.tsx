import Link from "next/link";

interface Recipe {
  id: string;
  title: string;
  description: string;
  cuisine_type: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  servings: number;
  average_rating: number | null;
  comment_count: number;
}

const FOOD_IMAGES = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1516684732162-798a0062be99?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?w=400&h=300&fit=crop",
  "https://images.unsplash.com/photo-1536304993881-ff86e0c9f5d5?w=400&h=300&fit=crop",
];

function getImageUrl(id: string): string {
  const seed = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return FOOD_IMAGES[seed % FOOD_IMAGES.length];
}

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const totalTime = recipe.prep_time_minutes + recipe.cook_time_minutes;

  return (
    <Link href={`/recipes/${recipe.id}`} className="card group block" style={{ textDecoration: "none", transition: "box-shadow 0.2s" }}>
      <div style={{ position: "relative", overflow: "hidden", height: 180 }}>
        <img
          src={getImageUrl(recipe.id)}
          alt={recipe.title}
          style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
          loading="lazy"
        />
        {recipe.cuisine_type && (
          <span className="tag" style={{ position: "absolute", top: 8, left: 8, fontSize: 11 }}>
            {recipe.cuisine_type}
          </span>
        )}
      </div>

      <div style={{ padding: "12px" }}>
        <h3 style={{ fontWeight: 500, fontSize: 14, color: "#1a1a1a", marginBottom: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {recipe.title}
        </h3>
        {recipe.description && (
          <p style={{ fontSize: 12, color: "#888", marginBottom: 8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {recipe.description}
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "#888" }}>
          {totalTime > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
              {totalTime} min
            </span>
          )}
          {recipe.servings > 0 && (
            <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              {recipe.servings}
            </span>
          )}
          {recipe.average_rating && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, color: "#BA7517", fontWeight: 500, marginLeft: "auto" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              {recipe.average_rating}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}