// src/core/types.ts

export interface FilePlanItem {
  path: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface CehState {
  task_id: string;
  status: 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'COMPLETED' | 'FAILED';
  current_phase: 'INITIAL' | 'PLANNING' | 'CODING' | 'TESTING' | 'DONE';
  definition_of_done: string[];
  file_plan: FilePlanItem[];
  iteration_count: number;
  current_error_context: string;
  last_fix_hypothesis?: string;
  last_commit_hash?: string;
  last_question_to_user?: string;
  waiting_reason?: 'needs_approval' | 'fatal_error' | 'clarification';
}

export interface ErrorHistoryEntry {
  error_type: string;
  solution: string;
  file_pattern: string;
  commit_hash: string;
  timestamp: string;
}

export interface QAErrorReport {
  error_type: string;
  error_context: string;
  suggested_hypotheses: string[];
}

export interface CoderHypothesis {
  reason: string;
  code: string;
}