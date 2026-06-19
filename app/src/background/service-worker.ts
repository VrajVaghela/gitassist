import type { ExtensionSettings, RepoContext } from '../shared/types';
import { enrichRepoContext } from './github-api';

interface ChatRequest {
  type: 'CHAT_REQUEST';
  payload: {
    message: string;
    repoContext: RepoContext | null;
    history: Array<{ role: string; content: string }>;
  };
}

interface EnrichRepoRequest {
  type: 'ENRICH_REPO_CONTEXT';
  payload: {
    repoContext: RepoContext;
  };
}

interface ToggleRequest {
  type: 'TOGGLE_ASSISTANT';
}

type ExtensionMessage = ChatRequest | EnrichRepoRequest | ToggleRequest;

class ApiError extends Error {
  readonly status?: number;
  readonly details?: unknown;

  constructor(message: string, status?: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Log when service worker starts
console.log('GitHub Assistant service worker started');

// Handle installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('GitHub Assistant extension installed');
});

// Handle startup
chrome.runtime.onStartup.addListener(() => {
  console.log('GitHub Assistant service worker started');
});

chrome.runtime.onMessage.addListener((request: ExtensionMessage, _sender, sendResponse: (response: any) => void) => {
  console.log('Background received message:', request.type);

  if (request.type === 'CHAT_REQUEST') {
    handleChatRequest(request.payload)
      .then((response) => {
        console.log('Chat response success:', response);
        sendResponse(response);
      })
      .catch((err) => {
        console.error('Chat response error:', err);
        sendResponse({ error: err.message || 'Unknown error' });
      });
    return true; // Keep channel open for async response
  }

  if (request.type === 'ENRICH_REPO_CONTEXT') {
    enrichRepoContext(request.payload.repoContext)
      .then((context) => sendResponse(context))
      .catch((err) => {
        console.error('Repo enrichment error:', err);
        sendResponse(request.payload.repoContext);
      });
    return true;
  }

  if (request.type === 'TOGGLE_ASSISTANT') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0];
      if (!tab?.id) {
        sendResponse({ error: 'No active tab found' });
        return;
      }

      if (!tab.url?.startsWith('https://github.com/')) {
        sendResponse({ error: 'Open a GitHub page first' });
        return;
      }

      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_ASSISTANT' }, (response) => {
        if (chrome.runtime.lastError) {
          sendResponse({
            error: 'Assistant is not ready on this page. Refresh the GitHub tab and try again.',
          });
          return;
        }
        sendResponse({ success: true, response });
      });
    });
    return true;
  }

  return false;
});

async function handleChatRequest(payload: ChatRequest['payload']) {
  console.log('Handling chat request with payload:', payload);
  const settings = await chrome.storage.sync.get(['apiProvider', 'apiKey', 'model', 'apiUrl']) as ExtensionSettings;
  console.log('Current settings:', settings);

  const repoContext = await enrichRepoContext(payload.repoContext);
  const provider = settings.apiProvider || 'demo';
  const apiKey = settings.apiKey || '';

  // Demo mode doesn't need API key
  if (provider === 'demo') {
    return generateDemoResponse(payload.message, repoContext);
  }

  // All other providers need API key
  if (!apiKey || apiKey.trim() === '') {
    return { error: 'No API key configured. Please add your API key in the extension settings or switch to demo mode.' };
  }

  const systemPrompt = buildSystemPrompt(repoContext);
  const messages = [
    { role: 'system', content: systemPrompt },
    ...payload.history.map(h => ({ role: h.role, content: h.content })),
    { role: 'user', content: payload.message },
  ];

  try {
    if (provider === 'anthropic') {
      return await callAnthropic(messages, apiKey, settings.model || 'claude-3-sonnet-20240229');
    } else if (provider === 'openrouter') {
      return await callOpenRouter(messages, apiKey, settings.model || 'google/gemini-2.0-flash-001');
    } else if (provider === 'gemini') {
      return await callGemini(messages, apiKey, settings.model || 'gemini-3.1-flash-lite');
    } else {
      return await callOpenAI(messages, apiKey, settings.model || 'gpt-4o-mini');
    }
  } catch (err) {
    console.error('API Call failed:', err);
    return { error: getUserFacingError(err, provider) };
  }
}

