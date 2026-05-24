"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

interface Props {
  recipeId: string;
  onClose: () => void;
}

export default function SaveToCollectionModal({ recipeId, onClose }: Props) {
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState("");
  const [creatingNew, setCreatingNew] = useState(false);

  const { data: collections } = useQuery({
    queryKey: ["collections"],
    queryFn: async () => {
      const { data } = await api.get("/collections");
      return data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (collectionId: string | null) => {
      await api.post(`/recipes/${recipeId}/save`, { collection_id: collectionId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-recipes"] });
      onClose();
    },
  });

  const createAndSaveMutation = useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.post("/collections", { name });
      await api.post(`/recipes/${recipeId}/save`, { collection_id: data.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({ queryKey: ["saved-recipes"] });
      onClose();
    },
  });

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div className="card" style={{ width: "100%", maxWidth: 400, padding: 24 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, color: "var(--text-primary)" }}>Save to collection</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: 20 }}>×</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
          <button onClick={() => saveMutation.mutate(null)} disabled={saveMutation.isPending}
            style={{ padding: "12px 16px", borderRadius: 10, border: "0.5px solid var(--border)", background: "var(--bg-primary)", cursor: "pointer", textAlign: "left", fontSize: 14, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>🔖</span>
            <span>Save without collection</span>
          </button>
          {collections?.map((c: any) => (
            <button key={c.id} onClick={() => saveMutation.mutate(c.id)} disabled={saveMutation.isPending}
              style={{ padding: "12px 16px", borderRadius: 10, border: "0.5px solid var(--border)", background: "var(--bg-primary)", cursor: "pointer", textAlign: "left", fontSize: 14, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>📁</span>
              <div>
                <div style={{ fontWeight: 500 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.recipe_count} recipes</div>
              </div>
            </button>
          ))}
        </div>

        {creatingNew ? (
          <form onSubmit={(e) => { e.preventDefault(); if (newName.trim()) createAndSaveMutation.mutate(newName.trim()); }} style={{ display: "flex", gap: 8 }}>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Collection name..." className="input" style={{ flex: 1 }} autoFocus required />
            <button type="submit" className="btn-primary" style={{ fontSize: 13 }} disabled={createAndSaveMutation.isPending}>Save</button>
          </form>
        ) : (
          <button onClick={() => setCreatingNew(true)} className="btn-secondary" style={{ width: "100%", justifyContent: "center", fontSize: 13 }}>
            + New collection
          </button>
        )}
      </div>
    </div>
  );
}