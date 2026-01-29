import { View, Text, Linking } from 'react-native';
import Animated, { interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Button from '../../../components/Button';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUser } from '../../../store/userDataSlice';
import { useCurrentUserProfileQuery } from '../../../api/auth/auth.query';
import {
  useToggleBlockUserMutation,
  useToggleFollowUserMutation,
} from '../../../api/profile/profile.mutation';

type Props = {
  top: number;
  isCurrentUser: boolean;
  activeY: SharedValue<number>;
  user: any;
  isFollowed: boolean;
};

const ScrolledHeaderRight = ({ top, activeY, isCurrentUser, user: otherUser, isFollowed }: Props) => {
  const navigation: any = useNavigation();
  // const { user } = otherUser ? { user: otherUser } : useSelector(userSelector);
  const { user: user1 } = useSelector(userSelector);
  const user = otherUser ? otherUser : user1;

  const currentUserQuery = useCurrentUserProfileQuery();
  const toggleFollowMutation = useToggleFollowUserMutation();
  const toggleBlockMutation = useToggleBlockUserMutation();

  const [followed, setFollowed] = useState<boolean>(isFollowed);
  const [blocked, setBlocked] = useState<boolean>(false);

  useEffect(() => setFollowed(isFollowed), [isFollowed]);

  useEffect(() => {
    const blockedUsers = currentUserQuery.data?.data?.user?.blockedUsers ?? [];
    setBlocked(!!otherUser?._id && blockedUsers.includes(otherUser._id));
  }, [currentUserQuery.data, otherUser?._id]);

  const dispatch = useDispatch();
  const isFocused = useIsFocused();

  const facebook = user?.socialLinks?.find((s: any) => s?.platform === 'facebook')?.link;
  const tiktok = user?.socialLinks?.find((s: any) => s?.platform === 'tiktok')?.link;
  const instagram = user?.socialLinks?.find((s: any) => s?.platform === 'instagram')?.link;
  const website = user?.socialLinks?.find((s: any) => s?.platform === 'website')?.link;
  const snapchat = user?.socialLinks?.find((s: any) => s?.platform === 'snapchat')?.link;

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
        plasticAgent: currentUserQuery.data?.data?.plasticAgent,
      })
    );
  };

  const followUnfollowUser = async (userId: string) => {
    const previous = followed;
    setFollowed(!previous);
    try {
      await toggleFollowMutation.mutateAsync({ userId, followed: previous });
    } catch (error) {
      setFollowed(previous);
    }
  };
  const blockUnblockUser = async (userId: string) => {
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
      Toast.show({
        type: 'error',
        text1: 'Link not added yet.',
      });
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
      Toast.show({
        type: 'error',
        text1: 'Invalid Link',
      });
      return false;
    }
  }

  useEffect(() => {
    if (isFocused) getUpdatedUserData();
  }, [isFocused]);

  return (
    <Animated.View className="flex-1 items-end pr-6 absolute right-0" style={animatedStyle}>
      <View className="w-full" style={{ marginTop: units.vh * 3 + top }}>
        <Button
          title={isCurrentUser ? 'Settings' : followed ? 'Followed' : 'Follow'}
          type="ghost"
          customContainer={`rounded-md self-center py-1 bg-white border-b1 border-black-o-20 ${
            isCurrentUser ? 'px-3' : 'w-[85px]'
          }`}
          customTextClass={text({ type: 'r12', class: 'text-black' })}
          onPress={() => {
            if (isCurrentUser) {
              navigation.navigate('SettingsStack');
            } else {
              followUnfollowUser(otherUser._id);
            }
          }}
        />
        {!isCurrentUser ? (
          <Button
            title={blocked ? 'Unblock' : ' Block'}
            type="ghost"
            customContainer="rounded-md self-center py-1 w-[85px] bg-white border-b1 border-black-o-20 mt-2"
            customTextClass={text({ type: 'r12', class: 'text-black' })}
            onPress={() => {
              blockUnblockUser(otherUser._id);
            }}
          />
        ) : null}
        {!isCurrentUser ? (
          <Button
            title={'Report User'}
            type="ghost"
            customContainer="rounded-md self-center py-1 w-[85px] bg-white border-b1 border-black-o-20 mt-2"
            customTextClass={text({ type: 'r12', class: 'text-black' })}
            onPress={() => {
              navigation.navigate('ReportScreen', { otherUser });

              // blockUnblockUser(otherUser._id);
            }}
          />
        ) : null}

        <View className="justify-around items-center mt-4">
          {/* Linking.openURL(this.state.url).catch(err => console.error("Couldn't load page", err)); */}

          <TouchableOpacity onPress={() => isValidURL(tiktok) && Linking.openURL(tiktok)}>
            <Icons.TiktokIcon />
          </TouchableOpacity>
          <View style={{ height: units.vh * 2 }} />
          <TouchableOpacity onPress={() => isValidURL(instagram) && Linking.openURL(instagram)}>
            <Icons.InstagramIcon />
          </TouchableOpacity>
          <View style={{ height: units.vh * 2 }} />
          <TouchableOpacity onPress={() => isValidURL(snapchat) && Linking.openURL(snapchat)}>
            <Icons.SnapchatIcon />
          </TouchableOpacity>
          <View style={{ height: units.vh * 2 }} />
          <TouchableOpacity onPress={() => isValidURL(website) && Linking.openURL(website)}>
            <Icons.WebsiteIcon />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

export default ScrolledHeaderRight;
