"use client";
import Link from "next/link";
import useLang from "./LanguageProvider";
import { useEffect, useState } from "react";
import { auth, signInWithGoogle, signInWithEmail, signOutUser, onAuthStateChanged } from "../../lib/firebase";

export default function TopNav() {
  const { lang, toggle, t } = useLang();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub && unsub();
  }, []);

  return (
    <header className="w-full border-b bg-white/60 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg font-semibold">
            Competition Finder
          </Link>
          <span className="text-sm text-zinc-500">Thailand</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link href="/" className="text-sm text-zinc-700 hover:underline">
            {t("feed")}
          </Link>
          <Link href="/create" className="text-sm text-zinc-700 hover:underline">
            {t("create")}
          </Link>
          <Link href="/profile" className="text-sm text-zinc-700 hover:underline">
            {t("profile")}
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-zinc-700">{user.email}</span>
              <button onClick={() => signOutUser()} className="text-sm rounded border px-2 py-1">Sign out</button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => signInWithGoogle()} className="text-sm rounded bg-red-600 px-2 py-1 text-white">Sign in</button>
            </div>
          )}
          <button
            onClick={toggle}
            className="ml-3 rounded border px-3 py-1 text-sm"
            aria-label="Toggle language"
          >
            {lang === "en" ? "EN" : "TH"}
          </button>
        </nav>
      </div>
    </header>
  );
}
