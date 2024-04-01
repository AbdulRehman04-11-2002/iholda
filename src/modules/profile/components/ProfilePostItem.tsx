import { Image, Text, View, TouchableOpacity } from 'react-native';
import BorderedText from '../../../modules/feed/components/BorderedText';
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';
import { UserMoment } from '../types';
import { getImageLink, getVideoLink } from '../../moments/helpers/imageHelpers';
import Video from 'react-native-video';
import { User } from '../../../types/AuthTypes';
import VideoWithLoader from '../../../components/VideoWithLoader';

type Props = {
  sendData?: boolean;
  index: number;
  activeIndex: number;
  item: any;
  onPress?: (val: any) => void;
  user: User | null;
};

const ProfilePostItem = ({ user, item, onPress, sendData, activeIndex }: Props) => {
  const userQuiz = item?.post?.userQuiz ?? item?.userQuiz;
  const met = item?.post?.met ?? item?.met;

  const metCount = item?.metCount ? item?.metCount : item?.met?.metCount;

  const isMet = item?.met?._id;
  const isQuizUserdata = userQuiz !== undefined && typeof userQuiz?.users[0] !== 'string';

  const quizUsers = isQuizUserdata ? userQuiz?.users?.map((el: any) => ({ user: el })) : [];
  const metUsers = isMet ? met?.users.map((el: any) => ({ user: el })) : [];

  const users = isMet
    ? metUsers
    : isQuizUserdata
    ? quizUsers
    : item?.users
    ? item?.users
    : [{ user: item.user }];

  const otherUser = users.find((e: any) => e?.user?._id !== user?._id);

  const itemMediaLinks = item?.media ?? item?.post?.media;

  const itemMedia = isMet ? itemMediaLinks ?? [] : itemMediaLinks;

  const media = userQuiz ? [userQuiz?.recording ?? userQuiz.recording] : itemMedia;

  const getOtheruser = () => {
    return users?.find((e: any) => e._id !== user?._id);
  };

  return (
    <TouchableOpacity
      onPress={() =>
        onPress &&
        onPress({
          users,
          bookmark: sendData ? { ...item, post: item, users: users, media: media } : {},
        })
      }
      style={[
        {
          height: width / 2.4,
          width: width / 3,
          marginRight: 2,
          marginBottom: 2,
          overflow: 'hidden',
        },
      ]}>
      {!media || !media[0] ? (
        <View className="h-full w-full bg-gray-300" />
      ) : media[0]?.mediaType?.includes('image') ? (
        <Image
          className="h-full w-full"
          source={{
            uri: getImageLink(media[0]?.mediaId),
          }}
        />
      ) : (
        <VideoWithLoader
          // source={{ uri: getVideoLink(media[0]?.mediaId) }}
          mediaId={media[0]?.mediaId}
          // style={{ height: '100%', width: '100%' }}
          // resizeMode="cover"
          // paused
          thumbnail
          muted
          repeat={false}
        />
        // <Video
        //   source={{ uri: getVideoLink(media[0]?.mediaId) }}
        //   style={{ height: '100%', width: '100%' }}
        //   resizeMode="cover"
        //   paused
        // />
      )}
      {/* {} */}
      {metCount ? (
        <View className="absolute z-20 right-4 top-2 items-center justify-center">
          {/* {metCount ? <BorderedText size={30}>{metCount}</BorderedText> : null} */}
          <Text
            style={{
              fontSize: 26,
              color: 'white',
              fontWeight: '800',
            }}>
            {metCount}
          </Text>
          <Text
            style={{ fontWeight: '700' }}
            className={text({ type: 'b12', class: 'text-white text-center' })}>
            Moments
          </Text>
        </View>
      ) : null}
      {activeIndex === 2 ? (
        <View className="absolute z-20 bottom-0 left-0 pl-2 py-2 w-full flex-row overflow-hidden items-center bg-black-o-20">
          <View className="flex-row items-center">
            <View className={`rounded-full border-2 border-saffron ${users[1] ? '' : 'mr-2'}`}>
              <View className="rounded-full border-2 border-white">
                <Image
                  source={{
                    uri: getImageLink(users[0]?.user.photo?.mediaId ?? ''),
                  }}
                  className="rounded-full h-6 w-6 "
                />
              </View>
            </View>
            {users[1] ? (
              <View className="overflow-hidden rounded-full border-2 border-green-500 right-2">
                <View className="overflow-hidden rounded-full border-2 border-white ">
                  <Image
                    source={{
                      uri: getImageLink(users[1]?.user?.photo?.mediaId ?? ''),
                    }}
                    className=" rounded-full h-6 w-6"
                  />
                </View>
              </View>
            ) : null}
          </View>
          <Text numberOfLines={1} className={text({ type: 'b10', class: 'w-1/2 text-white' })}>
            {users[1] ? `with ${users[1]?.user?.userName}` : users[0]?.user?.userName}
          </Text>
        </View>
      ) : activeIndex !== 0 ? (
        <View className="absolute z-20 bottom-0 right-0 pl-2 py-2 w-full flex-row overflow-hidden items-center justify-end mr-2">
          <View className="flex-row">
            <View className="rounded-full border-[1px] border-white mr-1">
              <Image
                source={{
                  uri: getImageLink(otherUser?.user.photo?.mediaId ?? ''),
                }}
                className="rounded-full h-6 w-6 "
              />
            </View>
            {/* {users[1] ? (
              <View className="overflow-hidden rounded-full border-2 border-green-500 right-2">
                <View className="overflow-hidden rounded-full border-2 border-white ">
                  <Image
                    source={{
                      uri: getImageLink(users[1]?.user?.photo?.mediaId ?? ''),
                    }}
                    className=" rounded-full h-6 w-6"
                  />
                </View>
              </View>
            ) : null} */}
          </View>
          <Text
            numberOfLines={1}
            className={text({ type: 'b10', class: 'text-white ' })}
            style={{ fontWeight: '700' }}>
            with {otherUser?.user?.userName}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

export default ProfilePostItem;
