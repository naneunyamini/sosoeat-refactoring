export type TabValue = 'all' | 'favorite' | 'created';

const TAB_VALUES = new Set<TabValue>(['all', 'favorite', 'created']);

export function parseMyPageTab(value: string | string[] | undefined): TabValue {
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  // 기존에 사용하던 URL도 찜한 모임 탭으로 연결합니다.
  if (normalizedValue === 'liked') return 'favorite';

  return normalizedValue && TAB_VALUES.has(normalizedValue as TabValue)
    ? (normalizedValue as TabValue)
    : 'all';
}

export interface TabList {
  value: TabValue;
  label: string;
}
