'use client';

import { useEffect, useState } from 'react';

/**
 * Blob을 브라우저에서 표시할 수 있는 Object URL로 변환하고 생명주기를 관리합니다.
 * Blob이 교체되거나 컴포넌트가 언마운트되면 이전 URL을 자동으로 해제합니다.
 */
export function useObjectUrl(blob: Blob | null): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      return;
    }

    const nextObjectUrl = URL.createObjectURL(blob);
    // 렌더 중 생성하면 중단된 렌더에서 URL을 해제할 수 없으므로 Effect에서 생성합니다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setObjectUrl(nextObjectUrl);

    return () => {
      URL.revokeObjectURL(nextObjectUrl);
    };
  }, [blob]);

  return blob ? objectUrl : null;
}
