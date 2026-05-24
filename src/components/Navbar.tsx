"use client";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Navbar() {
  const { user, isAuthenticated, logout, fetchMe } = useAuthStore();
  const router = useRouter();
  useEffect(() => { fetchMe(); }, []);
  const handleLogout = async () => { await logout(); router.push("/"); };

  return (
    <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "0.5px solid #e8e8e0" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 16px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--green-600)", fontWeight: 500, fontSize: 18, textDecoration: "none" }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a9 9 0 0 1 9 9c0 3.18-1.65 5.98-4.13 7.6L12 22l-4.87-3.4A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
            <path d="M12 6v6l3 3"/>
          </svg>
          Reciply
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link href="/" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Browse</Link>
          <Link href="/generate" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>AI Generate</Link>
          <Link href="/recognize" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>📷 Recognize</Link>
          <Link href="/assistant" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>🤖 Assistant</Link>
          {isAuthenticated ? (
            <>
              <Link href="/collections" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Collections</Link>
              <Link href="/recipes/new" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>+ New</Link>
              <Link href="/profile" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>
                <span style={{ width: 22, height: 22, borderRadius: "50%", background: "var(--green-50)", color: "var(--green-600)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, marginRight: 6 }}>
                  {user?.username?.[0]?.toUpperCase()}
                </span>
                {user?.username}
              </Link>
              <button onClick={handleLogout} className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Sign out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary" style={{ fontSize: 13, padding: "6px 14px" }}>Sign in</Link>
              <Link href="/register" className="btn-primary" style={{ fontSize: 13, padding: "6px 14px" }}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}