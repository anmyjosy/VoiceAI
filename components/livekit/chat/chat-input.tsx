'use client';

import { PaperPlaneRightIcon } from '@phosphor-icons/react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ChatInputProps extends React.HTMLAttributes<HTMLDivElement> {
  onSend: (message: string) => void;
  message: string;
  onMessageChange: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, message, onMessageChange, className, disabled }: ChatInputProps) {
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSend(message);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit(e);
    }
  };

  const isDisabled = disabled || message.trim().length === 0;

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleFormSubmit}>
        <Textarea
          ref={inputRef}
          value={message}
          onKeyDown={handleKeyDown}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onMessageChange(e.target.value)}
          placeholder={disabled ? 'Waiting for agent...' : 'Type a message...'}
          disabled={disabled}
          className="bg-background/80 text-foreground ring-offset-background focus-visible:ring-ring min-h-12 w-full resize-none rounded-lg border py-3 pr-16 pl-4 text-sm shadow-sm backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <Button
          type="submit"
          size="icon"
          disabled={isDisabled}
          className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-r from-teal-500 to-teal-600 text-white transition-all duration-300 hover:scale-105 hover:brightness-110 active:scale-95 disabled:scale-100 disabled:bg-zinc-800 disabled:opacity-80"
        >
          <PaperPlaneRightIcon weight="bold" size={18} />
          <span className="sr-only">Send</span>
        </Button>
      </form>
    </div>
  );
}
