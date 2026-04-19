import type { CompetitionPost } from "../types";

export const MOCK_POSTS: CompetitionPost[] = [
  {
    id: "1",
    title: "National AI Challenge 2026",
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString(),
    category: "AI",
    location: "Bangkok",
    teamNeeded: true,
    roles: ["Python", "ML"],
    teamSize: 3,
    description: "A national AI competition open to high school students.",
    eligibility: "High school, age 13-18",
    officialLink: "https://example.com/ai-challenge",
    interested: [],
    teammateRequests: [],
  },
  {
    id: "2",
    title: "Online Coding Marathon",
    date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
    category: "Coding",
    location: "Online",
    teamNeeded: false,
    roles: [],
    teamSize: 1,
    description: "A 24-hour coding marathon for university students.",
    eligibility: "University students",
    officialLink: "https://example.com/coding-marathon",
    interested: [],
    teammateRequests: [],
  },
];
