import type { Area } from 'react-easy-crop';

export function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', reject);
    image.crossOrigin = 'anonymous';
    image.src = url;
  });
}

export interface ImageOutputOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

interface ImageSize {
  width: number;
  height: number;
}

export function calculateImageOutputSize(
  width: number,
  height: number,
  { maxWidth = width, maxHeight = height }: ImageOutputOptions = {}
): ImageSize {
  const scale = Math.min(1, maxWidth / width, maxHeight / height);

  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area,
  options: ImageOutputOptions = {}
): Promise<Blob> {
  const { quality } = options;
  const outputSize = calculateImageOutputSize(pixelCrop.width, pixelCrop.height, options);

  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');

  canvas.width = outputSize.width;
  canvas.height = outputSize.height;

  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context를 가져올 수 없습니다.');
  }

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputSize.width,
    outputSize.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas is empty'));
        }
      },
      'image/jpeg',
      quality
    );
  });
}
