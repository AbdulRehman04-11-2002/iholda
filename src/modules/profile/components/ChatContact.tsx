import { View, Text, TouchableOpacity } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import dayjs from 'dayjs';
import type { ReelChatUserSummary } from '../../../types/ChatTypes';

type Props = {
  receiver: ReelChatUserSummary;
  onPress: (itemId: string, receiver: ReelChatUserSummary) => void;
  itemId: string;
  time?: string;
  unreadMessages: number;
};

const formatChatListTimestamp = (timestamp?: string) => {
  if (!timestamp || !dayjs(timestamp).isValid()) return 'N/A';

  const now = dayjs();
  const target = dayjs(timestamp);
  const daysDiff = now.startOf('day').diff(target.startOf('day'), 'day');

  if (daysDiff <= 0) return target.format('h:mm A');
  if (daysDiff === 1) return 'Yesterday';
  if (daysDiff < 7) return target.format('dddd');
  return target.format('DD/MM/YY');
};

export const ChatContact = ({ receiver, onPress, itemId, time, unreadMessages }: Props) => {
  const formattedTime = formatChatListTimestamp(time);
  return (
    <TouchableOpacity
      className="bg-[#f7f6f7] rounded-lg pl-4 py-3 justify-between flex-row items-center pr-3 my-1"
      onPress={() => onPress(itemId, receiver)}>
      <View className="flex-row items-center">
        <CustomProfileAvatar photo={receiver?.photo} size={45} />
        <Text className="mx-2 font-bold text-black">{receiver?.userName}</Text>
      </View>
      <View>
        <Text className="text-[#8d9598] text-[10px]">{formattedTime}</Text>
        {unreadMessages !== 0 && (
          <View
            style={{
              minWidth: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: '#ff0134',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 4,
              alignSelf: 'center',
            }}>
            <Text
              style={{
                color: 'white',
                fontSize: 10,
                textAlign: 'center',
              }}>
              {unreadMessages}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};
