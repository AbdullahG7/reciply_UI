"use client";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
  const { user, isAuthenticated, logout, fetchMe } = useAuthStore();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { fetchMe(); }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--nav-bg)", borderBottom: "0.5px solid var(--border)" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 16px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>

        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--green-400)", fontWeight: 500, fontSize: 18, textDecoration: "none" }} onClick={() => setMenuOpen(false)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a9 9 0 0 1 9 9c0 3.18-1.65 5.98-4.13 7.6L12 22l-4.87-3.4A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
            <path d="M12 6v6l3 3"/>
          </svg>
          Reciply
        </Link>

        {/* Desktop links */}
        <div className="nav-hide-mobile" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Link href="/" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>Browse</Link>
          <Link href="/generate" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>AI Generate</Link>
          <Link href="/recognize" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>📷 Recognize</Link>
          <Link href="/assistant" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>🤖 Assistant</Link>
          {isAuthenticated ? (
            <>
              <Link href="/collections" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>Collections</Link>
              <Link href="/recipes/new" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>+ New</Link>
              <Link href="/profile" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-400)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 600, marginRight: 4 }}>
                  {user?.username?.[0]?.toUpperCase()}
                </span>
                {user?.username}
              </Link>
              <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary" style={{ fontSize: 13, padding: "6px 12px" }}>Sign in</Link>
              <Link href="/register" className="btn-primary" style={{ fontSize: 13, padding: "6px 12px" }}>Sign up</Link>
            </>
          )}
        </div>

        {/* Mobile right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isAuthenticated && (
            <Link href="/profile" className="nav-hide-desktop" style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-400)", display: "none", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
              {user?.username?.[0]?.toUpperCase()}
            </Link>
          )}
          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="nav-hamburger"
            style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 4, color: "var(--text-secondary)" }}
            aria-label="Menu"
          >
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: "var(--nav-bg)", borderTop: "0.5px solid var(--border)", padding: "12px 16px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
          {[
            { href: "/", label: "Browse" },
            { href: "/generate", label: "AI Generate" },
            { href: "/recognize", label: "📷 Dish Recognition" },
            { href: "/assistant", label: "🤖 Smart Assistant" },
          ].map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)}
              style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--text-primary)", textDecoration: "none", display: "block" }}>
              {label}
            </Link>
          ))}
          {isAuthenticated ? (
            <>
              <div style={{ height: "0.5px", background: "var(--border)", margin: "6px 0" }} />
              <Link href="/collections" onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--text-primary)", textDecoration: "none", display: "block" }}>Collections</Link>
              <Link href="/recipes/new" onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--text-primary)", textDecoration: "none", display: "block" }}>+ New Recipe</Link>
              <Link href="/profile" onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--text-primary)", textDecoration: "none", display: "block" }}>Profile</Link>
              <button onClick={handleLogout} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "#A32D2D", background: "none", border: "none", cursor: "pointer", textAlign: "left", width: "100%" }}>Sign out</button>
            </>
          ) : (
            <>
              <div style={{ height: "0.5px", background: "var(--border)", margin: "6px 0" }} />
              <Link href="/login" onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--text-primary)", textDecoration: "none", display: "block" }}>Sign in</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} style={{ padding: "10px 12px", borderRadius: 8, fontSize: 15, color: "var(--green-400)", fontWeight: 500, textDecoration: "none", display: "block" }}>Sign up</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .nav-hide-mobile { display: none !important; }
          .nav-hamburger { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}