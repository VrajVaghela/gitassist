import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Message, RepoContext } from '../shared/types';
import { generateId } from './utils';
import { MessageBubble } from './MessageBubble';
import { ChatHeader } from './ChatHeader';
import { InputArea } from './InputArea';
import { SuggestionChips } from './SuggestionChips';
import { sendRuntimeMessage } from '../shared/extension-messaging';

interface ChatWidgetProps {
  repoContext: RepoContext | null;
  isOpen: boolean;
  onToggle: () => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ repoContext, isOpen, onToggle }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasGreeted, setHasGreeted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const repoKey = repoContext ? `${repoContext.owner}/${repoContext.repo}` : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setHasGreeted(false);
    setMessages([]);
    setInputValue('');
  }, [repoKey]);

  useEffect(() => {
    if (isOpen && repoContext && !hasGreeted) {
      setHasGreeted(true);
      const greeting = buildGreeting(repoContext);
      setMessages([{
        id: generateId(),
        role: 'assistant',
        content: greeting,
        timestamp: Date.now(),
      }]);
    }
  }, [isOpen, repoContext, hasGreeted]);

  const sendMessage = useCallback(async (text: string, historyOverride?: Message[]) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    };

    const history = historyOverride ?? messages;
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const loadingMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isLoading: true,
    };
    setMessages((prev) => [...prev, loadingMessage]);

    try {
      const response = await sendRuntimeMessage<{ content?: string; error?: string } | undefined>({
        type: 'CHAT_REQUEST',
        payload: {
          message: userMessage.content,
          repoContext,
          history: history.filter((m) => !m.isLoading),
        },
      });

      setMessages((prev) => prev.filter((m) => m.id !== loadingMessage.id));

      if (!response) {
        setMessages((prev) => [...prev, {
          id: generateId(),
          role: 'assistant',
          content: 'No response from the extension. Please refresh the GitHub page and try again.',
          timestamp: Date.now(),
        }]);
      } else if (response.error) {
        setMessages((prev) => [...prev, {
          id: generateId(),
          role: 'assistant',
          content: `Sorry, I encountered an error: ${response.error}`,
          timestamp: Date.now(),
        }]);
      } else if (response.content) {
        const responseContent = response.content;
        setMessages((prev) => [...prev, {
          id: generateId(),
          role: 'assistant',
          content: responseContent,
          timestamp: Date.now(),
        }]);
      } else {
        setMessages((prev) => [...prev, {
          id: generateId(),
          role: 'assistant',
          content: 'The extension returned an empty response. Please try again.',
          timestamp: Date.now(),
        }]);
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setMessages((prev) => prev.filter((m) => m.id !== loadingMessage.id));
      setMessages((prev) => [...prev, {
        id: generateId(),
        role: 'assistant',
        content: `Sorry, I could not process your request. Error: ${err instanceof Error ? err.message : 'Unknown error'}`,
        timestamp: Date.now(),
      }]);
    }

    setIsLoading(false);
  }, [isLoading, messages, repoContext]);

  const handleSend = () => {
    sendMessage(inputValue);
  };

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="gh-assistant-fab"
        title="Open GitHub Assistant"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>
    );
  }

  return (
    <div className="gh-assistant-chat-container">
      <ChatHeader repoContext={repoContext} onClose={onToggle} />
      <div className="gh-assistant-messages">
        {messages.length === 0 && (
          <SuggestionChips onSuggestionClick={handleSuggestionClick} repoContext={repoContext} />
        )}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <InputArea
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSend}
        isLoading={isLoading}
        disabled={!repoContext}
        placeholder={repoContext ? 'Ask about this repository...' : 'Navigate to a GitHub repository to start chatting'}
      />
    </div>
  );
};

function buildGreeting(repo: RepoContext | null): string {
  if (!repo) {
    return "Hi! I'm your GitHub Assistant. Navigate to a repository and I'll help you analyze it!";
  }

  let greeting = `Hi! I'm here to help with **${repo.owner}/${repo.repo}**`;
  if (repo.language) {
    greeting += ` - a ${repo.language} project`;
  }
  greeting += '.\n\n';

  const stats: string[] = [];
  if (repo.stars !== undefined) stats.push(`${repo.stars.toLocaleString()} stars`);
  if (repo.forks !== undefined) stats.push(`${repo.forks.toLocaleString()} forks`);
  if (repo.openIssues !== undefined) stats.push(`${repo.openIssues.toLocaleString()} open issues`);
  if (repo.openPRs !== undefined) stats.push(`${repo.openPRs.toLocaleString()} open PRs`);

  if (stats.length > 0) {
    greeting += stats.join(' | ') + '\n\n';
  }

  if (repo.description) {
    greeting += `*${repo.description}*\n\n`;
  }

  greeting += 'Ask me anything about this repo - issues, contributors, recent activity, or general insights!';
  return greeting;
}
