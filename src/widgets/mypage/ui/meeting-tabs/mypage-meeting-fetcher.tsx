import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

import { favoriteKeys } from '@/entities/favorites';
import { meetingKeys } from '@/entities/meeting';
import { getQueryClient } from '@/shared/lib/get-query-client';

import type { UserMeetingsResponseWithImage } from '../../api/mypage.api';
import {
  fetchCreatedMeetingsServer,
  fetchFavoriteMeetingsServer,
  fetchJoinedMeetingsServer,
} from '../../api/mypage.api.server';
import { FIVE_MINUTES_IN_MS } from '../../model/mypage.constants';
import type { TabValue } from '../../model/mypage.types';

import { MeetingTabContent } from './meeting-tab-content';

interface MyPageMeetingFetcherProps {
  activeTab: TabValue;
}

export async function MyPageMeetingFetcher({ activeTab }: MyPageMeetingFetcherProps) {
  const queryClient = getQueryClient();

  const prefetchFavorites = () =>
    queryClient.prefetchQuery({
      queryKey: favoriteKeys.list(),
      queryFn: fetchFavoriteMeetingsServer,
      staleTime: FIVE_MINUTES_IN_MS,
    });

  if (activeTab === 'all') {
    await Promise.all([
      queryClient.prefetchInfiniteQuery({
        queryKey: meetingKeys.joined(),
        queryFn: ({ pageParam }) => fetchJoinedMeetingsServer(pageParam),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage: UserMeetingsResponseWithImage) =>
          lastPage.hasMore ? lastPage.nextCursor : undefined,
        staleTime: FIVE_MINUTES_IN_MS,
      }),
      prefetchFavorites(),
    ]);
  }

  if (activeTab === 'created') {
    await Promise.all([
      queryClient.prefetchInfiniteQuery({
        queryKey: meetingKeys.my(),
        queryFn: ({ pageParam }) => fetchCreatedMeetingsServer(pageParam),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage: UserMeetingsResponseWithImage) =>
          lastPage.hasMore ? lastPage.nextCursor : undefined,
        staleTime: FIVE_MINUTES_IN_MS,
      }),
      prefetchFavorites(),
    ]);
  }

  if (activeTab === 'favorite') {
    await prefetchFavorites();
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="mx-auto flex w-full max-w-285 flex-1 flex-col px-6">
        <MeetingTabContent activeTab={activeTab} />
      </div>
    </HydrationBoundary>
  );
}
