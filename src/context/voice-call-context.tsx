"use client"

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useToast } from '@/hooks/use-toast';
import { productVoiceInquiry } from '@/ai/flows/product-voice-inquiry-flow';

type VoiceCallContextType = {
  isCalling: boolean;
  isCallConnecting: boolean;
  isMinimized: boolean;
  audioUrl: string | null;
  isMuted: boolean;
  isDemo: boolean;
  setIsMuted: (muted: boolean) => void;
  setIsMinimized: (minimized: boolean) => void;
  startCall: (product: { name: string; materials: string }) => Promise<void>;
  endCall: () => void;
};

const VoiceCallContext = createContext<VoiceCallContextType | undefined>(undefined);

const DEMO_AUDIO = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

export function VoiceCallProvider({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const t = useTranslations('voice');
  const [isCalling, setIsCalling] = useState(false);
  const [isCallConnecting, setIsCallConnecting] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const { toast } = useToast();
  const connectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (connectTimeoutRef.current) {
        clearTimeout(connectTimeoutRef.current);
      }
    };
  }, []);

  const startCall = async (product: { name: string; materials: string }) => {
    if (connectTimeoutRef.current) {
      clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
    setIsCalling(true);
    setIsCallConnecting(true);
    setIsMinimized(false);
    setAudioUrl(null);
    setIsDemo(false);

    const fallbackToDemo = (reason?: string) => {
      setAudioUrl(DEMO_AUDIO);
      setIsDemo(true);
      setIsCallConnecting(false);
      toast({
        title: reason ? t('demoMode') : t('connectedDemo'),
        description: reason || t('listeningTo', { name: product.name }),
      });
    };

    connectTimeoutRef.current = setTimeout(async () => {
      try {
        const result = await productVoiceInquiry({
          productName: product.name,
          productMaterials: product.materials,
          locale: locale as 'en' | 'ar',
        });
        if (result?.audioUri) {
          setAudioUrl(result.audioUri);
          setIsDemo(false);
          setIsCallConnecting(false);
          toast({
            title: t('connected'),
            description: t('listeningTo', { name: product.name }),
          });
        } else {
          fallbackToDemo();
        }
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        const isConfig = msg.includes('NVIDIA_API_KEY') || msg.includes('OPENAI_API_KEY') || msg.includes('not configured');
        if (isConfig) {
          fallbackToDemo(t('demoAudio'));
        } else {
          console.warn('TTS failed, using demo', e);
          fallbackToDemo();
        }
      } finally {
        connectTimeoutRef.current = null;
      }
    }, 1200);
  };

  const endCall = () => {
    if (connectTimeoutRef.current) {
      clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
    setIsCalling(false);
    setIsCallConnecting(false);
    setIsMinimized(false);
    setAudioUrl(null);
    setIsDemo(false);
  };

  return (
    <VoiceCallContext.Provider
      value={{
        isCalling,
        isCallConnecting,
        isMinimized,
        audioUrl,
        isMuted,
        isDemo,
        setIsMuted,
        setIsMinimized,
        startCall,
        endCall,
      }}
    >
      {children}
    </VoiceCallContext.Provider>
  );
}

export function useVoiceCall() {
  const context = useContext(VoiceCallContext);
  if (!context) throw new Error('useVoiceCall must be used within a VoiceCallProvider');
  return context;
}
