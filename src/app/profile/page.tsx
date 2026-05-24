"use client";
import { useAuthStore } from "@/store/authStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";

const DIETARY_OPTIONS = ["Vegan", "Vegetarian", "Gluten-free", "Dairy-free", "Nut-free", "Keto"];

export default function ProfilePage() {
  const { user, isAuthenticated, logout, fetchMe } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"recipes" | "saved" | "collections">("recipes");

  // Password change
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");

  // Edit profile
  const [editingProfile, setEditingProfile] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newDietary, setNewDietary] = useState<string[]>([]);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");

  // Collections
  const [newCollectionName, setNewCollectionName] = useState("");
  const [creatingCollection, setCreatingCollection] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { router.push("/login"); return; }
    fetchMe();
  }, [isAuthenticated]);

  useEffect(() => {
    if (user) {
      setNewUsername(user.username);
      setNewDietary(user.dietary_preferences);
    }
  }, [user]);

  const { data: allRecipes } = useQuery({
    queryKey: ["all-recipes-profile"],
    enabled: isAuthenticated && !!user,
    queryFn: async () => {
      const { data } = await api.get("/recipes?limit=50&sort=newest");
      return data;
    },
  });

  const myRecipes = allRecipes?.results?.filter((r: any) => r.user_id === user?.id) ?? [];

  const { data: savedRecipes } = useQuery({
    queryKey: ["saved-recipes"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get("/users/me/saved");
      return data;
    },
  });

  const { data: collections } = useQuery({
    queryKey: ["collections"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const { data } = await api.get("/collections");
      return data;
    },
  });

  const createCollectionMutation = useMutation({
    mutationFn: async (name: string) => api.post("/collections", { name }),
    onSuccess: () => {
      setNewCollectionName("");
      setCreatingCollection(false);
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(""); setPwError("");
    try {
      await api.post("/auth/change-password", { current_password: currentPw, new_password: newPw });
      setPwMsg("Password changed successfully.");
      setCurrentPw(""); setNewPw("");
      setChangingPassword(false);
    } catch (err: any) {
      setPwError(err?.response?.data?.detail || "Failed to change password.");
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(""); setProfileError("");
    try {
      await api.patch("/auth/me", {
        username: newUsername,
        dietary_preferences: newDietary.map((d) => d.toLowerCase()),
      });
      await fetchMe();
      setProfileMsg("Profile updated successfully.");
      setEditingProfile(false);
    } catch (err: any) {
      setProfileError(err?.response?.data?.detail || "Failed to update profile.");
    }
  };

  const toggleDietary = (pref: string) => {
    setNewDietary((prev) => prev.includes(pref.toLowerCase())
      ? prev.filter((p) => p !== pref.toLowerCase())
      : [...prev, pref.toLowerCase()]
    );
  };

  const handleLogout = async () => { await logout(); router.push("/"); };

  if (!user) return null;
  const initials = user.username.slice(0, 2).toUpperCase();
  const inputStyle = { width: "100%", padding: "9px 14px", borderRadius: 8, border: "0.5px solid var(--border)", fontSize: 14, outline: "none" };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 16px 64px" }}>

      {/* Profile header */}
      <div className="card" style={{ padding: 28, marginBottom: 24, display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 500, flexShrink: 0 }}>
          {initials}
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 20, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>{user.username}</h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", marginBottom: user.dietary_preferences.length ? 8 : 0 }}>{user.email}</p>
          {user.dietary_preferences.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {user.dietary_preferences.map((pref) => (
                <span key={pref} className="tag" style={{ textTransform: "capitalize" }}>{pref}</span>
              ))}
            </div>
          )}
          {profileMsg && <p style={{ fontSize: 13, color: "var(--green-600)", marginTop: 8 }}>{profileMsg}</p>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link href="/recipes/new" className="btn-primary" style={{ fontSize: 13, padding: "6px 14px", textAlign: "center" }}>+ New recipe</Link>
          <button onClick={() => { setEditingProfile(!editingProfile); setChangingPassword(false); }} className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Edit profile</button>
          <button onClick={() => { setChangingPassword(!changingPassword); setEditingProfile(false); }} className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Change password</button>
          <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px", color: "#A32D2D", borderColor: "#F7C1C1" }}>Sign out</button>
        </div>
      </div>

      {/* Edit profile form */}
      {editingProfile && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 16 }}>Edit profile</h2>
          {profileError && <div style={{ padding: "10px 14px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", fontSize: 13, marginBottom: 16 }}>{profileError}</div>}
          <form onSubmit={handleProfileUpdate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Username</label>
              <input value={newUsername} onChange={(e) => setNewUsername(e.target.value)} style={inputStyle} required minLength={3} maxLength={30} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 10 }}>Dietary preferences</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {DIETARY_OPTIONS.map((pref) => (
                  <button key={pref} type="button" onClick={() => toggleDietary(pref)}
                    style={{ padding: "5px 12px", borderRadius: 20, fontSize: 12, cursor: "pointer", border: "0.5px solid", transition: "all 0.15s",
                      borderColor: newDietary.includes(pref.toLowerCase()) ? "var(--green-200)" : "#d0d0c8",
                      background: newDietary.includes(pref.toLowerCase()) ? "var(--green-50)" : "transparent",
                      color: newDietary.includes(pref.toLowerCase()) ? "var(--green-600)" : "#666",
                    }}>
                    {pref}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="btn-primary" style={{ fontSize: 13 }}>Save changes</button>
              <button type="button" onClick={() => setEditingProfile(false)} className="btn-secondary" style={{ fontSize: 13 }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Change password */}
      {changingPassword && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "var(--text-primary)", marginBottom: 16 }}>Change password</h2>
          {pwMsg && <div style={{ padding: "10px 14px", background: "#EAF3DE", border: "0.5px solid #C0DD97", borderRadius: 8, color: "#3B6D11", fontSize: 13, marginBottom: 16 }}>{pwMsg}</div>}
          {pwError && <div style={{ padding: "10px 14px", background: "#FCEBEB", border: "0.5px solid #F7C1C1", borderRadius: 8, color: "#A32D2D", fontSize: 13, marginBottom: 16 }}>{pwError}</div>}
          <form onSubmit={handlePasswordChange} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>Current password</label>
              <input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 6 }}>New password</label>
              <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} style={inputStyle} required minLength={8} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="btn-primary" style={{ fontSize: 13 }}>Save</button>
              <button type="button" onClick={() => setChangingPassword(false)} className="btn-secondary" style={{ fontSize: 13 }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {[
          { label: "My recipes", value: myRecipes.length },
          { label: "Saved", value: savedRecipes?.total ?? 0 },
          { label: "Collections", value: collections?.length ?? 0 },
          { label: "Member since", value: new Date(user.created_at).toLocaleDateString("en", { month: "short", year: "numeric" }) },
        ].map(({ label, value }) => (
          <div key={label} style={{ background: "var(--card-bg)", border: "0.5px solid var(--border)", borderRadius: 12, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 500, color: "var(--green-400)", marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "0.5px solid var(--border)", marginBottom: 20 }}>
        {(["recipes", "saved", "collections"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "10px 20px", background: "none", border: "none", cursor: "pointer", fontSize: 14, fontWeight: tab === t ? 500 : 400, color: tab === t ? "var(--green-400)" : "#888", borderBottom: tab === t ? "2px solid var(--green-400)" : "2px solid transparent", marginBottom: -1, transition: "all 0.15s" }}>
            {t === "recipes" ? "My Recipes" : t === "saved" ? "Saved" : "Collections"}
          </button>
        ))}
      </div>

      {tab === "recipes" && (
        myRecipes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 16px" }}>
            <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>No recipes yet.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <Link href="/recipes/new" className="btn-primary" style={{ display: "inline-flex" }}>Create a recipe</Link>
              <Link href="/generate" className="btn-secondary" style={{ display: "inline-flex" }}>Generate with AI</Link>
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {myRecipes.map((recipe: any) => <RecipeCard key={recipe.id} recipe={recipe} />)}
          </div>
        )
      )}

      {tab === "saved" && (
        savedRecipes?.results?.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 16px" }}>
            <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>No saved recipes yet.</p>
            <Link href="/" className="btn-primary" style={{ display: "inline-flex" }}>Browse recipes</Link>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {savedRecipes?.results?.map((recipe: any) => <RecipeCard key={recipe.id} recipe={recipe} />)}
          </div>
        )
      )}

      {tab === "collections" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <button onClick={() => setCreatingCollection(!creatingCollection)} className="btn-primary" style={{ fontSize: 13 }}>+ New collection</button>
          </div>
          {creatingCollection && (
            <div className="card" style={{ padding: 16, marginBottom: 16 }}>
              <form onSubmit={(e) => { e.preventDefault(); if (newCollectionName.trim()) createCollectionMutation.mutate(newCollectionName.trim()); }} style={{ display: "flex", gap: 8 }}>
                <input value={newCollectionName} onChange={(e) => setNewCollectionName(e.target.value)} placeholder="e.g. Weeknight Dinners..." className="input" style={{ flex: 1 }} autoFocus required />
                <button type="submit" className="btn-primary" style={{ fontSize: 13 }} disabled={createCollectionMutation.isPending}>Create</button>
                <button type="button" onClick={() => setCreatingCollection(false)} className="btn-secondary" style={{ fontSize: 13 }}>Cancel</button>
              </form>
            </div>
          )}
          {collections?.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 16px" }}>
              <p style={{ color: "var(--text-muted)", marginBottom: 16 }}>No collections yet.</p>
              <button onClick={() => setCreatingCollection(true)} className="btn-primary">Create your first collection</button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
              {collections?.map((c: any) => (
                <Link key={c.id} href={`/collections/${c.id}`} style={{ textDecoration: "none" }}>
                  <div className="card" style={{ padding: 20, cursor: "pointer" }}>
                    <div style={{ fontSize: 28, marginBottom: 10 }}>📁</div>
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)", marginBottom: 4 }}>{c.name}</h3>
                    <p style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.recipe_count} {c.recipe_count === 1 ? "recipe" : "recipes"}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}