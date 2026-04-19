# Competition Finder — Design Spec
**Date:** 2026-04-19  
**Status:** Approved

## Overview

A Thailand-focused web app where students discover competitions and find teammates in one place. Thai/English toggle throughout. Mobile-first. No complex social features — fast discovery and matching only.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 App Router + TypeScript | Already scaffolded; server components for SEO/speed |
| Styling | Tailwind CSS 4 | Already configured |
| Backend / DB | Supabase (PostgreSQL + Auth + Realtime) | Auth + DB + realtime in one free-tier service; auto-generated TypeScript types |
| i18n | next-intl | URL-based locale routing (`/th/...`, `/en/...`); pairs well with App Router |
| Deployment | Vercel | Native Next.js support |

---

## Routes

| Route | Purpose | Rendering |
|---|---|---|
| `/` | Redirect to `/th` or `/en` | — |
| `/[locale]` | Feed with filter bar | Server (data) + Client (filter state via URL params) |
| `/[locale]/competitions/[id]` | Competition detail | Server + Client islands |
| `/[locale]/competitions/create` | Create post | Client |
| `/[locale]/profile` | Edit profile | Client |
| `/[locale]/notifications` | Notification list | Client |
| `/[locale]/auth/login` | Login | Client |
| `/[locale]/auth/register` | Register | Client |

---

## Database Schema

```sql
-- Extends Supabase auth.users
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users,
  display_name text NOT NULL,
  skill_tags text[] DEFAULT '{}',         -- e.g. ['python', 'design', 'robotics']
  age_group text,                          -- 'middle' | 'high' | 'university' | 'open'
  availability text DEFAULT 'available',  -- 'available' | 'busy' | 'open_to_offers'
  language_pref text DEFAULT 'th'
);

CREATE TABLE competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_th text NOT NULL,
  title_en text NOT NULL,
  description_th text,
  description_en text,
  category text NOT NULL,      -- 'ai' | 'coding' | 'robotics' | 'design' | 'science' | 'other'
  location_type text NOT NULL, -- 'online' | 'bangkok' | 'other'
  location_detail text,        -- free-text when location_type = 'other', e.g. "Chiang Mai"
  deadline date NOT NULL,
  eligibility_th text,
  eligibility_en text,
  official_url text NOT NULL,
  created_by uuid REFERENCES profiles NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid REFERENCES competitions NOT NULL,
  user_id uuid REFERENCES profiles NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(competition_id, user_id)
);

CREATE TABLE teammate_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id uuid REFERENCES competitions NOT NULL,
  user_id uuid REFERENCES profiles NOT NULL,   -- person posting the request
  roles_needed text[] NOT NULL,                -- e.g. ['python_dev', 'ui_designer']
  team_size int NOT NULL,                      -- max team size
  current_size int NOT NULL DEFAULT 1,         -- current members (incl. poster)
  note_th text,
  note_en text,
  is_open boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles NOT NULL,   -- recipient
  type text NOT NULL,  -- 'new_interest' | 'teammate_request' | 'deadline_soon'
  competition_id uuid REFERENCES competitions,
  from_user_id uuid REFERENCES profiles,       -- null for system notifications
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
```

### Triggers

- On `INSERT INTO interests`: insert a `new_interest` notification for the competition's `created_by` user.
- On `INSERT INTO teammate_requests`: insert a `teammate_request` notification for the competition's `created_by` user (if poster ≠ creator).

### Indexes

```sql
CREATE INDEX ON competitions (deadline);
CREATE INDEX ON competitions (category);
CREATE INDEX ON competitions (location_type);
CREATE INDEX ON interests (competition_id);
CREATE INDEX ON teammate_requests (competition_id);
CREATE INDEX ON notifications (user_id, read);
```

---

## Component Map

