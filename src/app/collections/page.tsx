"use client";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CollectionsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated]);

  const { data: collections, isLoading } = useQuery({
    queryKey: ["collections"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get("/collections");
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/collections", { name });
      return data;
    },
    onSuccess: () => {
      setNewName("");
      setCreating(false);
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim()) createMutation.mutate(newName.trim());
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 16px 64px" }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>My Collections</h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>Organize your saved recipes into collections.</p>
        </div>
        <button onClick={() => setCreating(!creating)} className="btn-primary" style={{ fontSize: 13 }}>
          + New collection
        </button>
      </div>

      {creating && (
        <div className="card" style={{ padding: 20, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 14 }}>Create collection</h2>
          <form onSubmit={handleCreate} style={{ display: "flex", gap: 10 }}>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Weeknight Dinners, Desserts..."
              className="input"
              style={{ flex: 1 }}
              autoFocus
              required
            />
            <button type="submit" className="btn-primary" disabled={createMutation.isPending} style={{ fontSize: 13, whiteSpace: "nowrap" }}>
              {createMutation.isPending ? "Creating..." : "Create"}
            </button>
            <button type="button" onClick={() => setCreating(false)} className="btn-secondary" style={{ fontSize: 13 }}>
              Cancel
            </button>
          </form>
        </div>
      )}

      {isLoading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {[1,2,3].map(i => (
            <div key={i} className="card" style={{ padding: 20, height: 100 }}>
              <div style={{ height: 16, background: "var(--bg-tertiary)", borderRadius: 6, width: "60%", marginBottom: 10 }} />
              <div style={{ height: 12, background: "var(--bg-tertiary)", borderRadius: 6, width: "40%" }} />
            </div>
          ))}
        </div>
      ) : collections?.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 16px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
          <p style={{ color: "var(--text-muted)", fontSize: 15, marginBottom: 8 }}>No collections yet.</p>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 24 }}>Create a collection to organize your saved recipes.</p>
          <button onClick={() => setCreating(true)} className="btn-primary">Create your first collection</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {collections?.map((c: any) => (
            <Link key={c.id} href={`/collections/${c.id}`} style={{ textDecoration: "none" }}>
              <div className="card" style={{ padding: 20, cursor: "pointer", transition: "box-shadow 0.2s" }}>
                <div style={{ fontSize: 28, marginBottom: 12 }}>📁</div>
                <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 6 }}>{c.name}</h3>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  {c.recipe_count} {c.recipe_count === 1 ? "recipe" : "recipes"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}