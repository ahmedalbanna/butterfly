'use client';

import { useVoiceCall } from '@/context/voice-call-context';
import { Button } from '@/components/ui/button';
import { Phone, Volume2, VolumeX, Minimize2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export function VoiceCallOverlay() {
  const {
    isCalling,
    isCallConnecting,
    isMinimized,
    audioUrl,
    isMuted,
    isDemo,
    setIsMuted,
    setIsMinimized,
    endCall,
  } = useVoiceCall();
  const t = useTranslations('voice');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isCalling) {
      setIsMuted(false);
    }
  }, [isCalling, setIsMuted]);

  if (!isCalling) return null;

  if (isMinimized) {
    return (
      <div className="fixed bottom-6 end-24 md:bottom-10 md:end-28 z-[100] animate-in slide-in-from-bottom-4 duration-drawer ease-drawer">
        <div className="relative group">
          <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping opacity-40" />
          <button
            onClick={() => setIsMinimized(false)}
            aria-label={t('expandCall')}
            className="relative w-14 h-14 rounded-full bg-primary border border-accent/40 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors duration-state ease-state"
          >
            <span className="font-headline text-primary-foreground text-lg italic group-hover:text-accent-foreground">M</span>
          </button>

          <button
            onClick={endCall}
            aria-label={t('endCall')}
            className="absolute -top-1 -end-1 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-state"
          >
            <X className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>

        {audioUrl && (
          <audio
            ref={audioRef}
            autoPlay
            muted={isMuted}
            onEnded={endCall}
            src={audioUrl}
            className="hidden"
          />
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-primary text-primary-foreground flex flex-col items-center justify-center animate-in fade-in duration-reveal ease-reveal">
      <style jsx>{`
        @keyframes pulse-ring {
          0% { transform: scale(0.85); opacity: 0.35; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        .animate-pulse-ring {
          animation: pulse-ring 2.4s infinite cubic-bezier(0.4, 0, 0.6, 1);
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse-ring {
            animation: none !important;
          }
        }
      `}</style>

      <div className="absolute top-8 end-8 flex gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMinimized(true)}
          aria-label={t('minimizeCall')}
          className="text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/10 rounded-none"
        >
          <Minimize2 className="w-5 h-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="relative mb-12">
        <div className="absolute inset-0 rounded-full bg-accent/25 animate-pulse-ring" />
        <div className="relative w-28 h-28 md:w-40 md:h-40 rounded-full border border-accent/50 flex items-center justify-center bg-primary">
          <span className="font-headline text-4xl md:text-6xl italic text-accent">M</span>
        </div>
      </div>

      <div className="text-center space-y-3 mb-16 px-6 max-w-md">
        <p className="editorial-eyebrow text-accent">Maison Papillon</p>
        <h3 className="text-3xl md:text-4xl font-headline font-medium tracking-tight text-primary-foreground">{t('consultation')}</h3>
        <p className="font-mono text-[11px] tracking-[0.08em] text-primary-foreground/60 uppercase">
          {isCallConnecting ? t('establishing') : isDemo ? t('onCallDemo') : t('onCallLive')}
        </p>
        {isDemo && !isCallConnecting && (
          <p className="text-primary-foreground/40 text-xs font-body">{t('demoNote')}</p>
        )}
      </div>

      <div className="flex items-center gap-8 md:gap-12">
        <Button
          onClick={() => setIsMuted(!isMuted)}
          variant="outline"
          size="icon"
          aria-label={isMuted ? t('unmute') : t('mute')}
          className={cn(
            'w-14 h-14 md:w-16 md:h-16 rounded-full border-primary-foreground/20 bg-transparent hover:bg-primary-foreground/10 text-primary-foreground transition-colors duration-state',
            isMuted && 'bg-accent/20 border-accent/40 text-accent'
          )}
        >
          {isMuted ? <VolumeX className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" /> : <Volume2 className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />}
        </Button>

        <Button
          onClick={endCall}
          variant="destructive"
          size="icon"
          aria-label={t('endCall')}
          className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-destructive hover:bg-destructive/90 transition-colors duration-state"
        >
          <Phone className="w-7 h-7 md:w-8 md:h-8 rotate-[135deg]" aria-hidden="true" />
        </Button>
      </div>

      <p className="absolute bottom-10 font-mono text-[10px] tracking-[0.2em] uppercase text-primary-foreground/35" aria-hidden="true">
        {t('secureLine')}
      </p>

      {audioUrl && (
        <audio
          ref={audioRef}
          autoPlay
          muted={isMuted}
          onEnded={endCall}
          src={audioUrl}
          className="hidden"
        />
      )}
    </div>
  );
}
