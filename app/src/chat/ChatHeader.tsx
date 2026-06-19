import React from 'react';
import { Github, X } from 'lucide-react';
import type { RepoContext } from '../shared/types';

interface ChatHeaderProps {
  repoContext: RepoContext | null;
  onClose: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ repoContext, onClose }) => {
  const owner = repoContext?.owner || 'GitHub';
  const repo = repoContext?.repo || 'Assistant';

  return (
    <div className="gh-assistant-header">
      <div className="gh-assistant-header-info">
        <div className="gh-assistant-header-icon">
          <Github size={24} strokeWidth={2.5} />
        </div>
        <div className="gh-assistant-header-copy">
          <h2 className="gh-assistant-header-title">Repository Assistant</h2>
          <p className="gh-assistant-header-subtitle">{owner}/{repo}</p>
        </div>
      </div>
      <button
        onClick={onClose}
        className="gh-assistant-header-close"
        aria-label="Close assistant"
      >
        <X size={20} strokeWidth={2.5} />
      </button>
    </div>
  );
};
