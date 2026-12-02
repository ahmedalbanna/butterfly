type EventName =
  | 'view_product'
  | 'add_to_bag'
  | 'remove_from_bag'
  | 'begin_checkout'
  | 'purchase'
  | 'stylist_open'
  | 'stylist_message'
  | 'voice_call_start'
  | 'voice_call_end'
  | 'sparkle_interact'
  | 'filter_shop';

type EventProps = Record<string, string | number | boolean | undefined>;

const CONSENT_KEY = 'maison-papillon_consent';

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: boolean };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

export function track(event: EventName, props?: EventProps) {
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[analytics]', event, props);
  }
  if (!hasAnalyticsConsent()) return;
  try {
    if (typeof window !== 'undefined') {
      // dataLayer is a GTM global injected by tag managers
      const win = window as unknown as { dataLayer?: unknown[] };
      if (Array.isArray(win.dataLayer)) {
        win.dataLayer.push({ event, ...props });
      }
    }
  } catch {}
}

export function trackSparkle(productId: string) {
  track('sparkle_interact', { productId });
}
