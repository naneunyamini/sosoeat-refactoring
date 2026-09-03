'use client';

import { useEffect, useMemo, useRef } from 'react';

import { useFavoriteList } from '@/entities/favorites';

import { useCreatedMeetings, useJoinedMeetings } from '../../model/mypage.queries';
import { toFavoriteMeetingCards, toUserMeetingCards } from '../../model/mypage.service';
import type { TabValue } from '../../model/mypage.types';
import { MyPageCard } from '../mypage-card';
import type { MyPageCardProps } from '../mypage-card/mypage-card.types';

import { MeetingTabsEmpty } from './meeting-tabs-empty';

interface MeetingTabContentProps {
  activeTab: TabValue;
}

interface MeetingListProps {
  cards: MyPageCardProps[];
  isLoading: boolean;
}

interface InfiniteScrollTriggerProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
}

function MeetingList({ cards, isLoading }: MeetingListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-gray-400">
        불러오는 중...
      </div>
    );
  }

  if (cards.length === 0) return <MeetingTabsEmpty />;

  return (
    <div className="grid grid-cols-1 justify-items-center gap-4 py-4 lg:grid-cols-2 lg:justify-items-start">
      {cards.map((card) => (
        <MyPageCard key={card.meetingId} {...card} />
      ))}
    </div>
  );
}

function InfiniteScrollTrigger({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: InfiniteScrollTriggerProps) {
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = observerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div ref={observerRef} className="py-2">
      {isFetchingNextPage && (
        <p className="py-4 text-center text-sm text-gray-400">불러오는 중...</p>
      )}
    </div>
  );
}

function JoinedMeetingList() {
  const joinedQuery = useJoinedMeetings();
  const favoriteQuery = useFavoriteList();

  const cards = useMemo(() => {
    const meetings = joinedQuery.data?.pages.flatMap((page) => page.data) ?? [];
    const favoritedIds = new Set(
      favoriteQuery.data?.data.map((favorite) => favorite.meeting.id) ?? []
    );

    return toUserMeetingCards({ data: meetings, nextCursor: '', hasMore: false }, favoritedIds);
  }, [favoriteQuery.data, joinedQuery.data]);

  return (
    <>
      <MeetingList cards={cards} isLoading={joinedQuery.isLoading || favoriteQuery.isLoading} />
      <InfiniteScrollTrigger
        hasNextPage={joinedQuery.hasNextPage ?? false}
        isFetchingNextPage={joinedQuery.isFetchingNextPage}
        fetchNextPage={() => void joinedQuery.fetchNextPage()}
      />
    </>
  );
}

function CreatedMeetingList() {
  const createdQuery = useCreatedMeetings();
  const favoriteQuery = useFavoriteList();

  const cards = useMemo(() => {
    const meetings = createdQuery.data?.pages.flatMap((page) => page.data) ?? [];
    const favoritedIds = new Set(
      favoriteQuery.data?.data.map((favorite) => favorite.meeting.id) ?? []
    );

    return toUserMeetingCards({ data: meetings, nextCursor: '', hasMore: false }, favoritedIds);
  }, [createdQuery.data, favoriteQuery.data]);

  return (
    <>
      <MeetingList cards={cards} isLoading={createdQuery.isLoading || favoriteQuery.isLoading} />
      <InfiniteScrollTrigger
        hasNextPage={createdQuery.hasNextPage ?? false}
        isFetchingNextPage={createdQuery.isFetchingNextPage}
        fetchNextPage={() => void createdQuery.fetchNextPage()}
      />
    </>
  );
}

function FavoriteMeetingList() {
  const favoriteQuery = useFavoriteList();
  const cards = useMemo(
    () => (favoriteQuery.data ? toFavoriteMeetingCards(favoriteQuery.data) : []),
    [favoriteQuery.data]
  );

  return <MeetingList cards={cards} isLoading={favoriteQuery.isLoading} />;
}

export function MeetingTabContent({ activeTab }: MeetingTabContentProps) {
  switch (activeTab) {
    case 'favorite':
      return <FavoriteMeetingList />;
    case 'created':
      return <CreatedMeetingList />;
    case 'all':
      return <JoinedMeetingList />;
  }
}