async function callOpenRouter(messages: Array<{ role: string; content: string }>, apiKey: string, model: string) {
  console.log('Calling OpenRouter with model:', model);
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://github.com/vrajvaghela/gitassist',
        'X-Title': 'GitHub AI Assistant',
      },
      body: JSON.stringify({
        model,
        messages,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return { content: extractChatCompletionContent(data, 'OpenRouter') };
    }

    const apiError = await parseApiError(response, 'OpenRouter');
    console.error('OpenRouter error response:', apiError);

    if (isRetryableStatus(response.status) && attempt < maxAttempts) {
      await sleep(500 * attempt);
      continue;
    }

    throw apiError;
  }

  throw new ApiError('OpenRouter did not return a response.');
}

async function callOpenAI(messages: Array<{ role: string; content: string }>, apiKey: string, model: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return { content: extractChatCompletionContent(data, 'OpenAI') };
}

async function callAnthropic(messages: Array<{ role: string; content: string }>, apiKey: string, model: string) {
  const systemContent = messages.find(m => m.role === 'system')?.content || '';
  const conversationMessages = messages.filter(m => m.role !== 'system');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      system: systemContent,
      messages: conversationMessages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  return { content: extractAnthropicContent(data) };
}

async function callGemini(messages: Array<{ role: string; content: string }>, apiKey: string, model: string) {
  const systemContent = messages.find(m => m.role === 'system')?.content || '';
  const conversationMessages = messages.filter(m => m.role !== 'system');
  const modelPath = model.startsWith('models/') ? model : `models/${model}`;

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${modelPath}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: systemContent
        ? {
            parts: [{ text: systemContent }],
          }
        : undefined,
      contents: conversationMessages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2000,
      },
    }),
  });

  if (!response.ok) {
    throw await parseApiError(response, 'Gemini');
  }

  const data = await response.json();
  return { content: extractGeminiContent(data) };
}

function buildSystemPrompt(repo: RepoContext | null): string {
  let prompt = `You are GitHub Assistant, an AI expert in software development, open-source projects, and GitHub workflows. You help users understand repositories, analyze issues, explore codebases, and provide insights.`;

  if (repo) {
    prompt += `\n\nYou are currently viewing the repository **${repo.owner}/${repo.repo}**`;
    if (repo.description) {
      prompt += `\nDescription: ${repo.description}`;
    }
    if (repo.language) {
      prompt += `\nPrimary language: ${repo.language}`;
    }
    if (repo.stars !== undefined) {
      prompt += `\nStars: ${repo.stars.toLocaleString()}`;
    }
    if (repo.forks !== undefined) {
      prompt += `\nForks: ${repo.forks.toLocaleString()}`;
    }
    if (repo.openIssues !== undefined) {
      prompt += `\nOpen issues: ${repo.openIssues.toLocaleString()}`;
    }
    if (repo.openPRs !== undefined) {
      prompt += `\nOpen PRs: ${repo.openPRs.toLocaleString()}`;
    }
    if (repo.topics && repo.topics.length > 0) {
      prompt += `\nTopics: ${repo.topics.join(', ')}`;
    }
    if (repo.contributors && repo.contributors.length > 0) {
      prompt += `\nTop contributors: ${repo.contributors.map(c => c.username).join(', ')}`;
    }
    if (repo.recentIssues && repo.recentIssues.length > 0) {
      prompt += `\n\nRecent issues:\n${repo.recentIssues.map(i => `- #${i.number}: ${i.title} (${i.state})`).join('\n')}`;
    }
  }

  prompt += `\n\nProvide concise, helpful responses. Use markdown formatting for readability. If asked about something not visible in the context, say so and offer what you can infer.`;

  return prompt;
}

