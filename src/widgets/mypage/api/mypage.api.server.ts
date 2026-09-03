import 'server-only';

import { apiServer } from '@/shared/api/api-server';
import {
  FavoriteCount,
  FavoriteList,
  User,
  UserMeetingsResponse,
} from '@/shared/types/generated-client';

import type { UserMeetingsResponseWithImage } from './mypage.api';

export const fetchMeServer = async (): Promise<User | null> => {
  const res = await apiServer.get('/users/me', { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
};

const MAX_FETCH_SIZE = 50;

const EMPTY_MEETINGS_RESPONSE: UserMeetingsResponseWithImage = {
  data: [],
  nextCursor: '',
  hasMore: false,
};

const fetchMeetingsByTypeServer = async (
  type: 'joined' | 'created',
  cursor?: string
): Promise<UserMeetingsResponseWithImage> => {
  const params = new URLSearchParams({ type });
  if (cursor) params.set('cursor', cursor);

  const res = await apiServer.get(`/users/me/meetings?${params.toString()}`, {
    cache: 'no-store',
  });

  if (!res.ok) return EMPTY_MEETINGS_RESPONSE;
  return res.json();
};

export const fetchJoinedMeetingsServer = (cursor?: string) =>
  fetchMeetingsByTypeServer('joined', cursor);

export const fetchCreatedMeetingsServer = (cursor?: string) =>
  fetchMeetingsByTypeServer('created', cursor);

export const fetchFavoriteMeetingsServer = async (): Promise<FavoriteList> => {
  const res = await apiServer.get('/favorites', { cache: 'no-store' });
  if (!res.ok) return { data: [], nextCursor: '', hasMore: false };
  return res.json();
};

export const fetchMeetingCountServer = async (): Promise<number> => {
  const res = await apiServer.get(`/users/me/meetings?type=joined&size=${MAX_FETCH_SIZE}`, {
    cache: 'no-store',
  });
  if (!res.ok) return 0;
  const data: UserMeetingsResponse = await res.json();
  return data.data?.length ?? 0;
};

export const fetchFavoriteCountServer = async (): Promise<number> => {
  const res = await apiServer.get('/favorites/count', { cache: 'no-store' });
  if (!res.ok) return 0;
  const data: FavoriteCount = await res.json();
  return data.count;
};

export const fetchPostCountServer = async (): Promise<number> => {
  const res = await apiServer.get(`/users/me/posts?size=${MAX_FETCH_SIZE}`, {
    cache: 'no-store',
  });
  if (!res.ok) return 0;
  const data = await res.json();
  return data.data?.length ?? 0;
};
