"use client";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-green-600 font-medium text-lg">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a9 9 0 0 1 9 9c0 3.18-1.65 5.98-4.13 7.6L12 22l-4.87-3.4A9 9 0 0 1 3 11a9 9 0 0 1 9-9z"/>
            <path d="M12 6v6l3 3"/>
          </svg>
          Reciply
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/" className="btn-secondary text-sm px-3 py-1.5 hidden sm:flex">Browse</Link>
          <Link href="/generate" className="btn-secondary text-sm px-3 py-1.5 hidden sm:flex">AI Generate</Link>

          {isAuthenticated ? (
            <>
              <Link href="/profile" className="btn-secondary text-sm px-3 py-1.5">
                {user?.username}
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm px-3 py-1.5">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary text-sm px-3 py-1.5">Sign in</Link>
              <Link href="/register" className="btn-primary text-sm px-3 py-1.5">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}