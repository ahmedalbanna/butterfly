'use client';

import { useEffect, useState } from 'react';

interface TypewriterEffectProps {
  text: string;
  delay?: number;
  speed?: number;
  active?: boolean;
}

export function TypewriterEffect({ text, delay = 0, speed = 30, active = false }: TypewriterEffectProps) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (!active) {
      setDisplayText('');
      return;
    }

    let current = '';
    let index = 0;
    let interval: number | undefined;

    const initialTimeout = setTimeout(() => {
      interval = window.setInterval(() => {
        if (index < text.length) {
          current += text[index];
          setDisplayText(current);
          index += 1;
        } else {
          clearInterval(interval);
          interval = undefined;
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(initialTimeout);
      window.clearInterval(interval);
      setDisplayText('');
    };
  }, [text, active, delay, speed]);

  return <span>{displayText}</span>;
}
