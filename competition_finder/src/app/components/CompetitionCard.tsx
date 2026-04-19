"use client";
import { CompetitionPost } from "../../types";

export default function CompetitionCard({
  post,
  onToggleInterested,
  now = new Date(),
}: {
  post: CompetitionPost;
  onToggleInterested?: (id: string) => void;
  now?: Date;
}) {
  const date = new Date(post.date);
  const daysLeft = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <article className="w-full rounded border p-4 bg-white">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">{post.title}</h3>
          <div className="mt-1 text-sm text-zinc-600">
            {post.category} • {post.location} • {new Date(post.date).toLocaleDateString()}
          </div>
          <p className="mt-2 text-sm text-zinc-700">{post.description}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {post.teamNeeded && (
              <span className="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700">Need teammates</span>
            )}
            {post.roles.map((r) => (
              <span key={r} className="rounded bg-zinc-100 px-2 py-1 text-xs">
                {r}
              </span>
            ))}
            {daysLeft <= 7 && (
              <span className="rounded bg-red-100 px-2 py-1 text-xs text-red-700">Deadline soon</span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onToggleInterested && onToggleInterested(post.id);
            }}
            className="rounded-md border px-3 py-1 text-sm"
          >
            {post.interested.length > 0 ? `Interested (${post.interested.length})` : "I'm interested"}
          </button>
        </div>
      </div>
    </article>
  );
}
