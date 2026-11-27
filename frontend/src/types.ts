export interface Profile {
  id: number;
  name: string;
  age: number;
  photoUrl: string;
  photos: string[];
  bio: string;
  location: string;
  workPosition: string;
  interests: string[];
  hobbies: string[];
  choices: string[];
}

export interface MatchProfile extends Profile {
  matchedAt: string;
}

export type SwipeDirection = 'like' | 'pass';

export interface SwipeResponse {
  swiped: boolean;
  profileId: number;
  direction: SwipeDirection;
  isMatch: boolean;
  match: MatchProfile | null;
}

export interface FeedResponse {
  profiles: Profile[];
  remaining: number;
}

export interface MatchesResponse {
  matches: MatchProfile[];
  count: number;
}

export type NavTab = 'home' | 'discover';
export type DiscoverSegment = 'swipe' | 'matches';