```
src/
├── app/
│   └── [locale]/
│       ├── page.tsx                        ← Feed
│       ├── competitions/
│       │   ├── create/page.tsx             ← Create form
│       │   └── [id]/page.tsx               ← Detail page
│       ├── profile/page.tsx
│       ├── notifications/page.tsx
│       └── auth/
│           ├── login/page.tsx
│           └── register/page.tsx
├── components/
│   ├── CompetitionCard.tsx                 ← card: title, category badge, location, deadline, interest count, teammate chip
│   ├── FilterBar.tsx                       ← category chips, location select, age group select, "needs teammates" toggle
│   ├── InterestButton.tsx                  ← optimistic toggle; inserts/deletes interests row
│   ├── TeammateRequestCard.tsx             ← shows roles, slots remaining (team_size - current_size)
│   ├── TeammateRequestForm.tsx             ← create/edit a teammate request
│   ├── NotificationBell.tsx                ← realtime unread count badge + dropdown list
│   └── LanguageToggle.tsx                  ← TH/EN button; switches locale URL + saves language_pref to profile
├── lib/
│   ├── supabase/
│   │   ├── client.ts                       ← createBrowserClient()
│   │   ├── server.ts                       ← createServerClient() for Server Components
│   │   └── middleware.ts                   ← session refresh on every request
│   └── i18n/
│       ├── messages/th.json
│       └── messages/en.json
└── types/index.ts                          ← DB row types + app-level types
```

---

## Feature Details

### Feed (`/[locale]`)

- Server component fetches competitions sorted by `deadline ASC`.
- Filter state lives in URL search params (`?category=ai&location=online&teammates=true&age=high`), making filters shareable and preserving state on back-navigation.
- Client `FilterBar` pushes new params via `router.push`; parent server component re-fetches.
- Each `CompetitionCard` shows:
  - Title (in current locale)
  - Category badge (colored by category)
  - Location chip
  - Deadline — **orange "Deadline Soon" badge** if `deadline - today <= 7 days`
  - Interest count
  - "Looking for teammates" chip if any open `teammate_requests` exist

### Competition Detail (`/[locale]/competitions/[id]`)

- Full description, eligibility, official link (opens new tab).
- `InterestButton` — toggling marks interest; optimistic update client-side.
- Teammate requests section: lists all open requests with roles and slots remaining.
- "Post a teammate request" button opens `TeammateRequestForm` inline (if user is logged in).

### Create Post (`/[locale]/competitions/create`)

- Single form, one screen:
  - Title (TH + EN fields)
  - Category select
  - Location type select + optional detail field
  - Deadline date picker
  - Description (TH + EN, optional)
  - Eligibility (TH + EN, optional)
  - Official URL (required)
  - Optional teammate request section: roles (free-text chip input), team size, current size, note
- Submits: creates `competitions` row, then optionally creates `teammate_requests` row.

### Profile (`/[locale]/profile`)

- Fields: display name, skill tags (free-text chip input), age group select, availability select.
- Language preference saved here; also updated by `LanguageToggle`.

### Notifications (`/[locale]/notifications`)

- Lists all notifications newest-first.
- `NotificationBell` in the header subscribes to Supabase Realtime on the `notifications` table filtered by `user_id`.
- Clicking the bell opens a dropdown; navigating to `/notifications` marks all as read.

### Language Toggle

- Switches between `/th/...` and `/en/...` URL prefix via next-intl `useRouter`.
- Persists `language_pref` to `profiles` table for logged-in users.
- Falls back to browser `Accept-Language` header for unauthenticated users.

---

## i18n Message Keys (representative)

```json
{
  "nav.feed": "การแข่งขัน / Competitions",
  "feed.filter.category": "หมวดหมู่",
  "feed.filter.location": "สถานที่",
  "feed.filter.needsTeammates": "ต้องการทีม",
  "card.deadlineSoon": "ใกล้หมดเขต",
  "card.lookingForTeammates": "ต้องการทีมงาน",
  "detail.interested": "สนใจ",
  "detail.notInterested": "ยกเลิก",
  "create.title": "สร้างโพสต์",
  "notification.newInterest": "{name} สนใจการแข่งขัน {competition}",
  "notification.teammateRequest": "{name} ต้องการเข้าร่วมทีม"
}
```

---

## Out of Scope

- DMs / in-app chat
- Admin moderation panel
- Social follows / friend lists
- Competition result tracking
- Image / file uploads
- Complex search (full-text search is a future enhancement)
