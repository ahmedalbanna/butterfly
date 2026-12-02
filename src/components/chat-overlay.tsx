"use client"

import { useChat } from '@/context/chat-context';
import { Button } from '@/components/ui/button';
import { X, Send, User, Loader2, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export function ChatOverlay() {
  const { messages, isChatOpen, isTyping, closeChat, sendMessage, clearChat } = useChat();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  if (!isChatOpen) return null;

  const handleSend = async () => {
    if (!input.trim()) return;
    const msg = input;
    setInput('');
    await sendMessage(msg);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-foreground/20 backdrop-blur-[2px] flex items-end md:items-stretch justify-end animate-in fade-in duration-drawer ease-drawer">
      <div
        role="dialog"
        aria-label="Private Stylist"
        className="w-full md:w-[min(480px,100vw)] h-[85vh] md:h-full flex flex-col bg-background border-l border-border shadow-none animate-in slide-in-from-bottom md:slide-in-from-right duration-drawer ease-drawer"
      >
        {/* Header */}
        <header className="px-6 md:px-8 py-6 border-b border-border flex justify-between items-start gap-4 bg-surface-container-lowest">
          <div className="space-y-1">
            <p className="editorial-eyebrow text-accent">Maison Papillon</p>
            <h2 className="text-2xl md:text-[26px] font-headline font-medium leading-tight tracking-[-0.25px] text-primary">Private Stylist</h2>
            <p className="text-xs text-muted-foreground font-body tracking-wide">Catalog-grounded guidance, cited by reference</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={clearChat}
              title="Clear conversation"
              aria-label="Clear conversation"
              className="text-muted-foreground hover:text-primary hover:bg-surface-container-low rounded-none h-9 w-9"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeChat}
              aria-label="Close stylist"
              className="text-muted-foreground hover:text-primary hover:bg-surface-container-low rounded-none h-9 w-9"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Chat Body */}
        <ScrollArea className="flex-1 bg-background">
          <div className="px-6 md:px-8 py-8 space-y-8">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-3 md:gap-4 animate-in slide-in-from-bottom-2 duration-reveal ease-reveal",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-none flex items-center justify-center shrink-0 border border-border",
                  msg.role === 'user' ? "bg-surface-container-low text-muted-foreground" : "bg-primary text-primary-foreground border-primary"
                )}>
                  {msg.role === 'user'
                    ? <User className="w-3.5 h-3.5" />
                    : <span className="font-headline text-xs italic">M</span>}
                </div>
                <div className={cn(
                  "flex-1 space-y-2 max-w-[85%]",
                  msg.role === 'user' ? "text-right" : "text-left"
                )}>
                  <div className={cn(
                    "inline-block px-4 py-3 text-sm leading-relaxed font-body",
                    msg.role === 'user'
                      ? "bg-surface-container-low text-foreground border border-border"
                      : "bg-surface-container-lowest text-foreground border border-border"
                  )}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                  <span className="block font-mono text-[10px] tracking-[0.05em] text-muted-foreground">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-4 animate-pulse">
                <div className="w-8 h-8 rounded-none bg-primary text-primary-foreground border border-primary flex items-center justify-center shrink-0">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-3 w-3/4 bg-surface-container-high rounded-none" />
                  <div className="h-3 w-1/2 bg-surface-container-high rounded-none" />
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Footer Input */}
        <div className="px-6 md:px-8 py-5 border-t border-border bg-surface-container-lowest">
          <div className="relative">
            <label htmlFor="stylist-input" className="sr-only">Message the private stylist</label>
            <input
              id="stylist-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Inquire about a piece, material, or occasion…"
              aria-label="Message the private stylist"
              className="w-full bg-background border border-border rounded-none h-12 px-4 pr-12 text-sm font-body text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-accent transition-colors duration-state ease-state"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              size="icon"
              aria-label="Send message"
              className="absolute right-1 top-1 h-10 w-10 bg-primary hover:bg-accent hover:text-accent-foreground text-primary-foreground rounded-none transition-colors duration-state ease-state"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="font-mono text-[10px] tracking-[0.03em] text-muted-foreground mt-3">
            8 messages per minute · catalog-grounded · requires NVIDIA_API_KEY or OPENAI_API_KEY
          </p>
        </div>
      </div>
    </div>
  );
}