function generateDemoResponse(message: string, repo: RepoContext | null) {
  const lowerMsg = message.toLowerCase();
  let response = '';

  if (!repo) {
    response = "I'm in demo mode! Navigate to a GitHub repository to see contextual insights.\n\nTo use full AI features, add your API key in the extension settings.";
    return { content: response };
  }

  if (lowerMsg.includes('issue')) {
    response = `Here are the current issues for **${repo.owner}/${repo.repo}**:\n\n`;
    if (repo.recentIssues && repo.recentIssues.length > 0) {
      repo.recentIssues.forEach((issue, i) => {
        response += `${i + 1}. **#${issue.number}** - ${issue.title}\n   Status: ${issue.state}${issue.labels.length ? ` · Labels: ${issue.labels.join(', ')}` : ''}\n\n`;
      });
    } else {
      response += `The repository has ${repo.openIssues || 'some'} open issues. I can see the issues list when you visit the Issues tab.`;
    }
    response += `\n*In demo mode — add an API key for live AI analysis of issue severity, stale issues, and contributor assignment patterns.*`;
  } else if (lowerMsg.includes('contributor') || lowerMsg.includes('who')) {
    response = `**Contributors to ${repo.owner}/${repo.repo}:**\n\n`;
    if (repo.contributors && repo.contributors.length > 0) {
      repo.contributors.forEach((c, i) => {
        response += `${i + 1}. **@${c.username}**\n`;
      });
    } else {
      response += `I can identify contributors from the repository's insights page. The main contributors are typically the maintainers with merge permissions.`;
    }
    response += `\n\n*In demo mode — add an API key for detailed contributor analysis, commit patterns, and code review statistics.*`;
  } else if (lowerMsg.includes('summary') || lowerMsg.includes('about') || lowerMsg.includes('what')) {
    response = `**${repo.owner}/${repo.repo}** Summary:\n\n`;
    if (repo.description) response += `${repo.description}\n\n`;
    response += `- **Language:** ${repo.language || 'Not specified'}\n`;
    response += `- **Stars:** ${repo.stars?.toLocaleString() || 'N/A'}\n`;
    response += `- **Forks:** ${repo.forks?.toLocaleString() || 'N/A'}\n`;
    response += `- **Open Issues:** ${repo.openIssues?.toLocaleString() || 'N/A'}\n`;
    response += `- **Open PRs:** ${repo.openPRs?.toLocaleString() || 'N/A'}\n`;
    if (repo.topics?.length) response += `- **Topics:** ${repo.topics.join(', ')}\n`;
    response += `\nThis repository${repo.language ? ` is built primarily in ${repo.language}` : ''}${repo.stars && repo.stars > 1000 ? ` and has gained significant community interest with ${repo.stars.toLocaleString()} stars` : ''}.`;
    response += `\n\n*In demo mode — add an API key for deeper codebase analysis, architecture insights, and security review.*`;
  } else if (lowerMsg.includes('tech') || lowerMsg.includes('stack')) {
    response = `**Tech Stack for ${repo.owner}/${repo.repo}**:\n\n`;
    response += `- Primary language: **${repo.language || 'Not specified'}**\n`;
    if (repo.topics?.length) {
      response += `- Related topics: ${repo.topics.join(', ')}\n`;
    }
    response += `\nBased on the repository metadata${repo.language ? `, this appears to be a ${repo.language} project` : ''}.`;
    response += `\n\n*In demo mode — add an API key for detailed dependency analysis, framework detection, and architecture review.*`;
  } else if (lowerMsg.includes('recent') || lowerMsg.includes('activity') || lowerMsg.includes('happening')) {
    response = `**Recent activity for ${repo.owner}/${repo.repo}**:\n\n`;
    if (repo.recentIssues && repo.recentIssues.length > 0) {
      repo.recentIssues.forEach((issue, i) => {
        response += `${i + 1}. **#${issue.number}** - ${issue.title} (${issue.state})\n`;
      });
    } else {
      response += `I can see ${repo.openIssues || 'some'} open issues on this repository. Visit the Issues tab for the full list.`;
    }
    response += `\n\n*In demo mode — add an API key for deeper activity analysis and maintainer insights.*`;
  } else if (lowerMsg.includes('contribut') || lowerMsg.includes('start') || lowerMsg.includes('begin')) {
    response = `**Getting started with ${repo.owner}/${repo.repo}**:\n\n`;
    response += `- Default branch: **${repo.defaultBranch || 'main'}**\n`;
    if (repo.language) response += `- Primary language: **${repo.language}**\n`;
    if (repo.openIssues !== undefined) response += `- Open issues to explore: **${repo.openIssues.toLocaleString()}**\n`;
    response += `\nStart by reading the README, checking open issues labeled "good first issue", and reviewing recent pull requests.`;
    response += `\n\n*In demo mode — add an API key for personalized onboarding guidance.*`;
  } else if (lowerMsg.includes('help') || lowerMsg.includes('use')) {
    response = `I can help you understand **${repo.owner}/${repo.repo}** by summarizing the repo, listing open issues, identifying contributors, and explaining the tech stack.\n\n`;
    response += `Try asking:\n- "Give me a summary of this repository"\n- "What are the top open issues?"\n- "Who are the main contributors?"`;
    response += `\n\n*In demo mode — add an API key in settings for full AI-powered answers.*`;
  } else {
    response = `Thanks for your question about **${repo.owner}/${repo.repo}**!\n\n`;
    response += `You've asked: "${message}"\n\n`;
    response += `In **demo mode**, I can answer basic questions using repository metadata like stars, forks, issues, and contributors.\n\n`;
    response += `For full AI-powered insights including code analysis, issue triage suggestions, contributor patterns, and security reviews, please add an API key in the extension settings.`;
  }

  return { content: response };
}

