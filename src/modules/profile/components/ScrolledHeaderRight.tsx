import { View, Text, Linking } from 'react-native';
import Animated, { interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Button from '../../../components/Button';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { units } from '../../../utils/helpers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import Api from '../../../services/Api';
import { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import { useQuery } from 'react-query';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { setUser } from '../../../store/userDataSlice';
import { SignInResponseType } from '../../../types/AuthTypes';
import axios from 'axios';

type Props = {
  top: number;
  isCurrentUser: boolean;
  activeY: SharedValue<number>;
  user: any;
};

const ScrolledHeaderRight = ({ top, activeY, isCurrentUser, user: otherUser }: Props) => {
  const navigation: any = useNavigation();
  const loggedInUser = useSelector(userSelector);
  const tokenSelector = useSelector(tokensSelector);
  // const { user } = otherUser ? { user: otherUser } : useSelector(userSelector);
  const { user: user1 } = useSelector(userSelector);
  const user = otherUser ? otherUser : user1;

  // const {refetch: refetchUserData, data: logginUserCData} = useQuery(
  //   'getCurrentUserProfile12',
  //   Api.getUserProfile0,
  // );
  const [logginUserCData, setLogginUserCData] = useState<SignInResponseType | undefined>();
  const [followed, setFollowed] = useState<boolean>(
    otherUser?.followers?.includes(loggedInUser.user?._id)
  );
  // console.log('otherUser', otherUser);

  const [blocked, setBlocked] = useState<boolean | undefined>(
    logginUserCData?.data?.user?.blockedUsers?.includes(otherUser?._id)
  );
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
    getUserData(true);
  };

  const followUnfollowUser = async (userId: string) => {
    try {
      await Api.followUnFollowUseer(userId, followed);
      setFollowed(prev => !prev);
    } catch (error) {}
  };
  const blockUnblockUser = async (userId: string) => {
    try {
      await Api.blockUnblockuser(userId, followed);
      setBlocked(prev => !prev);
      getUpdatedUserData();
    } catch (error) {
      console.log('🚀 ~ blockUnblockUser ~ error:', error);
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

  const getUserData = (shouldDispatch = false) => {
    axios
      .get(`${Api.baseUrl}user`, {
        headers: {
          ...Api._getAuthorization(tokenSelector.token),
        },
      })
      .then(function (response) {
        setLogginUserCData(response.data);
        if (shouldDispatch)
          dispatch(
            setUser({
              ...response.data?.data.user,
              plasticAgent: response.data?.data?.plasticAgent,
            })
          );
      });
  };

  useEffect(() => {
    if (isFocused) getUserData();
  }, [isFocused]);

  return (
    <Animated.View className="flex-1 items-end pr-6 absolute right-0" style={animatedStyle}>
      <View className="w-full" style={{ marginTop: units.vh * 3 + top }}>
        <Button
          title={isCurrentUser ? 'Settings' : followed ? 'Followed' : 'Follow'}
          type="solid"
          customContainer={`rounded-md self-center py-1 bg-white border-b1 border-black-o-20 ${
            isCurrentUser ? 'px-3' : 'w-[85px]'
          }`}
          customTextClass={text({ type: 'r12', class: 'text-black h-4' })}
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
            type="solid"
            customContainer="rounded-md self-center py-1 w-[85px] bg-white border-b1 border-black-o-20 mt-2"
            customTextClass={text({ type: 'r12', class: 'text-black h-4' })}
            onPress={() => {
              blockUnblockUser(otherUser._id);
            }}
          />
        ) : null}
        {!isCurrentUser ? (
          <Button
            title={'Report User'}
            type="solid"
            customContainer="rounded-md self-center py-1 w-[85px] bg-white border-b1 border-black-o-20 mt-2"
            customTextClass={text({ type: 'r12', class: 'text-black h-4' })}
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
