import { View, Text, Image } from 'react-native';
import React from 'react';
import { FlatList } from 'react-native';
import { text } from '../../../../theme/text';
import CustomProfileAvatar from '../../../../components/CustomProfileAvatar';

interface Props {
  data: any;
}

const renderEmptyContainer = () => (
  <View className={`justify-center items-center h-screen`}>
    <Text className={`${text({ type: 'b18' })} font-[800] text-black mb-56`}>
      No Meetups Found!
    </Text>
  </View>
);

const MeetupsList: React.FC<Props> = ({ data }) => {
  console.log('🚀 ~ data:', data);
  return (
    <FlatList
      data={data}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={{ paddingBottom: 10 }}
      ListEmptyComponent={renderEmptyContainer}
      renderItem={({ item }) => {
        const data = item?.users?.[1]?.user || item;
        return (
          <View className="flex-row justify-between items-center rounded-xl mb-5">
            <View className="flex-row items-center gap-3">
              {data?.photo?.mediaId ? (
                <Image
                  source={{
                    uri: data?.photo?.mediaId
                      ? `https://imagedelivery.net/IhG0c0Nf6gp3rZmGe6l46A/${data?.photo?.mediaId}/public`
                      : 'https://i.pravatar.cc/150?img=36',
                  }}
                  className="w-12 h-12 rounded-full"
                />
              ) : (
                <View className="bg-[#f8f8f8] w-12 h-12 rounded-full" />
              )}
              <View>
                <Text className={`${text({ type: 'b18' })} font-[800] text-[#7a7a7a]`}>
                  {data?.userName}
                </Text>
              </View>
            </View>
            <View className="bg-[#f8f8f8] px-8 py-2 rounded-lg">
              <Text className={``}>{`+${item?.metCount} CP`}</Text>
            </View>
          </View>
        );
      }}
    />
  );
};

export default MeetupsList;
