import { View, Text, TouchableOpacity } from 'react-native';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { format, parseISO } from 'date-fns';
import type { ReelChatUserSummary } from '../../../types/ChatTypes';

type Props = {
  receiver: ReelChatUserSummary;
  onPress: (itemId: string, receiver: ReelChatUserSummary) => void;
  itemId: string;
  time?: string;
  unreadMessages: number;
};

export const ChatContact = ({ receiver, onPress, itemId, time, unreadMessages }: Props) => {
  const formattedTime = time ? format(parseISO(time), 'p') : 'N/A';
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
