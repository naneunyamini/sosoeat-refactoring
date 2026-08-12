'use client';

import type { ChangeEvent, RefObject } from 'react';
import { useEffect, useState } from 'react';

import { useObjectUrl } from '@/shared/lib/use-object-url';

interface UseSosoTalkPostEditorImageParams {
  fileInputRef: RefObject<HTMLInputElement | null>;
  initialImageUrl?: string;
}

export function useSosoTalkPostEditorImage({
  fileInputRef,
  initialImageUrl = '',
}: UseSosoTalkPostEditorImageParams) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [remoteImageUrl, setRemoteImageUrl] = useState(initialImageUrl);
  const objectUrl = useObjectUrl(imageFile);
  // Object URL은 로컬 미리보기 전용이며 API payload로 전송하지 않습니다.
  const imagePreviewUrl = objectUrl ?? remoteImageUrl;

  useEffect(() => {
    setRemoteImageUrl(initialImageUrl);
  }, [initialImageUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    setImageFile(nextFile);

    if (!nextFile) {
      setRemoteImageUrl('');
    }
  };

  const handleImageRemove = () => {
    setImageFile(null);
    setRemoteImageUrl('');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return {
    handleImageChange,
    handleImageRemove,
    imageFile,
    imagePreviewUrl,
  };
}