async function parseApiError(response: Response, provider: string) {
  const errorText = await response.text();
  let details: unknown;
  let message = `${provider} API error: ${response.status}`;

  if (errorText) {
    try {
      details = JSON.parse(errorText);
      const parsedMessage = getNestedErrorMessage(details);
      message = parsedMessage || message;
    } catch {
      details = errorText;
      message = `${message} - ${errorText}`;
    }
  }

  return new ApiError(message, response.status, details);
}

function getNestedErrorMessage(details: unknown) {
  if (!details || typeof details !== 'object') return null;

  const maybeError = 'error' in details ? details.error : details;
  if (!maybeError || typeof maybeError !== 'object') return null;

  const maybeMessage = 'message' in maybeError ? maybeError.message : null;
  return typeof maybeMessage === 'string' ? maybeMessage : null;
}

function getUserFacingError(err: unknown, provider: ExtensionSettings['apiProvider']) {
  if (err instanceof ApiError && provider === 'openrouter' && isRetryableStatus(err.status)) {
    return 'OpenRouter is having a temporary provider issue. Try again in a minute, or switch to another OpenRouter model in settings if it keeps happening.';
  }

  if (err instanceof Error) {
    return err.message;
  }

  return 'Unknown error';
}

function isRetryableStatus(status?: number) {
  return status === 408 || status === 429 || (typeof status === 'number' && status >= 500);
}

function extractChatCompletionContent(data: unknown, provider: string) {
  if (!data || typeof data !== 'object') {
    throw new ApiError(`${provider} returned an empty response.`, undefined, data);
  }

  const choices = 'choices' in data ? data.choices : undefined;
  if (!Array.isArray(choices) || choices.length === 0) {
    const nestedMessage = getNestedErrorMessage(data);
    throw new ApiError(
      nestedMessage || `${provider} returned a response without any message choices.`,
      undefined,
      data,
    );
  }

  const firstChoice = choices[0];
  if (!firstChoice || typeof firstChoice !== 'object' || !('message' in firstChoice)) {
    throw new ApiError(`${provider} returned a malformed message choice.`, undefined, data);
  }

  const message = firstChoice.message;
  if (!message || typeof message !== 'object' || !('content' in message)) {
    throw new ApiError(`${provider} returned a message without content.`, undefined, data);
  }

  const content = message.content;
  if (typeof content === 'string' && content.trim()) {
    return content;
  }

  throw new ApiError(`${provider} returned an empty message.`, undefined, data);
}

function extractAnthropicContent(data: unknown) {
  if (!data || typeof data !== 'object') {
    throw new ApiError('Anthropic returned an empty response.', undefined, data);
  }

  const content = 'content' in data ? data.content : undefined;
  if (!Array.isArray(content) || content.length === 0) {
    const nestedMessage = getNestedErrorMessage(data);
    throw new ApiError(
      nestedMessage || 'Anthropic returned a response without message content.',
      undefined,
      data,
    );
  }

  const firstBlock = content[0];
  if (!firstBlock || typeof firstBlock !== 'object' || !('text' in firstBlock)) {
    throw new ApiError('Anthropic returned a malformed content block.', undefined, data);
  }

  const text = firstBlock.text;
  if (typeof text === 'string' && text.trim()) {
    return text;
  }

  throw new ApiError('Anthropic returned empty message text.', undefined, data);
}

function extractGeminiContent(data: unknown) {
  if (!data || typeof data !== 'object') {
    throw new ApiError('Gemini returned an empty response.', undefined, data);
  }

  const candidates = 'candidates' in data ? data.candidates : undefined;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    const nestedMessage = getNestedErrorMessage(data);
    throw new ApiError(
      nestedMessage || 'Gemini returned a response without candidates.',
      undefined,
      data,
    );
  }

  const firstCandidate = candidates[0];
  if (!firstCandidate || typeof firstCandidate !== 'object' || !('content' in firstCandidate)) {
    throw new ApiError('Gemini returned a malformed candidate.', undefined, data);
  }

  const content = firstCandidate.content;
  if (!content || typeof content !== 'object' || !('parts' in content)) {
    throw new ApiError('Gemini returned a candidate without content parts.', undefined, data);
  }

  const parts = content.parts;
  if (!Array.isArray(parts)) {
    throw new ApiError('Gemini returned malformed content parts.', undefined, data);
  }

  const text = parts
    .map(part => (part && typeof part === 'object' && 'text' in part && typeof part.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  if (text) {
    return text;
  }

  throw new ApiError('Gemini returned empty message text.', undefined, data);
}
