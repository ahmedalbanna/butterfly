"use client"

import React from 'react';
import { Button } from '@/components/ui/button';

type Labels = {
  eyebrow?: string;
  title?: string;
  body?: string;
  reload?: string;
  home?: string;
  homeHref?: string;
};

type Props = { children: React.ReactNode; fallback?: React.ReactNode; labels?: Labels };
type State = { hasError: boolean; error?: Error };

const DEFAULT_LABELS: Required<Labels> = {
  eyebrow: 'Maison Papillon',
  title: 'An unexpected interruption',
  body: 'The atelier encountered an unexpected issue. Please refresh the page or return to the collection.',
  reload: 'Reload',
  home: 'Home',
  homeHref: '/',
};

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    // TODO: Sentry.captureException(error)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      const labels = { ...DEFAULT_LABELS, ...this.props.labels };
      return (
        <div className="min-h-[40vh] flex flex-col items-center justify-center p-8 text-center border border-border bg-surface-container-lowest">
          <p className="editorial-eyebrow text-accent mb-3">{labels.eyebrow}</p>
          <h2 className="font-headline text-2xl md:text-3xl font-medium tracking-tight mb-3 text-primary">{labels.title}</h2>
          <p className="text-muted-foreground text-sm mb-8 max-w-md font-body leading-relaxed">{labels.body}</p>
          <div className="flex gap-3">
            <Button onClick={() => location.reload()} className="bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground rounded-none uppercase text-[11px] tracking-[0.12em] font-semibold h-11 px-6">{labels.reload}</Button>
            <Button variant="outline" onClick={() => (location.href = labels.homeHref)} className="rounded-none border-border uppercase text-[11px] tracking-[0.12em] font-semibold h-11 px-6">{labels.home}</Button>
          </div>
          {process.env.NODE_ENV !== 'production' && this.state.error && (
            <pre className="mt-6 text-start text-xs bg-surface-container-low border border-border p-4 overflow-auto max-w-full font-mono">{this.state.error.message}</pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
