
export type Language = 'python' | 'javascript' | 'java' | 'typescript' | 'cpp' | 'css' | 'html' | 'json' | 'markdown';

export enum AnalysisType {
  REVIEW = 'REVIEW',
  BUGS = 'BUGS',
  OPTIMIZE = 'OPTIMIZE',
  REWRITE = 'REWRITE',
  SECURITY = 'SECURITY',
  GENERATE = 'GENERATE'
}

export interface FileSystemItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  parentId: string | null;
  content?: string;
  language?: Language;
  isOpen?: boolean; // For folders
}

export interface AnalysisIssue {
  line?: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  suggestion?: string;
}

export interface AnalysisResult {
  status: 'success' | 'error';
  type: AnalysisType;
  summary: string;
  issues: AnalysisIssue[];
  improvedCode?: string;
  executionTimeMs: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  type: AnalysisType;
  fileName: string;
  summary: string;
}
