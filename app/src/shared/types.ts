export interface RepoContext {
  owner: string;
  repo: string;
  url: string;
  description?: string;
  stars?: number;
  forks?: number;
  language?: string;
  topics?: string[];
  openIssues?: number;
  openPRs?: number;
  defaultBranch?: string;
  contributors?: Contributor[];
  recentIssues?: Issue[];
  pageType: 'repo' | 'issue' | 'pr' | 'other';
}

export interface Contributor {
  username: string;
  avatarUrl?: string;
  contributions?: number;
}

export interface Issue {
  number: number;
  title: string;
  state: 'open' | 'closed';
  author: string;
  labels: string[];
  url: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isLoading?: boolean;
}

export interface ExtensionSettings {
  apiKey: string;
  apiProvider: 'openai' | 'anthropic' | 'openrouter' | 'gemini' | 'demo';
  model: string;
  apiUrl?: string;
  autoOpen: boolean;
  position: 'bottom-right' | 'bottom-left';
}
