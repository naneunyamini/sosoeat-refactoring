import { calculateImageOutputSize } from './image-crop';

describe('calculateImageOutputSize', () => {
  it('최대 크기보다 큰 정사각형 이미지를 축소한다', () => {
    expect(
      calculateImageOutputSize(736, 736, {
        maxWidth: 512,
        maxHeight: 512,
      })
    ).toEqual({ width: 512, height: 512 });
  });

  it('최대 크기보다 작은 이미지는 확대하지 않는다', () => {
    expect(
      calculateImageOutputSize(300, 300, {
        maxWidth: 512,
        maxHeight: 512,
      })
    ).toEqual({ width: 300, height: 300 });
  });

  it('가로가 긴 이미지의 비율을 유지한다', () => {
    expect(
      calculateImageOutputSize(1600, 900, {
        maxWidth: 1280,
        maxHeight: 1280,
      })
    ).toEqual({ width: 1280, height: 720 });
  });

  it('세로가 긴 이미지의 비율을 유지한다', () => {
    expect(
      calculateImageOutputSize(900, 1600, {
        maxWidth: 1280,
        maxHeight: 1280,
      })
    ).toEqual({ width: 720, height: 1280 });
  });

  it('최대 크기 옵션이 없으면 기존 출력 크기를 유지한다', () => {
    expect(calculateImageOutputSize(736, 736)).toEqual({ width: 736, height: 736 });
  });
});
