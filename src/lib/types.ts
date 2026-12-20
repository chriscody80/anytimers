export type Member = { id: string; name: string; role: "admin" | "member" };

export type BetStatus = "proposed" | "open" | "pending_result" | "settled" | "push" | "void" | "declined";

export type Bet = {
  id: string;
  crew_id: string;
  proposer: string;
  /** null while a whole-crew bet is waiting for someone to take it */
  opponent: string | null;
  open_to_crew: boolean;
  proposer_side: string | null;
  opponent_side: string | null;
  wager: string;
  stakes: number;
  status: BetStatus;
  claimed_outcome: "win" | "push" | "void" | null;
  claimed_winner: string | null;
  claimed_by: string | null;
  winner: string | null;
  settlement_note: string;
  created_at: string;
  accepted_at: string | null;
  settled_at: string | null;
};

export type AnytimerStatus = "outstanding" | "called" | "redeemed";

export type Anytimer = {
  id: string;
  crew_id: string;
  bet_id: string | null;
  group_bet_id: string | null;
  holder: string;
  owes: string;
  status: AnytimerStatus;
  created_at: string;
  called_at: string | null;
  redeemed_at: string | null;
};

export type Crew = {
  id: string;
  name: string;
  invite_code: string;
  rules: string;
  created_by: string;
};

export type GroupBetStatus = "open" | "locked" | "pending_result" | "settled" | "void";

export type GroupPlayer = {
  group_bet_id: string;
  user_id: string;
  pick: number | null;
  is_loser: boolean | null;
  joined_at: string;
};

export type GroupBet = {
  id: string;
  crew_id: string;
  creator: string;
  title: string;
  /** empty = losers are checked off at the end */
  options: string[];
  stakes: number;
  status: GroupBetStatus;
  claimed_outcome: "result" | "void" | null;
  claimed_option: number | null;
  claimed_losers: string[] | null;
  /** null = everyone who didn't lose won */
  claimed_winners: string[] | null;
  claimed_by: string | null;
  winning_option: number | null;
  settlement_note: string;
  created_at: string;
  locked_at: string | null;
  settled_at: string | null;
  players: GroupPlayer[];
};

export type DrinkPhoto = {
  id: string;
  crew_id: string;
  anytimer_id: string;
  uploaded_by: string;
  path: string;
  created_at: string;
  url: string | null;
};

export type BetComment = {
  id: string;
  crew_id: string;
  bet_id: string | null;
  group_bet_id: string | null;
  author: string;
  body: string;
  created_at: string;
};

export type ActionState = { error?: string; ok?: string } | null;
