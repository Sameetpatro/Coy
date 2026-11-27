import type { FeedResponse, MatchesResponse, SwipeDirection, SwipeResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data?.error) message = data.error;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export function fetchFeed(): Promise<FeedResponse> {
  return request<FeedResponse>('/feed');
}

export function postSwipe(profileId: number, direction: SwipeDirection): Promise<SwipeResponse> {
  return request<SwipeResponse>('/swipe', {
    method: 'POST',
    body: JSON.stringify({ profileId, direction }),
  });
}

export function fetchMatches(): Promise<MatchesResponse> {
  return request<MatchesResponse>('/matches');
}

export function resetDemo(): Promise<{ reset: boolean }> {
  return request<{ reset: boolean }>('/demo/reset', {
    method: 'POST',
  });
}
