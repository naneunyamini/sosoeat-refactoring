const SKELETON_CARD_COUNT = 4;

export function MeetingCardGridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto grid w-full max-w-285 grid-cols-1 justify-items-center gap-4 px-6 py-4 lg:grid-cols-2 lg:justify-items-start"
    >
      {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
        <div key={index} className="h-40 w-full animate-pulse rounded-xl bg-gray-200" />
      ))}
    </div>
  );
}
