import { parseMyPageTab } from './mypage.types';

describe('parseMyPageTab', () => {
  it.each([
    ['all', 'all'],
    ['favorite', 'favorite'],
    ['created', 'created'],
  ] as const)('%s를 유효한 탭 값으로 반환한다', (value, expected) => {
    expect(parseMyPageTab(value)).toBe(expected);
  });

  it('배열로 전달된 경우 첫 번째 값을 사용한다', () => {
    expect(parseMyPageTab(['created', 'favorite'])).toBe('created');
  });

  it('기존 liked 파라미터를 favorite으로 변환한다', () => {
    expect(parseMyPageTab('liked')).toBe('favorite');
  });

  it.each([undefined, 'unknown', ''])('유효하지 않은 값 %s는 all로 변환한다', (value) => {
    expect(parseMyPageTab(value)).toBe('all');
  });
});
