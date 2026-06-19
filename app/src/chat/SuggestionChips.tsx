import React from 'react';
import type { RepoContext } from '../shared/types';

interface SuggestionChipsProps {
  onSuggestionClick: (suggestion: string) => void;
  repoContext: RepoContext | null;
}

export const SuggestionChips: React.FC<SuggestionChipsProps> = ({ onSuggestionClick, repoContext }) => {
  const suggestions = repoContext ? [
    'What are the top open issues?',
    'Who are the main contributors?',
    'Give me a summary of this repository',
    'What is the tech stack?',
    'What has been happening recently?',
    'How do I get started contributing?',
  ] : [
    'What can you help me with?',
    'How do I use this assistant?',
  ];

  return (
    <div className="gh-assistant-suggestions">
      <div className="gh-assistant-suggestions-title">Quick questions</div>
      <div className="gh-assistant-suggestions-chips">
        {suggestions.map((suggestion, i) => (
          <button
            key={i}
            className="gh-assistant-suggestion-chip"
            onClick={() => onSuggestionClick(suggestion)}
            disabled={!repoContext}
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};
