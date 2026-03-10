import { View, Text, Linking, Share } from 'react-native';
import Animated, { interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Button from '../../../components/Button';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { toast } from 'sonner-native';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import {
  useToggleBlockUserMutation,
  useToggleFollowUserMutation,
} from '../../../services/profile/profile.mutation';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Modal from 'react-native-modal';
import { createUserProfileShareMessage } from '../../../utils/deepLinks';

type Props = {
  isCurrentUser: boolean;
  activeY: SharedValue<number>;
  user: any;
  isFollowed: boolean;
  top?: number;
};

const ScrolledHeaderRight = ({
  activeY,
  isCurrentUser,
  user: otherUser,
  isFollowed,
  top = 0,
}: Props) => {
  const navigation: any = useNavigation();
  // const { user } = otherUser ? { user: otherUser } : useSelector(userSelector);
  const { user: user1 } = useSelector(userSelector);
  const user = otherUser ? otherUser : user1;

  const currentUserQuery = useCurrentUserProfileQuery();
  const toggleFollowMutation = useToggleFollowUserMutation();
  const toggleBlockMutation = useToggleBlockUserMutation();

  const [followed, setFollowed] = useState<boolean>(isFollowed);
  const [blocked, setBlocked] = useState<boolean>(false);
  const [isActionsModalVisible, setIsActionsModalVisible] = useState(false);

  useEffect(() => setFollowed(isFollowed), [isFollowed]);

  useEffect(() => {
    const blockedUsers = currentUserQuery.data?.data?.user?.blockedUsers ?? [];
    setBlocked(!!otherUser?._id && blockedUsers.includes(otherUser._id));
  }, [currentUserQuery.data, otherUser?._id]);

  const dispatch = useDispatch();
  const isFocused = useIsFocused();

  const tiktok = user?.socialLinks?.find((s: any) => s?.platform === 'tiktok')?.link;
  const instagram = user?.socialLinks?.find((s: any) => s?.platform === 'instagram')?.link;
  const website = user?.socialLinks?.find((s: any) => s?.platform === 'website')?.link;
  const snapchat = user?.socialLinks?.find((s: any) => s?.platform === 'snapchat')?.link;
  const facebook = user?.socialLinks?.find((s: any) => s?.platform === 'facebook')?.link;
  const youtube = user?.socialLinks?.find((s: any) => s?.platform === 'youtube')?.link;
  const twitter = user?.socialLinks?.find((s: any) => s?.platform === 'twitter')?.link;

  const socialProfiles = [
    {
      key: 'facebook',
      link: facebook?.trim(),
      icon: <FontAwesome name="facebook" size={22} color="#fff" />,
    },
    { key: 'tiktok', link: tiktok?.trim(), icon: <Icons.TiktokIcon /> },
    { key: 'instagram', link: instagram?.trim(), icon: <Icons.InstagramIcon /> },
    { key: 'snapchat', link: snapchat?.trim(), icon: <Icons.SnapchatIcon /> },
    { key: 'website', link: website?.trim(), icon: <Icons.WebsiteIcon /> },
    {
      key: 'youtube',
      link: youtube?.trim(),
      icon: <FontAwesome name="youtube-play" size={24} color="#fff" />,
    },
    { key: 'twitter', link: twitter?.trim(), icon: <FontAwesome name="twitter" size={22} color="#fff" /> },
  ].filter(item => !!item.link);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      activeY.value >= units.vh * 40 ? units.vh * 40 : activeY.value,
      [0, units.vh * 40],
      [1, 0]
    ),
  }));

  const getUpdatedUserData = async () => {
    const nextUser = currentUserQuery.data?.data?.user;
    if (!nextUser) return;
    dispatch(
      setUser({
        ...nextUser,
      })
    );
  };

  const followUnfollowUser = async (userId: string) => {
    if (!userId) return;
    const previous = followed;
    setFollowed(!previous);
    try {
      await toggleFollowMutation.mutateAsync({ userId, followed: previous });
    } catch (error) {
      setFollowed(previous);
    }
  };
  const blockUnblockUser = async (userId: string) => {
    if (!userId) return;
    const previous = blocked;
    setBlocked(!previous);
    try {
      await toggleBlockMutation.mutateAsync(userId);
      getUpdatedUserData();
    } catch (error) {
      setBlocked(previous);
    }
  };

  function isValidURL(str: string | undefined): boolean {
    if (!str) {
      toast.error('Link not added yet.');
      return false;
    }
    if (
      /^(http(s):\/\/.)[-a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)$/g.test(
        str
      )
    ) {
      console.log('YES');
      return true;
    } else {
      console.log('NO');
      toast.error('Invalid Link');
      return false;
    }
  }

  const openActionsModal = () => {
    setIsActionsModalVisible(true);
  };

  const closeActionsModal = () => {
    setIsActionsModalVisible(false);
  };

  const onPressBlockUser = () => {
    if (!otherUser?._id) return;
    closeActionsModal();
    blockUnblockUser(otherUser._id);
  };

  const onPressReportUser = () => {
    closeActionsModal();
    navigation.navigate('ReportScreen', { otherUser });
  };

  const onPressShareProfile = async () => {
    if (!otherUser?._id) {
      toast.error('Unable to share profile.');
      return;
    }
    try {
      const result = await Share.share({
        message: createUserProfileShareMessage({
          userId: otherUser._id,
          username: otherUser?.userName,
        }),
      });
      
      // Handle the result properly on iOS
      if (result.action === Share.sharedAction || result.action === Share.dismissedAction) {
        closeActionsModal();
      }
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('External profile share error:', error);
      }
      closeActionsModal();
    }
  };

  useEffect(() => {
    if (isFocused) getUpdatedUserData();
  }, [isFocused]);

  return (
    <Animated.View className="flex-1 items-end pr-6 absolute right-0" style={animatedStyle}>
      <View className="w-full" style={{ marginTop: units.vh * 3 + top }}>
        {isCurrentUser ? (
          <Button
            title="Settings"
            type="ghost"
            customContainer="rounded-md self-center py-1 px-3 bg-white border-b1 border-black-o-20"
            customTextClass={text({ type: 'r12', class: 'text-black' })}
            onPress={() => {
              navigation.navigate('SettingsStack');
            }}
          />
        ) : (
          <View className="flex-row items-center justify-center">
            <Button
              title={followed ? 'Followed' : 'Follow'}
              type="ghost"
              customContainer="rounded-md self-center py-1 w-[85px] bg-white border-b1 border-black-o-20"
              customTextClass={text({ type: 'r12', class: 'text-black' })}
              onPress={() => {
                followUnfollowUser(otherUser?._id);
              }}
            />
            <TouchableOpacity
              className="h-[28px] w-[20px] items-center justify-center ml-2"
              onPress={openActionsModal}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="dots-vertical" size={24} color={'white'} />
            </TouchableOpacity>
          </View>
        )}

        {socialProfiles.length > 0 ? (
          <View className="items-end mt-10">
            {socialProfiles.map((item, index) => (
              <View key={item.key} style={{ marginTop: index === 0 ? 0 : units.vh * 2 }}>
                <TouchableOpacity
                  className="h-[30px] w-[30px] items-center justify-center"
                  onPress={() => isValidURL(item.link) && Linking.openURL(item.link as string)}
                  activeOpacity={0.8}
                >
                  <View className="h-[24px] w-[24px] items-center justify-center">{item.icon}</View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <Modal
        isVisible={isActionsModalVisible}
        onBackdropPress={closeActionsModal}
        onBackButtonPress={closeActionsModal}
        style={{ justifyContent: 'flex-end', margin: 0 }}
      >
        <View className="bg-white px-5 pt-3 pb-7 rounded-tl-[20px] rounded-tr-[20px]">
          <View className="items-center mb-3">
            <View className="w-10 h-1 rounded-full bg-[#D5D5D5]" />
          </View>

          <TouchableOpacity className="py-3" onPress={onPressBlockUser}>
            <Text className={text({ type: 'r18', class: 'text-red-500 text-center' })}>
              {blocked ? 'Unblock User' : 'Block User'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="py-3" onPress={onPressReportUser}>
            <Text className={text({ type: 'r18', class: 'text-black text-center' })}>
              Report User
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="py-3" onPress={onPressShareProfile}>
            <Text className={text({ type: 'r18', class: 'text-black text-center' })}>
              Share Profile
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </Animated.View>
  );
};

export default ScrolledHeaderRight;
