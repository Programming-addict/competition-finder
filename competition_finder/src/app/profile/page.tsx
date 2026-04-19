"use client";
import { useEffect, useState } from "react";
import { loadProfile, saveProfile } from "../../lib/storage";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>({});

  useEffect(() => {
    const p = loadProfile();
    if (p) setProfile(p);
  }, []);

  function save(e: React.FormEvent) {
    e.preventDefault();
    saveProfile(profile);
    alert("Saved");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-semibold mb-4">Profile</h1>
      <form onSubmit={save} className="space-y-3">
        <input value={profile.name || ""} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Name" className="w-full rounded border px-2 py-1" />
        <input value={profile.ageGroup || ""} onChange={(e) => setProfile({ ...profile, ageGroup: e.target.value })} placeholder="Age group" className="w-full rounded border px-2 py-1" />
        <input value={profile.skills || ""} onChange={(e) => setProfile({ ...profile, skills: e.target.value.split(",").map((s) => s.trim()) })} placeholder="Skills (comma separated)" className="w-full rounded border px-2 py-1" />
        <input value={profile.availability || ""} onChange={(e) => setProfile({ ...profile, availability: e.target.value })} placeholder="Availability" className="w-full rounded border px-2 py-1" />
        <div>
          <button type="submit" className="rounded bg-blue-600 px-3 py-1 text-white">Save profile</button>
        </div>
      </form>
    </div>
  );
}
