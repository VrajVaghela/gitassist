import type { Contributor, Issue, RepoContext } from '../shared/types';

const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'GitHub-AI-Assistant-Extension',
};

interface GitHubRepo {
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  open_issues_count: number;
  default_branch: string;
}

interface GitHubContributor {
  login: string;
  avatar_url: string;
  contributions: number;
}

interface GitHubIssue {
  number: number;
  title: string;
  state: 'open' | 'closed';
  html_url: string;
  pull_request?: unknown;
  user?: { login: string };
  labels?: Array<{ name: string }>;
}

export async function enrichRepoContext(context: RepoContext | null): Promise<RepoContext | null> {
  if (!context?.owner || !context?.repo) {
    return context;
  }

  try {
    const base = `https://api.github.com/repos/${context.owner}/${context.repo}`;
    const [repoRes, contributorsRes, issuesRes] = await Promise.all([
      fetch(base, { headers: GITHUB_HEADERS }),
      fetch(`${base}/contributors?per_page=5`, { headers: GITHUB_HEADERS }),
      fetch(`${base}/issues?state=open&per_page=5&sort=updated`, { headers: GITHUB_HEADERS }),
    ]);

    if (!repoRes.ok) {
      return context;
    }

    const repo = (await repoRes.json()) as GitHubRepo;
    const contributors = contributorsRes.ok ? ((await contributorsRes.json()) as GitHubContributor[]) : [];
    const issues = issuesRes.ok ? ((await issuesRes.json()) as GitHubIssue[]) : [];

    const recentIssues: Issue[] = issues
      .filter((issue) => !issue.pull_request)
      .slice(0, 5)
      .map((issue) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        author: issue.user?.login || 'unknown',
        labels: issue.labels?.map((label) => label.name) || [],
        url: issue.html_url,
      }));

    const enrichedContributors: Contributor[] = contributors.map((contributor) => ({
      username: contributor.login,
      avatarUrl: contributor.avatar_url,
      contributions: contributor.contributions,
    }));

    return {
      ...context,
      description: context.description || repo.description || undefined,
      stars: context.stars ?? repo.stargazers_count,
      forks: context.forks ?? repo.forks_count,
      language: context.language || repo.language || undefined,
      topics: context.topics?.length ? context.topics : repo.topics?.length ? repo.topics : undefined,
      openIssues: context.openIssues ?? repo.open_issues_count,
      defaultBranch: context.defaultBranch || repo.default_branch || 'main',
      contributors: enrichedContributors.length > 0 ? enrichedContributors : context.contributors,
      recentIssues: recentIssues.length > 0 ? recentIssues : context.recentIssues,
    };
  } catch (err) {
    console.error('Failed to enrich repo context:', err);
    return context;
  }
}
