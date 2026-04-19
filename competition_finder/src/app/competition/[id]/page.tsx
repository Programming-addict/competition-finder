"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { CompetitionPost } from "../../../types";
import { auth, subscribeToPost, toggleInterest, addTeammateRequest } from "../../../lib/firebase";

export default function CompetitionPage() {
  const params = useParams();
  const id = params?.id as string;
  const [post, setPost] = useState<CompetitionPost | null>(null);
  const [requestNote, setRequestNote] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = auth && (auth as any).onAuthStateChanged?.((u: any) => setUserId(u ? u.uid : null));
    return () => unsubAuth && unsubAuth();
  }, []);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeToPost(id, (p) => {
      setPost(p);
    });
    return () => unsub && unsub();
  }, [id]);

  async function handleToggleInterested() {
    if (!userId) {
      alert("Sign in to mark interest.");
      return;
    }
    if (!post) return;
    try {
      await toggleInterest(post.id, userId);
    } catch (e) {
      console.error(e);
      alert("Failed to update interest");
    }
  }

  async function addRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) {
      alert("Sign in to post a request.");
      return;
    }
    if (!post) return;
    const req = { id: String(Date.now()), author: userId, role: "any", note: requestNote };
    try {
      await addTeammateRequest(post.id, req);
      setRequestNote("");
    } catch (e) {
      console.error(e);
      alert("Failed to post request");
    }
  }

  if (!post) return <div className="p-6">Post not found.</div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-semibold">{post.title}</h1>
      <div className="mt-2 text-sm text-zinc-600">{post.category} • {post.location} • {new Date(post.date).toLocaleDateString()}</div>
      <p className="mt-4">{post.description}</p>
      <div className="mt-4 text-sm text-zinc-700">Eligibility: {post.eligibility}</div>
      {post.officialLink && (
        <div className="mt-2">
          Official: <a className="text-blue-600" href={post.officialLink} target="_blank" rel="noreferrer">Link</a>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button onClick={handleToggleInterested} className="rounded border px-3 py-1">{post.interested && post.interested.includes(userId || "") ? `Interested (${post.interested.length})` : "I'm interested"}</button>
      </div>

      <section className="mt-6">
        <h3 className="font-semibold">Teammate requests</h3>
        {(!post.teammateRequests || post.teammateRequests.length === 0) && <div className="text-sm text-zinc-600">No requests yet.</div>}
        <ul className="mt-2 space-y-2">
          {(post.teammateRequests || []).map((r: any) => (
            <li key={r.id} className="rounded border p-2">{r.author}: {r.note}</li>
          ))}
        </ul>

        <form onSubmit={addRequest} className="mt-3 flex gap-2">
          <input value={requestNote} onChange={(e) => setRequestNote(e.target.value)} placeholder="Looking for teammates – note/role" className="flex-1 rounded border px-2 py-1" />
          <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-white">Post</button>
        </form>
      </section>
    </div>
  );
}
