'use client';

import { useRouter } from 'next/navigation';

import type { TabValue } from '../../model/mypage.types';

import { Tabs } from './tabs/tabs';
import { MeetingTabsList } from './meeting-tabs-list';

interface MeetingTabsProps {
  activeTab: TabValue;
}

export function MeetingTabs({ activeTab }: MeetingTabsProps) {
  const router = useRouter();

  const setActiveTab = (value: TabValue) => {
    if (value === activeTab) return;
    router.replace(`/mypage?tab=${value}`, { scroll: false });
  };

  return (
    <Tabs
      className="mx-auto w-full max-w-285 px-6 pt-6"
      value={activeTab}
      onValueChange={(v) => setActiveTab(v as TabValue)}
    >
      <MeetingTabsList />
    </Tabs>
  );
}
