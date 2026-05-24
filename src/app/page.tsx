"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import RecipeCard from "@/components/RecipeCard";
import Link from "next/link";

const DIETARY_FILTERS = ["Vegan", "Vegetarian", "Gluten-free", "Dairy-free"];
const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Top rated", value: "top_rated" },
  { label: "Most commented", value: "most_commented" },
  { label: "Oldest", value: "oldest" },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dietary, setDietary] = useState("");
  const [sort, setSort] = useState("newest");
  const [maxTime, setMaxTime] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["recipes", searchQuery, dietary, sort, maxTime],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.set("q", searchQuery);
      if (dietary) params.set("dietary", dietary.toLowerCase());
      if (sort) params.set("sort", sort);
      if (maxTime) params.set("max_prep_time", maxTime);
      params.set("limit", "12");
      const { data } = await api.get(`/recipes?${params}`);
      return data;
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(search);
  };

  return (
    <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 16px" }}>

      {/* Hero */}
      <div style={{ padding: "40px 0 28px", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 20, background: "var(--green-50)", color: "var(--green-400)", fontSize: 12, marginBottom: 16 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          AI-powered recipe discovery
        </div>
        <h1 className="hero-title" style={{ marginBottom: 12 }}>
          Discover recipes you'll<br />
          <span style={{ color: "var(--green-400)" }}>actually love</span>
        </h1>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 440, margin: "0 auto 24px" }}>
          Browse recipes, generate new ones with AI, and find substitutions for any ingredient.
        </p>

        <form onSubmit={handleSearch} style={{ display: "flex", maxWidth: 520, margin: "0 auto", borderRadius: 12, overflow: "hidden", border: "0.5px solid var(--border)", background: "var(--card-bg)" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes, ingredients, cuisines..."
            style={{ flex: 1, padding: "12px 16px", fontSize: 14, outline: "none", background: "transparent", border: "none", color: "var(--text-primary)" }}
          />
          <button type="submit" className="btn-primary" style={{ borderRadius: 0, padding: "12px 20px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Search
          </button>
        </form>
      </div>

      {/* AI Banner */}
      <div style={{ marginBottom: 24, padding: "16px 20px", borderRadius: 12, background: "var(--green-50)", border: "0.5px solid var(--green-100)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--green-600)", marginBottom: 2 }}>Out of ideas? Let AI cook.</h3>
          <p style={{ fontSize: 13, color: "var(--green-400)" }}>Tell us what's in your fridge and get a recipe in seconds.</p>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <Link href="/generate" className="btn-primary" style={{ fontSize: 13 }}>Generate recipe</Link>
          <Link href="/assistant" className="btn-secondary" style={{ fontSize: 13 }}>🤖 Assistant</Link>
        </div>
      </div>

      {/* Filters */}
      <div style={{ marginBottom: 20 }}>
        <div className="filter-row" style={{ marginBottom: 12 }}>
          <button onClick={() => setDietary("")}
            style={{ padding: "6px 14px", borderRadius: 20, fontSize: 13, border: "0.5px solid", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s",
              background: !dietary ? "var(--green-50)" : "transparent",
              borderColor: !dietary ? "var(--green-200)" : "var(--border)",
              color: !dietary ? "var(--green-600)" : "var(--text-secondary)",
            }}>All</button>
          {DIETARY_FILTERS.map((f) => (
            <button key={f} onClick={() => setDietary(dietary === f ? "" : f)}
              style={{ padding: "6px 14px", borderRadius: 20, fontSize: 13, border: "0.5px solid", cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.15s",
                background: dietary === f ? "var(--green-50)" : "transparent",
                borderColor: dietary === f ? "var(--green-200)" : "var(--border)",
                color: dietary === f ? "var(--green-600)" : "var(--text-secondary)",
              }}>{f}</button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginRight: 4 }}>{data?.total ?? 0} recipes</p>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <select value={maxTime} onChange={(e) => setMaxTime(e.target.value)}
              style={{ padding: "7px 12px", borderRadius: 8, border: "0.5px solid var(--border)", fontSize: 13, background: "var(--input-bg)", color: "var(--text-primary)", outline: "none" }}>
              <option value="">Any time</option>
              <option value="15">Under 15 min</option>
              <option value="30">Under 30 min</option>
              <option value="60">Under 1 hour</option>
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)}
              style={{ padding: "7px 12px", borderRadius: 8, border: "0.5px solid var(--border)", fontSize: 13, background: "var(--input-bg)", color: "var(--text-primary)", outline: "none" }}>
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Recipe grid */}
      {isLoading ? (
        <div className="recipe-grid" style={{ marginBottom: 48 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card" style={{ overflow: "hidden" }}>
              <div style={{ height: 160, background: "var(--bg-tertiary)" }} />
              <div style={{ padding: 12 }}>
                <div style={{ height: 14, background: "var(--bg-tertiary)", borderRadius: 6, width: "70%", marginBottom: 8 }} />
                <div style={{ height: 12, background: "var(--bg-tertiary)", borderRadius: 6, width: "50%" }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="recipe-grid" style={{ marginBottom: 48 }}>
          {data?.results?.map((recipe: any) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
          {data?.results?.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "64px 16px", color: "var(--text-muted)" }}>
              <p style={{ fontSize: 16, marginBottom: 8 }}>No recipes found</p>
              <p style={{ fontSize: 14, marginBottom: 20 }}>Try different filters or generate one with AI</p>
              <Link href="/generate" className="btn-primary">Generate a recipe</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}