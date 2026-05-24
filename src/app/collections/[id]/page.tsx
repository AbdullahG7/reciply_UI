"use client";
import { useAuthStore } from "@/store/authStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated]);

  const { data: collections } = useQuery({
    queryKey: ["collections"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get("/collections");
      return data;
    },
  });

  const collection = collections?.find((c: any) => c.id === id);

  const { data: saved } = useQuery({
    queryKey: ["saved-in-collection", id],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get(`/users/me/saved?collection_id=${id}`);
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/collections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      router.push("/collections");
    },
  });

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 16px 64px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <button onClick={() => router.back()} className="btn-secondary" style={{ padding: "6px 12px", fontSize: 13 }}>← Back</button>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>
            📁 {collection?.name ?? "Collection"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
            {saved?.total ?? 0} {saved?.total === 1 ? "recipe" : "recipes"}
          </p>
        </div>
        <button
          onClick={() => { if (confirm("Delete this collection?")) deleteMutation.mutate(); }}
          style={{ padding: "6px 14px", fontSize: 13, background: "none", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", cursor: "pointer" }}
        >
          Delete collection
        </button>
      </div>

      {saved?.results?.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 16px" }}>
          <p style={{ color: "var(--text-muted)", fontSize: 15, marginBottom: 16 }}>No recipes in this collection yet.</p>
          <Link href="/" className="btn-primary" style={{ display: "inline-flex" }}>Browse recipes</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {saved?.results?.map((recipe: any) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </div>
  );
}