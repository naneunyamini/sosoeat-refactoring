import { renderHook, waitFor } from '@testing-library/react';

import { useObjectUrl } from './use-object-url';

const createObjectURLMock = jest.fn<string, [Blob]>();
const revokeObjectURLMock = jest.fn<void, [string]>();

beforeAll(() => {
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: createObjectURLMock,
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: revokeObjectURLMock,
  });
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useObjectUrl', () => {
  it('Blob이 없으면 Object URL을 생성하지 않는다', () => {
    const { result } = renderHook(() => useObjectUrl(null));

    expect(result.current).toBeNull();
    expect(createObjectURLMock).not.toHaveBeenCalled();
  });

  it('Blob으로 Object URL을 생성한다', async () => {
    const file = new File(['first'], 'first.png', { type: 'image/png' });
    createObjectURLMock.mockReturnValueOnce('blob:first');

    const { result } = renderHook(() => useObjectUrl(file));

    await waitFor(() => expect(result.current).toBe('blob:first'));
    expect(createObjectURLMock).toHaveBeenCalledWith(file);
  });

  it('Blob이 교체되면 이전 Object URL을 해제한다', async () => {
    const firstFile = new File(['first'], 'first.png', { type: 'image/png' });
    const secondFile = new File(['second'], 'second.png', { type: 'image/png' });
    createObjectURLMock.mockReturnValueOnce('blob:first').mockReturnValueOnce('blob:second');

    const { result, rerender } = renderHook(({ file }) => useObjectUrl(file), {
      initialProps: { file: firstFile as Blob | null },
    });
    await waitFor(() => expect(result.current).toBe('blob:first'));

    rerender({ file: secondFile });

    await waitFor(() => expect(result.current).toBe('blob:second'));
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:first');
  });

  it('Blob이 제거되면 현재 Object URL을 해제한다', async () => {
    const file = new File(['image'], 'image.png', { type: 'image/png' });
    createObjectURLMock.mockReturnValueOnce('blob:image');

    const { result, rerender } = renderHook(({ value }) => useObjectUrl(value), {
      initialProps: { value: file as Blob | null },
    });
    await waitFor(() => expect(result.current).toBe('blob:image'));

    rerender({ value: null });

    await waitFor(() => expect(result.current).toBeNull());
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:image');
  });

  it('컴포넌트가 언마운트되면 현재 Object URL을 해제한다', async () => {
    const file = new File(['image'], 'image.png', { type: 'image/png' });
    createObjectURLMock.mockReturnValueOnce('blob:image');

    const { result, unmount } = renderHook(() => useObjectUrl(file));
    await waitFor(() => expect(result.current).toBe('blob:image'));

    unmount();

    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:image');
  });
});
