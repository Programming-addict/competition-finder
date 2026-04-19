"use client";
import React from "react";

export default function FilterBar({
  filters,
  setFilters,
}: {
  filters: any;
  setFilters: (f: any) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={filters.ageGroup || ""}
        onChange={(e) => setFilters({ ...filters, ageGroup: e.target.value })}
        className="rounded border px-2 py-1"
      >
        <option value="">All ages</option>
        <option value="13-15">13-15</option>
        <option value="16-18">16-18</option>
        <option value="university">University</option>
      </select>

      <select
        value={filters.category || ""}
        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        className="rounded border px-2 py-1"
      >
        <option value="">All categories</option>
        <option value="AI">AI</option>
        <option value="Coding">Coding</option>
        <option value="Robotics">Robotics</option>
      </select>

      <select
        value={filters.location || ""}
        onChange={(e) => setFilters({ ...filters, location: e.target.value })}
        className="rounded border px-2 py-1"
      >
        <option value="">Any location</option>
        <option value="Online">Online</option>
        <option value="Bangkok">Bangkok</option>
        <option value="Other">Other</option>
      </select>

      <select
        value={filters.teamStatus || ""}
        onChange={(e) => setFilters({ ...filters, teamStatus: e.target.value })}
        className="rounded border px-2 py-1"
      >
        <option value="">Any team status</option>
        <option value="need">Need teammates</option>
        <option value="have">Have team</option>
      </select>
    </div>
  );
}
