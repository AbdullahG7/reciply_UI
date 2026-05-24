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

const FOOD_PHOTOS: Record<string, string> = {
  pizza: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=280&fit=crop",
  pasta: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&h=280&fit=crop",
  chicken: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=400&h=280&fit=crop",
  roast: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=400&h=280&fit=crop",
  curry: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=280&fit=crop",
  thai: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=280&fit=crop",
  pad: "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=400&h=280&fit=crop",
  ramen: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&h=280&fit=crop",
  pho: "https://images.unsplash.com/photo-1576577445504-6af96477db52?w=400&h=280&fit=crop",
  sushi: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=280&fit=crop",
  salad: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=280&fit=crop",
  greek: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=280&fit=crop",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=280&fit=crop",
  tacos: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=280&fit=crop",
  mexican: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&h=280&fit=crop",
  soup: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=280&fit=crop",
  french: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=280&fit=crop",
  onion: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=280&fit=crop",
  steak: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=400&h=280&fit=crop",
  beef: "https://images.unsplash.com/photo-1588347818036-ca5d0b6a45e1?w=400&h=280&fit=crop",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=280&fit=crop",
  chocolate: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=280&fit=crop",
  lava: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&h=280&fit=crop",
  tiramisu: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400&h=280&fit=crop",
  pancakes: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=400&h=280&fit=crop",
  banana: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=400&h=280&fit=crop",
  toast: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=280&fit=crop",
  egg: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=280&fit=crop",
  avocado: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=280&fit=crop",
  bowl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=280&fit=crop",
  buddha: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=280&fit=crop",
  vegan: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=280&fit=crop",
  risotto: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=280&fit=crop",
  mushroom: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400&h=280&fit=crop",
  paella: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=400&h=280&fit=crop",
  spanish: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=400&h=280&fit=crop",
  bibimbap: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=280&fit=crop",
  korean: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=280&fit=crop",
  shakshuka: "https://images.unsplash.com/photo-1590412200988-a436970781fa?w=400&h=280&fit=crop",
  bread: "https://images.unsplash.com/photo-1549931319-a545dcf3bc7c?w=400&h=280&fit=crop",
  sandwich: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=280&fit=crop",
  smoothie: "https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=400&h=280&fit=crop",
  pudding: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=280&fit=crop",
  chia: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=280&fit=crop",
  coconut: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=280&fit=crop",
  mango: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=280&fit=crop",
  lemon: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=400&h=280&fit=crop",
  herb: "https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=400&h=280&fit=crop",
  japanese: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&h=280&fit=crop",
  indian: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=280&fit=crop",
  fish: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=280&fit=crop",
  shrimp: "https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=400&h=280&fit=crop",
};

const FALLBACK_PHOTOS = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=280&fit=crop",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=400&h=280&fit=crop",
];

function getImageUrl(title: string, id: string): string {
  const words = title.toLowerCase().split(/\s+/);
  for (const word of words) {
    if (FOOD_PHOTOS[word]) return FOOD_PHOTOS[word];
  }
  const seed = id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return FALLBACK_PHOTOS[seed % FALLBACK_PHOTOS.length];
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