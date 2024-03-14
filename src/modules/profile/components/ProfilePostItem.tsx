import {Image, Text, View, TouchableOpacity} from 'react-native';
import BorderedText from '../../../modules/feed/components/BorderedText';
import {text} from '../../../theme/text';
import {width} from '../../../utils/helpers';
import {UserMoment} from '../types';
import {getImageLink, getVideoLink} from '../../moments/helpers/imageHelpers';
import Video from 'react-native-video';
import {User} from '../../../types/AuthTypes';

type Props = {
  sendData?: boolean;
  index: number;
  item: any;
  onPress?: (val: any) => void;
  user: User | null;
};

const ProfilePostItem = ({user, item, onPress, sendData}: Props) => {
  const userQuiz = item?.post?.userQuiz ?? item?.userQuiz;
  const met = item?.post?.met ?? item?.met;

  const isMet = item?.met?._id;
  const isQuizUserdata =
    userQuiz !== undefined && typeof userQuiz?.users[0] !== 'string';

  const quizUsers = isQuizUserdata
    ? userQuiz?.users?.map((el: any) => ({user: el}))
    : [];
  const metUsers = isMet ? met?.users.map((el: any) => ({user: el})) : [];

  const users = isMet
    ? metUsers
    : isQuizUserdata
    ? quizUsers
    : item?.users
    ? item?.users
    : [{user: item.user}];

  const itemMediaLinks = item?.media ?? item?.post?.media;

  const itemMedia = isMet ? itemMediaLinks ?? [] : itemMediaLinks;

  const media = userQuiz
    ? [userQuiz?.recording ?? userQuiz.recording]
    : itemMedia;

  const getOtheruser = () => {
    return users?.find((e: any) => e._id !== user?._id);
  };

  return (
    <TouchableOpacity
      onPress={() =>
        onPress &&
        onPress({
          users,
          bookmark: sendData
            ? {...item, post: item, users: users, media: media}
            : {},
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
        <Video
          source={{uri: getVideoLink(media[0]?.mediaId)}}
          style={{height: '100%', width: '100%'}}
          resizeMode="cover"
          paused={true}
          repeat={false}
        />
      )}
      {/* {} */}
      <View className="absolute w-10 z-20 right-4 top-2 items-center justify-center">
        <BorderedText size={30}>
          {userQuiz ? 1 : media?.length ?? 0}
        </BorderedText>
        <Text className={text({type: 'b12', class: 'text-white text-center'})}>
          Slides
        </Text>
      </View>
      <View className="absolute z-20 bottom-0 left-0 pl-2 py-2 w-full flex-row overflow-hidden items-center bg-black-o-20">
        <View className="flex-row items-center">
          <View
            className={`rounded-full border-2 border-saffron ${
              users[1] ? '' : 'mr-2'
            }`}>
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
        <Text
          numberOfLines={1}
          className={text({type: 'b10', class: 'w-1/2 text-white'})}>
          {users[1]
            ? `with ${users[1]?.user?.userName}`
            : users[0]?.user?.userName}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ProfilePostItem;
