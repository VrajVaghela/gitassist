import React from 'react';
import type { Message } from '../shared/types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  if (message.isLoading) {
    return (
      <div className="gh-assistant-message gh-assistant-message-assistant">
        <div className="gh-assistant-bubble gh-assistant-bubble-assistant">
          <div className="gh-assistant-typing">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`gh-assistant-message ${isUser ? 'gh-assistant-message-user' : 'gh-assistant-message-assistant'}`}>
      <div className={`gh-assistant-bubble ${isUser ? 'gh-assistant-bubble-user' : 'gh-assistant-bubble-assistant'}`}>
        <div className="gh-assistant-message-content">
          {formatContent(message.content)}
        </div>
        <div className="gh-assistant-message-time">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

function formatContent(content: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const lines = content.split('\n');
  const listItems: React.ReactNode[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      parts.push(
        <ul key={`list-${parts.length}`} className="gh-assistant-list">
          {listItems.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
      listItems.length = 0;
    }
  };

  lines.forEach((line, i) => {
    const bolded = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const italicized = bolded.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    if (line.startsWith('# ')) {
      flushList();
      parts.push(<h3 key={i} className="gh-assistant-heading">{line.slice(2)}</h3>);
      return;
    }
    if (line.startsWith('## ')) {
      flushList();
      parts.push(<h4 key={i} className="gh-assistant-subheading">{line.slice(3)}</h4>);
      return;
    }

    const listMatch = line.match(/^[\s]*[-*]\s+(.+)/);
    if (listMatch) {
      listItems.push(<span dangerouslySetInnerHTML={{ __html: listMatch[1] }} />);
      return;
    } else {
      flushList();
    }

    if (line.trim() === '') {
      parts.push(<div key={i} className="gh-assistant-spacer" />);
      return;
    }

    parts.push(
      <p key={i} dangerouslySetInnerHTML={{ __html: italicized }} />
    );
  });

  flushList();
  return <>{parts}</>;
}
