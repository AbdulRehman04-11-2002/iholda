import { useNavigation } from '@react-navigation/native';
import { Text, View, TouchableOpacity } from 'react-native';
import { text } from '../../../theme/text';

const StatsItem = ({
  title,
  subTitle,
  onPress,
}: {
  title: string;
  subTitle: string;
  onPress: any;
}) => (
  <TouchableOpacity onPress={onPress}>
    <Text className={text({ type: 'b18', class: 'text-center font-bold' })}>{title}</Text>
    <Text className={text({ type: 'r12', class: 'text-center font-bold' })}>{subTitle}</Text>
  </TouchableOpacity>
);

type Props = {
  followers: string;
  metPeople: string;
  cp: string;
  description: string;
  userId?: string;
  userName?: string;
  activeIndex: number;
  lastcp?: string;
  otherUser?: any;
};

const formatFollowersInfluence = value => {
  if (value > 999) {
    return `${Math.round(value / 1000)}k`;
  } else {
    return value?.toString();
  }
};

const ProfileDescriptionAndStats = ({
  followers,
  metPeople,
  cp,
  description,
  userId,
  userName,
  lastcp,
  otherUser,
}: Props) => {
  const navigation: any = useNavigation();
  console.log(userId, 'userId');
  return (
    <>
      {description ? (
        <Text className={text({ type: 'r12', class: 'leading-4 px-4 py-4' })}>{description}</Text>
      ) : null}
      <View className="border-[0.5px] border-black-o-10" />
      <View className="flex-row py-4 justify-between px-4">
        <StatsItem
          onPress={() => navigation.navigate('Followers', { userId, index: 0, userName })}
          title={formatFollowersInfluence(followers)}
          subTitle={'Follower' + (Number(followers) > 1 ? 's' : '')}
        />
        <StatsItem
          onPress={() => navigation.navigate('Followers', { userId, index: 1, userName })}
          title={'Met'}
          subTitle={metPeople.includes('people') ? metPeople : metPeople + ' people'}
        />
        <StatsItem
          onPress={() =>
            navigation.navigate('Community', {
              cp: cp,
              lastcp: lastcp,
              ...(otherUser ? { otherUser: otherUser } : { otherUser: false }),
            })
          }
          title={formatFollowersInfluence(cp)}
          subTitle={'CP'}
        />
      </View>
    </>
  );
};

export default ProfileDescriptionAndStats;
