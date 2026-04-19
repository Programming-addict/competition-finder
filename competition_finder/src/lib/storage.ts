import type { CompetitionPost, Profile } from "../types";

const POSTS_KEY = "cf_posts_v1";
const PROFILE_KEY = "cf_profile_v1";

export function loadPosts(): CompetitionPost[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CompetitionPost[];
  } catch (e) {
    return [];
  }
}

export function savePosts(posts: CompetitionPost[]) {
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch (e) {
    // ignore
  }
}

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Profile;
  } catch (e) {
    return null;
  }
}

export function saveProfile(p: Profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch (e) {
    // ignore
  }
}
