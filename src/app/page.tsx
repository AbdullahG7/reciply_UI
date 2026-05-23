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
    <div className="max-w-6xl mx-auto px-4">
      {/* Hero */}
      <div className="py-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs mb-4" style={{ background: "var(--green-50)", color: "var(--green-600)" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          AI-powered recipe discovery
        </div>
        <h1 className="text-4xl font-medium text-gray-900 mb-3 leading-tight">
          Discover recipes you'll<br />
          <span style={{ color: "var(--green-400)" }}>actually love</span>
        </h1>
        <p className="text-gray-500 text-base mb-8 max-w-md mx-auto">
          Browse thousands of recipes, generate new ones with AI, and find substitutions for any ingredient.
        </p>

        <form onSubmit={handleSearch} className="flex max-w-xl mx-auto rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes, ingredients, cuisines..."
            className="flex-1 px-4 py-3 text-sm outline-none bg-transparent"
          />
          <button type="submit" className="btn-primary rounded-none px-5">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            Search
          </button>
        </form>
      </div>

      {/* AI Banner */}
      <div className="mb-8 p-5 rounded-xl flex items-center justify-between gap-4" style={{ background: "var(--green-50)", border: "0.5px solid var(--green-100)" }}>
        <div>
          <h3 className="text-sm font-medium mb-1" style={{ color: "var(--green-800)" }}>Out of ideas? Let AI cook.</h3>
          <p className="text-xs" style={{ color: "var(--green-600)" }}>Tell us what's in your fridge and get a recipe in seconds.</p>
        </div>
        <Link href="/generate" className="btn-primary whitespace-nowrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          Generate recipe
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <button
          onClick={() => setDietary("")}
          className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${!dietary ? "text-green-600 border-green-200" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
          style={!dietary ? { background: "var(--green-50)" } : {}}
        >
          All
        </button>
        {DIETARY_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setDietary(dietary === f ? "" : f)}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${dietary === f ? "text-green-600 border-green-200" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}
            style={dietary === f ? { background: "var(--green-50)" } : {}}
          >
            {f}
          </button>
        ))}

        <div className="flex items-center gap-2 ml-auto">
          <select
            value={maxTime}
            onChange={(e) => setMaxTime(e.target.value)}
            className="input py-1.5 text-sm w-auto"
          >
            <option value="">Any time</option>
            <option value="15">Under 15 min</option>
            <option value="30">Under 30 min</option>
            <option value="60">Under 1 hour</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input py-1.5 text-sm w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="bg-gray-100" style={{ height: 180 }} />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">{data?.total ?? 0} recipes found</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-12">
            {data?.results?.map((recipe: any) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
            {data?.results?.length === 0 && (
              <div className="col-span-full text-center py-16 text-gray-400">
                <p className="text-lg mb-2">No recipes found</p>
                <p className="text-sm">Try different filters or <Link href="/generate" className="text-green-600 underline">generate one with AI</Link></p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}