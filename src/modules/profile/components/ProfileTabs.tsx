import { Pressable, Text, View } from 'react-native';
import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { units, width } from '../../../utils/helpers';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store/store';

type Props = {
  activeIndex: number;
  isCurrentUser: boolean;
  onPressTabItem: (value: number) => () => void;
  isAgent?: boolean;
};

type ProfileTabItemProps = {
  title: string;
  isActive?: boolean;
  onPressTabItem: () => void;
  unreadCount?: number;
};

const ProfileTabItem = ({ title, isActive, onPressTabItem, unreadCount }: ProfileTabItemProps) => (
  <Pressable
    style={{
      flex: 1,
      borderBottomWidth: isActive ? 1 : 0,
      borderBottomColor: colors.saffron,
    }}
    onPress={onPressTabItem}
    className="justify-center items-center flex-row">
    <Text
      className={text({
        type: 'r13',
        class: isActive ? 'text-saffron' : 'text-black-o-50',
      })}>
      {title}
    </Text>
    {unreadCount > 0 && (
      <View className="absolute w-4 h-4 bg-[#fe0001] justify-center items-center rounded-full right-5 top-4">
        <Text className="text-white text-[8px]">{unreadCount > 9 ? '9+' : unreadCount}</Text>
      </View>
    )}
  </Pressable>
);

const ProfileTabs = ({ activeIndex, onPressTabItem, isCurrentUser, isAgent }: Props) => {
  const { chats } = useSelector((state: RootState) => state.chat);
  const totalUnread = chats.data.reduce((acc, chat) => acc + chat.unreadMessages, 0);
  return (
    <View
      className="flex-row  border-b-b1 bg-white border-black-o-10  w-full"
      style={{ height: units.vh * 8 }}>
      <ProfileTabItem
        title="Profile"
        onPressTabItem={onPressTabItem(0)}
        isActive={activeIndex === 0}
      />
      {/* <ProfileTabItem
        title="Community"
        isActive={activeIndex === 1}
        onPressTabItem={onPressTabItem(1)}
      /> */}
      {/* {isAgent && (
      <ProfileTabItem
        title="Work"
        isActive={activeIndex === 2}
        onPressTabItem={onPressTabItem(2)}
      />
    )} */}
      {/* {isCurrentUser ? (
        <ProfileTabItem
          title="Wallet"
          onPressTabItem={onPressTabItem(2)}
          isActive={activeIndex === 2}
        />
      ) : (
        <ProfileTabItem
          title="Shared"
          onPressTabItem={onPressTabItem(2)}
          isActive={activeIndex === 2}
        />
      )} */}
      <ProfileTabItem
        title="Messages"
        isActive={activeIndex === 3}
        onPressTabItem={onPressTabItem(3)}
        unreadCount={isCurrentUser ? totalUnread : undefined}
      />
    </View>
  );
};

export default ProfileTabs;
