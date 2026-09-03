import { Suspense } from 'react';

import type { Metadata } from 'next';

import { MeetingCardGridSkeleton, MeetingTabs, parseMyPageTab } from '@/widgets/mypage';
import { MyPageMeetingFetcher } from '@/widgets/mypage/index.server';

import { MyPageOverview } from './_components/mypage-overview';

export const metadata: Metadata = {
  title: '마이페이지',
  robots: { index: false, follow: false },
};

interface MyPageProps {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export default async function MyPage({ searchParams }: MyPageProps) {
  const { tab } = await searchParams;
  const activeTab = parseMyPageTab(tab);

  return (
    <div className="bg-sosoeat-gray-100 flex flex-1 flex-col overflow-y-auto">
      <Suspense fallback={null}>
        <MyPageOverview />
      </Suspense>

      <MeetingTabs activeTab={activeTab} />

      <Suspense key={activeTab} fallback={<MeetingCardGridSkeleton />}>
        <MyPageMeetingFetcher activeTab={activeTab} />
      </Suspense>
    </div>
  );
}
