import { format } from 'date-fns';

import { FavoriteCountCard, MeetingCountCard, PostCountCard, UserCard } from '@/widgets/mypage';
import {
  fetchFavoriteCountServer,
  fetchMeetingCountServer,
  fetchMeServer,
  fetchPostCountServer,
} from '@/widgets/mypage/index.server';

export async function MyPageOverview() {
  const [user, meetingCount, favoriteCount, postCount] = await Promise.all([
    fetchMeServer(),
    fetchMeetingCountServer(),
    fetchFavoriteCountServer(),
    fetchPostCountServer(),
  ]);

  return (
    <>
      <div className="relative flex justify-center">
        <UserCard
          name={user?.name ?? ''}
          joinedAt={user ? format(user.createdAt, 'yyyy.MM.dd') : undefined}
          email={user?.email}
          imageUrl={user?.image}
          className="lg:max-w-276"
        />
      </div>

      <div className="flex flex-row justify-center gap-5 md:p-5">
        <MeetingCountCard initialCount={meetingCount} />
        <FavoriteCountCard initialCount={favoriteCount} />
        <PostCountCard initialCount={postCount} />
      </div>
    </>
  );
}
