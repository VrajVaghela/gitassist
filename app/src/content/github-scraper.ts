import type { RepoContext, Issue, Contributor } from '../shared/types';

const RESERVED_PATHS = new Set([
  'settings',
  'notifications',
  'explore',
  'topics',
  'collections',
  'events',
  'sponsors',
  'marketplace',
  'pricing',
  'login',
  'signup',
  'join',
  'orgs',
  'organizations',
  'features',
  'enterprise',
  'team',
  'customer-stories',
  'security',
  'about',
  'contact',
  'search',
  'trending',
  'new',
  'apps',
  'mobile',
  'site',
  'gist',
  'codespaces',
  'copilot',
]);

function parseCount(text?: string | null): number | undefined {
  if (!text) return undefined;
  const normalized = text.replace(/,/g, '').trim().toLowerCase();
  const match = normalized.match(/([\d.]+)\s*([km])?/);
  if (!match) return undefined;

  const value = parseFloat(match[1]);
  const suffix = match[2];
  if (suffix === 'k') return Math.round(value * 1000);
  if (suffix === 'm') return Math.round(value * 1000000);
  return Math.round(value);
}

export function extractRepoInfo(): RepoContext | null {
  const path = window.location.pathname;
  const match = path.match(/^\/([^/]+)\/([^/]+)(?:\/(.+))?/);
  if (!match) return null;

  const [, owner, repo, subpath] = match;
  if (!owner || !repo || owner.startsWith('_') || owner.includes('.') || RESERVED_PATHS.has(owner.toLowerCase())) {
    return null;
  }

  const url = `https://github.com/${owner}/${repo}`;

  let pageType: RepoContext['pageType'] = 'repo';
  if (subpath?.startsWith('issues')) pageType = 'issue';
  else if (subpath?.startsWith('pull')) pageType = 'pr';
  else if (subpath) pageType = 'other';

  const description =
    document.querySelector('[data-testid="about-description"] p')?.textContent?.trim() ||
    document.querySelector('.repository-content .BorderGrid-cell p')?.textContent?.trim() ||
    document.querySelector('[data-testid="repository-description"]')?.textContent?.trim() ||
    document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ||
    undefined;

  const starsText =
    document.querySelector('#repo-stars-counter-star')?.getAttribute('title') ||
    document.querySelector('[href$="/stargazers"] .social-count')?.textContent ||
    document.querySelector('[href$="/stargazers"]')?.textContent;

  const forksText =
    document.querySelector('[href$="/forks"] .social-count')?.textContent ||
    document.querySelector('[href$="/forks"]')?.textContent;

  const language =
    document.querySelector('[data-testid="primary-language"] span')?.textContent?.trim() ||
    document.querySelector('[itemprop="programmingLanguage"]')?.textContent?.trim() ||
    document.querySelector('.BorderGrid-cell span[itemprop="programmingLanguage"]')?.textContent?.trim() ||
    undefined;

  const topics: string[] = [];
  document.querySelectorAll('[data-testid="topic-name"], .topic-tag, a[href^="/topics/"]').forEach((el) => {
    const text = el.textContent?.trim();
    if (text && !text.includes(' ') && !topics.includes(text)) topics.push(text);
  });

  const openIssuesText =
    document.querySelector('[data-testid="issues-count"]')?.textContent ||
    document.querySelector('[href$="/issues"] .Counter')?.textContent ||
    document.querySelector('[href$="/issues"]')?.textContent;

  const openPRsText =
    document.querySelector('[data-testid="pull-requests-count"]')?.textContent ||
    document.querySelector('[href$="/pulls"] .Counter')?.textContent ||
    document.querySelector('[href$="/pulls"]')?.textContent;

  const defaultBranch =
    document.querySelector('[data-testid="branch-button"]')?.textContent?.trim() ||
    document.querySelector('#branch-picker-repos-header-ref-selector')?.textContent?.trim() ||
    'main';

  const recentIssues: Issue[] = [];
  if (pageType === 'issue' || pageType === 'repo') {
    document.querySelectorAll('[data-testid="issue-row"], .js-issue-row, .Box-row').forEach((el, i) => {
      if (i >= 5) return;
      const titleEl = el.querySelector('a[data-testid="issue-title"], .js-navigation-open, h3 a, a[href*="/issues/"]');
      const title = titleEl?.textContent?.trim() || '';
      const href = titleEl?.getAttribute('href') || '';
      const numberMatch = href.match(/\/issues\/(\d+)/);
      const number = numberMatch ? parseInt(numberMatch[1], 10) : 0;

      const state: 'open' | 'closed' = el.querySelector('[title="Open"], .octicon-issue-opened, [data-testid="issue-icon-open"]') ? 'open' : 'closed';
      const author = el.querySelector('.opened-by a, [data-testid="issue-author"]')?.textContent?.trim() || 'unknown';
      const labels: string[] = [];
      el.querySelectorAll('.labels a, [data-testid="label-tag"], .IssueLabel').forEach((l) => {
        const label = l.textContent?.trim();
        if (label) labels.push(label);
      });

      if (title && number) {
        recentIssues.push({
          number,
          title,
          state,
          author,
          labels,
          url: href.startsWith('http') ? href : `https://github.com${href}`,
        });
      }
    });
  }

  const contributors: Contributor[] = [];
  document.querySelectorAll('[data-testid="contributors-list"] a, .BorderGrid-cell a[href*="/graphs/contributors"]').forEach((el) => {
    const img = el.querySelector('img');
    const username = img?.getAttribute('alt')?.replace('@', '') || el.getAttribute('href')?.split('/').pop() || '';
    const avatarUrl = img?.getAttribute('src') || undefined;
    if (username && !contributors.find((c) => c.username === username)) {
      contributors.push({ username, avatarUrl });
    }
  });

  return {
    owner,
    repo,
    url,
    description,
    stars: parseCount(starsText),
    forks: parseCount(forksText),
    language,
    topics: topics.length > 0 ? topics : undefined,
    openIssues: parseCount(openIssuesText),
    openPRs: parseCount(openPRsText),
    defaultBranch,
    contributors: contributors.length > 0 ? contributors : undefined,
    recentIssues: recentIssues.length > 0 ? recentIssues : undefined,
    pageType,
  };
}

export function getCurrentIssueNumber(): number | null {
  const match = window.location.pathname.match(/\/issues\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export function getCurrentPRNumber(): number | null {
  const match = window.location.pathname.match(/\/pull\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}
