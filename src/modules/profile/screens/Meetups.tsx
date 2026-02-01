import { View, Text, ScrollView } from 'react-native';
import CommunityPointHeader from '../components/communityPoints/CommunityPointHeader';
import { Image } from 'react-native';
import { text } from '../../../theme/text';
import MeetupsList from '../components/communityPoints/MeetupsList';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useRoute } from '@react-navigation/native';
import Screen from '../../../components/Screen';
import { useMetUserListQuery, useMetsForUsersQuery } from '../../../services/profile/profile.query';

const Meetups = () => {
  const { user2 }: any = useRoute()?.params || {};
  const { user } = useSelector(userSelector);

  const metsForUsersQuery = useMetsForUsersQuery(user?._id, user2?._id, !!user2?._id);
  const metUserListQuery = useMetUserListQuery(user?._id, !user2?._id);

  const data = user2?._id
    ? metsForUsersQuery.data?.data?.data ?? []
    : metUserListQuery.data?.data?.data ?? [];
  return (
    <Screen>
      <View className="px-5 pt-7 flex-1">
        <CommunityPointHeader label="Meetups" />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="py-8">
            <MeetupsList data={data} />
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
};

export default Meetups;
