export interface DomjudgeContest {
  id: string;
  name: string;
  start_time: string;
  end_time: string;
  [key: string]: any;
}

export interface DomjudgeSyncResult {
  teamName: string;
  domjudgeTeamId?: string;
  usersCreated: string[];
  errors: string[];
}

export interface ProblemIniData {
  folderName: string;
  iniData: Record<string, string> | null;
}

export interface DomjudgeScoreboard {
  event_id: string | null;
  time: string | null;
  contest_time: string | null;
  state: DomjudgeContestState | null;
  rows: DomjudgeScoreboardRow[];
}

export interface DomjudgeContestState {
  started?: string | null;
  ended?: string | null;
  frozen?: string | null;
  thawed?: string | null;
  final?: string | null;
  end_of_updates?: string | null;
}

export interface DomjudgeScoreboardRow {
  rank: number;
  team_id: string;
  score: DomjudgeScoreboardScore;
  problems: DomjudgeScoreboardProblem[];
}

export interface DomjudgeScoreboardScore {
  num_solved: number;
  total_time: number;
  total_runtime?: number;
  total_score?: number;
}

export interface DomjudgeScoreboardProblem {
  label: string;
  problem_id: string;
  num_judged: number;
  num_pending: number;
  solved: boolean;
  time: number | null;
  first_to_solve: boolean;
  runtime?: number | null;
  fastest_submission?: string | null;
  score?: number | null;
}

export interface DomjudgeUserSyncResult {
  username: string;
  domjudgeTeamId: string;
  created: boolean;
  alreadyExists: boolean;
  status?: number;
  response?: any;
  error?: any;
}

export interface DomjudgeTeamSyncResult {
  teamName: string;
  localTeamId: number;
  domjudgeTeamId: string;
  teamCreated: boolean;
  teamAlreadyExists: boolean;
  users: DomjudgeUserSyncResult[];
  errors: any[];
}

export type DomjudgeTeamApiPayload = {
  id: string;
  group_ids: string[];
  name: string;
  display_name?: string;
  members?: string;
  organization_id: string;
};

export type DomjudgeManualImportAccount = {
  id: string;
  username: string;
  password: string;
  type: string;
  team_id: string;
  name: string;
};

export type DomjudgeManualImportPackage = {
  groups: Array<{
    id: string;
    name: string;
    hidden: boolean;
    sortorder: number;
  }>;
  organizations: Array<{
    id: string;
    name: string;
    formal_name: string;
    country: string;
  }>;
  teams: DomjudgeTeamApiPayload[];
  accounts: DomjudgeManualImportAccount[];
  contestTeams: Array<{
    id: string;
    name: string;
  }>;
  warnings: Array<Record<string, unknown>>;
};

export interface ChangedProfileField {
  label: string;
  oldValue: string;
  newValue: string;
}
