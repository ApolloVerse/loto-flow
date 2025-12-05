
export type Page = 'dashboard' | 'generator' | 'analysis' | 'pricing' | 'login';
export type SubscriptionTier = 'free' | 'pro';

export interface User {
  id: string;
  email: string;
  subscription: SubscriptionTier;
}

export interface LotteryResult {
  gameId: string;
  name: string;
  drawNumber: number;
  date: string;
  drawnNumbers: number[];
  prizes: {
    tier: string;
    winners: string;
    prize: string;
  }[];
}

export interface GameHistory {
    [number: string]: number;
}

export interface SavedGame {
  id:string;
  gameId: string;
  numbers: number[];
}

export interface GameInsights {
    hotNumbers: number[];
    coldNumbers: number[];
    strategicTip: string;
}
