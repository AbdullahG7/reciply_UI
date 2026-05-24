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

// Unsplash Source API — searches by keyword, returns relevant food photo
function getImageUrl(title: string, id: string): string {
  const keywords = encodeURIComponent(title.split(" ").slice(0, 3).join(" ") + " food");
  const seed = id.slice(0, 8);
  return `https://source.unsplash.com/400x300/?${keywords}&sig=${seed}`;
}

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
  const totalTime = recipe.prep_time_minutes + recipe.cook_time_minutes;

  return (
    <Link href={`/recipes/${recipe.id}`} className="card group block" style={{ textDecoration: "none", transition: "box-shadow 0.2s" }}>
      <div style={{ position: "relative", overflow: "hidden", height: 180, background: "#f0f0ea" }}>
        <img
          src={getImageUrl(recipe.title, recipe.id)}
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