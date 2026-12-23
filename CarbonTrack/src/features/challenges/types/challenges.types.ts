export type MatchType = "SUBCATEGORY" | "CATEGORY";
export type ChallengeStatus = "IN_PROGRESS" | "COMPLETED";

export interface ChallengeView {
  id: string;
  title: string;
  description: string;
  points: number;
  target: number;
  joined: boolean;
  progress: number;
  status: ChallengeStatus | null;
  matchType: MatchType;
  matchValue: string;
  minAmount?: number | null;
  minUnit?: string | null;
}

export interface AdminChallenge {
  id: string;
  title: string;
  description: string;
  points: number;
  matchType: MatchType;
  matchValue: string;
  target: number;
  active: boolean;
  participants: number;
  completed: number;
  minAmount: number | null;
  minUnit: string | null;
  customMin: boolean;
}

export interface NewChallenge {
  title: string;
  description: string;
  points: number;
  matchType: MatchType;
  matchValue: string;
  target: number;
  minAmount: number | null;
}

export interface Participant {
  userId: string;
  name: string;
  avatarUrl: string | null;
  joinedDate: string;
  progress: number;
  target: number;
  status: ChallengeStatus;
}
