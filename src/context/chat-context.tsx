"use client"

import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { aiStylistChat } from '@/ai/flows/ai-stylist-chat-flow';
import { useToast } from '@/hooks/use-toast';

export type Message = {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
};

type ChatContextType = {
  messages: Message[];
  isChatOpen: boolean;
  isTyping: boolean;
  openChat: () => void;
  closeChat: () => void;
  sendMessage: (content: string) => Promise<void>;
  clearChat: () => void;
};

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const STORAGE_KEY = 'maison-papillon_chat';
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 8;

function loadPersisted(): Message[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Array<Omit<Message, 'timestamp'> & { timestamp: string }>;
    return parsed.map((m) => ({ ...m, timestamp: new Date(m.timestamp) }));
  } catch {
    return null;
  }
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const t = useTranslations('chat');
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'welcome',
      role: 'model',
      content: t('welcome'),
      timestamp: new Date(),
    },
  ]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();
  const sendTimesRef = useRef<number[]>([]);

  useEffect(() => {
    const persisted = typeof window !== 'undefined' ? loadPersisted() : null;
    if (persisted && persisted.length > 0) {
      setMessages(persisted);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === 'welcome' && prev[0]?.role === 'model') {
        if (prev[0].content === t('welcome')) return prev;
        return [{ ...prev[0], content: t('welcome') }];
      }
      return prev;
    });
  }, [locale, t]);

  const openChat = useCallback(() => setIsChatOpen(true), []);
  const closeChat = useCallback(() => setIsChatOpen(false), []);
  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        content: t('welcome'),
        timestamp: new Date(),
      },
    ]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [t]);

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;
      if (isTyping) return;

      const now = Date.now();
      sendTimesRef.current = sendTimesRef.current.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (sendTimesRef.current.length >= RATE_LIMIT_MAX) {
        toast({
          title: t('errorRateLimit'),
          variant: 'destructive',
        });
        return;
      }
      sendTimesRef.current.push(now);

      const userMessage: Message = {
        id: now.toString(),
        role: 'user',
        content: trimmed,
        timestamp: new Date(),
      };

      const historyForCall = [...messages, userMessage]
        .slice(-11)
        .slice(0, -1)
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);

      try {
        const responseText = await aiStylistChat({
          message: trimmed,
          history: historyForCall,
          locale: locale as 'en' | 'ar',
        });

        const modelMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: responseText,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, modelMessage]);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : t('errorGeneric');
        const isConfigError =
          message.includes('NVIDIA_API_KEY') ||
          message.includes('OPENAI_API_KEY') ||
          message.includes('not configured');
        toast({
          title: isConfigError ? t('errorUnavailable') : t('errorGeneric'),
          description: isConfigError ? t('errorNotConfigured') : message,
          variant: 'destructive',
        });
        console.error('Chat error:', error);
      } finally {
        setIsTyping(false);
      }
    },
    [messages, isTyping, toast, locale, t],
  );

  return (
    <ChatContext.Provider
      value={{
        messages,
        isChatOpen,
        isTyping,
        openChat,
        closeChat,
        sendMessage,
        clearChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within a ChatProvider');
  return context;
}
