/**
 * Analytics Tracker — Client component for tracking page views and scroll depth
 * Placed on blog post pages to record reading behavior
 */

'use client';

import { useEffect, useRef } from 'react';

interface AnalyticsTrackerProps {
  postSlug: string;
}

function getSessionId(): string {
  let id = sessionStorage.getItem('wi_session_id');
  if (!id) {
    id = crypto.randomUUID?.() || Math.random().toString(36).slice(2);
    sessionStorage.setItem('wi_session_id', id);
  }
  return id;
}

export function AnalyticsTracker({ postSlug }: AnalyticsTrackerProps) {
  const trackedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const sessionId = getSessionId();

    // Track page view
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        post_slug: postSlug,
        event_type: 'view',
        session_id: sessionId,
      }),
    }).catch(() => {});

    // Track scroll depth
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      );

      const milestones = [25, 50, 75, 100];
      for (const m of milestones) {
        if (scrollPercent >= m && !trackedRef.current.has(`scroll_${m}`)) {
          trackedRef.current.add(`scroll_${m}`);
          fetch('/api/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              post_slug: postSlug,
              event_type: `scroll_${m}` as string,
              session_id: sessionId,
            }),
          }).catch(() => {});
        }
      }

      // Read complete when scrolled past 90%
      if (scrollPercent >= 90 && !trackedRef.current.has('read_complete')) {
        trackedRef.current.add('read_complete');
        fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            post_slug: postSlug,
            event_type: 'read_complete',
            session_id: sessionId,
          }),
        }).catch(() => {});
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [postSlug]);

  return null; // Invisible component
}
