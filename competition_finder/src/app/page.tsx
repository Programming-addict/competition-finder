"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import FilterBar from "./components/FilterBar";
import CompetitionCard from "./components/CompetitionCard";
import { subscribeToPosts, toggleInterest as fbToggleInterest } from "../lib/firebase";
import { auth } from "../lib/firebase";
import type { CompetitionPost } from "../types";

export default function Home() {
  const [posts, setPosts] = useState<CompetitionPost[]>([]);
  const [filters, setFilters] = useState<any>({});

  useEffect(() => {
    const unsubscribe = subscribeToPosts((items: any[]) => {
      // map Firestore data to CompetitionPost shape where possible
      setPosts(
        items.map((it) => ({
          id: it.id,
          title: it.title || "",
          date: it.date || it.createdAt?.toDate?.()?.toISOString?.() || "",
          category: it.category || "",
          location: it.location || "",
          teamNeeded: !!it.teamNeeded,
          roles: it.roles || [],
          teamSize: it.teamSize || 1,
          description: it.description || "",
          eligibility: it.eligibility || "",
          officialLink: it.officialLink || "",
          interested: it.interested || [],
          teammateRequests: it.teammateRequests || [],
        }))
      );
    });
    return () => unsubscribe && unsubscribe();
  }, []);

  async function toggleInterested(id: string) {
    const user = auth.currentUser;
    if (!user) {
      alert("Sign in to mark interest.");
      return;
    }
    try {
      await fbToggleInterest(id, user.uid);
    } catch (e) {
      console.error(e);
      alert("Failed to update interest");
    }
  }

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.location && p.location !== filters.location) return false;
      if (filters.teamStatus === "need" && !p.teamNeeded) return false;
      if (filters.teamStatus === "have" && p.teamNeeded) return false;
      return true;
    });
  }, [posts, filters]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Discover competitions</h1>
        <Link href="/create" className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
          Add post
        </Link>
      </div>

      <div className="mb-4">
        <FilterBar filters={filters} setFilters={setFilters} />
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && <div className="text-sm text-zinc-600">No competitions found.</div>}
        {filtered.map((p) => (
          <Link href={`/competition/${p.id}`} key={p.id} className="block">
            <CompetitionCard post={p} onToggleInterested={toggleInterested} />
          </Link>
        ))}
      </div>
    </div>
  );
}
