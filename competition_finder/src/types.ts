export type CompetitionPost = {
  id: string;
  title: string;
  date: string; // ISO
  category: string;
  location: string;
  teamNeeded: boolean;
  roles: string[];
  teamSize: number;
  description: string;
  eligibility?: string;
  officialLink?: string;
  interested: string[]; // user IDs (lightweight)
  teammateRequests: Array<{ id: string; author?: string; role?: string; note?: string }>;
};

export type Profile = {
  id?: string;
  name?: string;
  skills?: string[];
  ageGroup?: string;
  availability?: string;
};
