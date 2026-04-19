"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, signInWithGoogle, signInWithEmail, signUpWithEmail, createPost, onAuthStateChanged } from "../../lib/firebase";
import type { CompetitionPost } from "../../types";

export default function CreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState("AI");
  const [location, setLocation] = useState("Online");
  const [teamNeeded, setTeamNeeded] = useState(false);
  const [roles, setRoles] = useState("");
  const [teamSize, setTeamSize] = useState(1);
  const [description, setDescription] = useState("");
  const [eligibility, setEligibility] = useState("");
  const [officialLink, setOfficialLink] = useState("");
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub && unsub();
  }, []);

  async function handleSignInWithGoogle() {
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
      alert("Sign-in failed");
    }
  }

  async function handleSignInEmail() {
    const email = prompt("Email:");
    const pw = prompt("Password:");
    if (!email || !pw) return;
    try {
      await signInWithEmail(email, pw);
    } catch (e) {
      // try sign up
      try {
        await signUpWithEmail(email, pw);
      } catch (err) {
        console.error(err);
        alert("Email sign-in failed");
      }
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      alert("You must be signed in to create a post.");
      return;
    }
    (async () => {
      const id = await createPost({
        title,
        date: new Date(date).toISOString(),
        category,
        location,
        teamNeeded,
        roles: roles.split(",").map((r) => r.trim()).filter(Boolean),
        teamSize,
        description,
        eligibility,
        officialLink,
        interested: [],
        teammateRequests: [],
        authorId: user.uid,
        authorEmail: user.email || null,
      });
      router.push(`/competition/${id}`);
    })();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Create competition post</h1>
      {!user && (
        <div className="mb-4">
          <div className="mb-2 text-sm text-zinc-700">You must sign in to create posts.</div>
          <div className="flex gap-2">
            <button onClick={handleSignInWithGoogle} className="rounded bg-red-600 px-3 py-1 text-white">Sign in with Google</button>
            <button onClick={handleSignInEmail} className="rounded border px-3 py-1">Sign in with Email</button>
          </div>
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="w-full rounded border px-2 py-1" />
        <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded border px-2 py-1" />
        <div className="flex gap-2">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded border px-2 py-1">
            <option>AI</option>
            <option>Coding</option>
            <option>Robotics</option>
          </select>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className="rounded border px-2 py-1">
            <option>Online</option>
            <option>Bangkok</option>
            <option>Other</option>
          </select>
        </div>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full rounded border px-2 py-1" />
        <input value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="Eligibility" className="w-full rounded border px-2 py-1" />
        <input value={officialLink} onChange={(e) => setOfficialLink(e.target.value)} placeholder="Official link" className="w-full rounded border px-2 py-1" />
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={teamNeeded} onChange={(e) => setTeamNeeded(e.target.checked)} /> Need teammates
          </label>
          <input value={roles} onChange={(e) => setRoles(e.target.value)} placeholder="Roles (comma separated)" className="rounded border px-2 py-1" />
          <input type="number" value={teamSize} min={1} onChange={(e) => setTeamSize(Number(e.target.value))} className="w-20 rounded border px-2 py-1" />
        </div>
        <div>
          <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-white">Create post</button>
        </div>
      </form>
    </div>
  );
}
